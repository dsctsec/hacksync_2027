import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gateDesign, hingeProgress } from "./gateDesign";
import type { SponsorItem } from "@/app/data/sponsors";
import { arch, batch, box, CHAMBER_DEPTH, chamber, clamp, crest, makeMaterials, smooth } from "./fortress";

import { ASSETS, MARKS } from "./assets";

const Y = new T.Vector3(0, 1, 0);
const MODEL_RIGHT = new T.Vector3(1, 0, 0);
const MODEL_FWD = new T.Vector3(0, 0, 1);

interface RigControl {
  bone: T.Bone;
  bindQuat: T.Quaternion;
  bindPos: T.Vector3;
  axisX: T.Vector3;
  axisY: T.Vector3;
  axisZ: T.Vector3;
}

function makeRigControl(bone: T.Bone, modelRootInv: T.Quaternion): RigControl {
  const worldQuat = new T.Quaternion();
  bone.getWorldQuaternion(worldQuat);
  const rootRelativeInv = worldQuat.clone().premultiply(modelRootInv).invert();
  return {
    bone,
    bindQuat: bone.quaternion.clone(),
    bindPos: bone.position.clone(),
    axisX: MODEL_RIGHT.clone().applyQuaternion(rootRelativeInv).normalize(),
    axisY: Y.clone().applyQuaternion(rootRelativeInv).normalize(),
    axisZ: MODEL_FWD.clone().applyQuaternion(rootRelativeInv).normalize(),
  };
}

function applyBoneEuler(
  ctrl: RigControl | undefined,
  rx: number,
  ry: number,
  rz: number,
  q1: T.Quaternion,
  q2: T.Quaternion
) {
  if (!ctrl) return;
  q1.copy(ctrl.bindQuat);
  if (ry) {
    q2.setFromAxisAngle(ctrl.axisY, ry);
    q1.multiply(q2);
  }
  if (rx) {
    q2.setFromAxisAngle(ctrl.axisX, rx);
    q1.multiply(q2);
  }
  if (rz) {
    q2.setFromAxisAngle(ctrl.axisZ, rz);
    q1.multiply(q2);
  }
  ctrl.bone.quaternion.copy(q1);
}

function dispose(root: T.Object3D) {
  const seen = new Set<T.Material | T.BufferGeometry | T.Texture>();
  root.traverse((object) => {
    if (!(object instanceof T.Mesh || object instanceof T.Points)) return;
    seen.add(object.geometry);
    for (const mat of Array.isArray(object.material) ? object.material : [object.material]) {
      seen.add(mat);
      for (const value of Object.values(mat)) if (value instanceof T.Texture) seen.add(value);
    }
  });
  seen.forEach((item) => item.dispose());
}

function wash(color: string, kind: "ray" | "floor" | "shadow") {
  return new T.ShaderMaterial({
    uniforms: { tint: { value: new T.Color(color) }, amount: { value: 0 } },
    vertexShader: `varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 st; uniform vec3 tint; uniform float amount;
      void main(){
        vec2 p=st*2.-1.;
        float shape=${kind === "ray"
          ? "(1.-smoothstep(.03,.95,abs(p.x)*(1.+st.y*1.5)))*sin(st.y*3.14159)*(.55+.45*st.y)"
          : "1.-smoothstep(.02,1.,length(p))"};
        gl_FragColor=vec4(tint,amount*shape);
      }`,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: kind === "shadow" ? T.NormalBlending : T.AdditiveBlending,
  });
}

function plane(parent: T.Object3D, mat: T.Material, w: number, h: number, x: number, y: number, z: number) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

async function textureLogo(src: string, signal: AbortSignal) {
  const image = new Image();
  image.src = src;
  await image.decode();
  if (signal.aborted) return null;
  const texture = new T.Texture(image);
  texture.colorSpace = T.SRGBColorSpace;
  texture.needsUpdate = true;
  return { texture, ratio: image.naturalWidth / image.naturalHeight };
}

export async function createLatveria(canvas: HTMLCanvasElement, sponsors: SponsorItem[], signal: AbortSignal) {
  const loader = new GLTFLoader();
  const leafAsset = await loader.loadAsync(`${ASSETS}/gate-leaf.glb`);
  if (signal.aborted) {
    dispose(leafAsset.scene);
    return null;
  }
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch (error) {
    dispose(leafAsset.scene);
    throw error;
  }
  const scene = new T.Scene();
  const mist = new T.Color("#141e1a");
  scene.background = mist;
  scene.fog = new T.FogExp2(mist, .046);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const environment = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const reflections = pmrem.fromScene(environment, .1);
  environment.dispose();
  pmrem.dispose();
  scene.environment = reflections.texture;
  scene.environmentIntensity = .38;
  scene.add(new T.HemisphereLight("#c0c8b2", "#2a382d", .78));
  const key = new T.PointLight("#f2e5cd", 66, 26, 2);
  const fill = new T.PointLight("#a9cdad", 41, 20, 2);
  const revealLight = new T.SpotLight("#cee8c9", 113, 24, .66, .80, 2);
  revealLight.castShadow = true;
  revealLight.shadow.mapSize.set(768, 768);
  revealLight.shadow.normalBias = .025;
  revealLight.shadow.camera.near = .4;
  revealLight.shadow.camera.far = 19;
  scene.add(key, fill, revealLight, revealLight.target);

  const m = makeMaterials();
  const leaf = leafAsset.scene;
  const leafBounds = new T.Box3().setFromObject(leaf);
  const leafSize = leafBounds.getSize(new T.Vector3());
  const obsolete = new Set<T.Material>();
  leaf.traverse((object) => {
    if (!(object instanceof T.Mesh)) return;
    obsolete.add(object.material as T.Material);
    object.material = /center|handle|up1|up_set|main_O/.test(object.name) ? m.silver : m.iron;
  });
  obsolete.forEach((mat) => mat.dispose());
  batch(leaf);
  const gear = new T.PlaneGeometry(1, 1);
  const slots = Array.from({ length: sponsors.length + 1 }, (_, index) => {
    const final = index === sponsors.length;
    const sponsor = sponsors[index];
    const stone = chamber(m, index, final);
    const width = final ? 3.4 : 2.33 + index * .068;
    const height = final ? 7.45 : 5.25 + index * .15;
    const frame = new T.Group();
    frame.add(stone);
    arch(frame, m.stone, width + .10, height + .78, -.59, 1.95, .93);
    arch(frame, m.cutStone, width + .05, height + .7, -.28, .25, .52);
    arch(frame, m.iron, width + .03, height + .68, .1, .095, .21);
    for (const side of [-1, 1]) {
      const x = side * (width + .41);
      box(frame, m.cutStone, x, height * .38, .18, .38, height * .76, .39);
      for (let course = 0; course < 7; course++) {
        box(frame, m.recess, x, .48 + course * height * .109, .385, .38, .022, .014);
      }
      crest(frame, m.brass, side * (width + .91), height * .72, .42, final ? .86 : .56, index % 4);
    }
    // The masonry above the rectangular leaves bridges into the pointed crown.
    box(frame, m.recess, 0, height + .33, -.055, width * 2 + .17, .70, .49);
    crest(frame, m.silver, 0, height + .39, .23, final ? .63 : .39, index % 4);

    const side = index % 2 === 0 ? 1 : -1;
    const emblemX = side * 2.65;
    const emblemZ = -11.1;
    const flagship = sponsor?.level === "featured";
    if (sponsor) {
      const shrine = new T.Group();
      shrine.position.set(emblemX, 0, emblemZ);
      const half = flagship ? 2.15 : 1.97;
      const top = flagship ? 6.25 : 5.95;
      box(shrine, m.recess, 0, top * .43, -.07, half * 2.14, top * .82, .65);
      arch(shrine, m.cutStone, half, top, -.06, .23, .39);
      arch(shrine, m.brass, half - .11, top - .19, .35, .055, .08);
      for (const dy of [.15, .32]) box(shrine, m.stone, 0, dy, .18, half * 2.35, .18, 1.25);
      crest(shrine, m.brass, 0, top - .79, .39, .46, index % 4);
      if (sponsor.id === "ethindia") {
        box(shrine, new T.MeshStandardMaterial({ color: "#bdb69f", roughness: .7 }), 0, 3.05, .41, 3.8, 3.8, .04);
      }
      frame.add(shrine);
    } else {
      for (let step = 0; step < 5; step++) {
        box(frame, m.cutStone, 0, .07 + step * .065, -12.2 - step * .48, 6.0 - step * .46, .14 + step * .13, 3.6 - step * .26);
      }
      box(frame, m.floor, 0, -.15, -16, 12, .3, 11);
      box(frame, m.stone, 0, 5.35, -20.7, 13, 10.7, 1.0);
      arch(frame, m.cutStone, 3.45, 8.7, -20, .38, .32);
      arch(frame, m.iron, 2.56, 7.57, -19.6, .17, .42);
      const throne = new T.Group();
      throne.position.set(0, .77, -16.85);
      box(throne, m.stone, 0, .28, 0, 2.97, .55, 2.2);
      box(throne, m.iron, 0, 2.28, -.68, 2.45, 4.0, .34);
      box(throne, m.cloth, 0, 2.35, -.48, 1.67, 3.76, .14);
      arch(throne, m.silver, 1.25, 5.25, -.65, .19, .26);
      for (const arm of [-1, 1]) {
        box(throne, m.cutStone, arm * 1.22, .91, .13, .34, 1.38, 1.55);
        box(throne, m.silver, arm * 1.22, 1.65, .21, .47, .17, 1.62);
      }
      crest(throne, m.brass, 0, 4.42, -.34, .62, 3);
      frame.add(throne);
      for (const x of [-4.12, 4.12]) {
        box(frame, m.cloth, x, 5.88, -19.47, 1.54, 5.68, .09);
        crest(frame, m.silver, x, 6.52, -19.34, .78, 3);
      }
    }
    batch(frame);
    frame.traverse((object) => {
      if (object instanceof T.Mesh) object.receiveShadow = true;
    });
    const world = new T.Group();
    world.position.z = -index * CHAMBER_DEPTH;
    world.add(frame);
    scene.add(world);

    const design = gateDesign(index, final);
    const hinges = [-1, 1].map((direction) => {
      const hinge = new T.Group();
      hinge.position.x = width * direction;
      const door = new T.Group();
      const surface = leaf.clone();
      const sx = width / leafSize.x;
      const sy = height / leafSize.y;
      surface.scale.set(sx, sy, 1.65);
      surface.position.set(-leafBounds.min.x * sx, -leafBounds.min.y * sy, 0);
      door.add(surface);
      const ornament = new T.Group();
      const panel = new T.Shape();
      panel.moveTo(.045, .10);
      panel.lineTo(width - .04, .10);
      panel.lineTo(width - .04, height * .84);
      panel.quadraticCurveTo(width * .58, height * .86, .045, height * .58);
      panel.closePath();
      const infill = new T.Mesh(new T.ExtrudeGeometry(panel, {
        depth: .078, bevelEnabled: true, bevelSize: .017, bevelThickness: .018, bevelSegments: 1,
      }), m.recess);
      infill.position.z = -.106;
      ornament.add(infill);
      for (const line of design.ribs) {
        for (let i = 1; i < line.length; i++) {
          const [ax, ay] = line[i - 1], [bx, by] = line[i];
          const dx = (bx - ax) * width, dy = (by - ay) * height;
          const rib = box(ornament, m[design.metal], (ax + bx) * width / 2,
            (ay + by) * height / 2, .19, Math.hypot(dx, dy), final ? .105 : .074, .08);
          rib.rotation.z = Math.atan2(dy, dx);
        }
      }
      crest(ornament, final ? m.brass : m.silver, width * .47, height * .52, .1, final ? .81 : .54, index % 4);
      for (let stud = 0; stud <= 8; stud++) {
        const pin = new T.Mesh(new T.IcosahedronGeometry(final ? .066 : .046, 0), m.silver);
        pin.position.set(.14, .25 + stud * (height - .5) / 8, .12);
        ornament.add(pin);
      }
      door.add(batch(ornament));
      door.traverse((object) => {
        if (object instanceof T.Mesh) { object.castShadow = true; object.receiveShadow = true; }
      });
      door.scale.x = -direction;
      hinge.add(door);
      world.add(hinge);
      return hinge;
    });
    const tint = final ? "#92cba3" : "#99bdaa";
    const beam = wash(tint, "ray");
    const ray = plane(world, beam, width * 1.65, height * 1.36, 0, height * .43, -.17);
    ray.rotation.x = -.24;
    ray.renderOrder = 6;
    const spill = wash(tint, "floor");
    const light = plane(world, spill, width * 1.7, 9.7, 0, .018, 1.72);
    light.rotateX(-Math.PI / 2);
    const contact = wash("#050806", "shadow");
    contact.uniforms.amount.value = .6;
    const shadow = plane(world, contact, width * 1.95, 2.6, 0, .021, .05);
    shadow.rotateX(-Math.PI / 2);
    const frieze = wash(tint, "floor");
    plane(world, frieze, final ? 7.0 : 5.0, 5.1, final ? 0 : emblemX, 3.05, final ? -18.7 : emblemZ + .45);
    const cone = wash("#badcc7", "ray");
    plane(world, cone, 4.5, 5.4, emblemX, 3.95, emblemZ + .48);
    const logoSize = new T.Vector2();
    const logo = new T.Mesh(gear, new T.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, depthWrite: false, fog: false }));
    if (sponsor && MARKS[sponsor.id]) {
      logo.position.set(emblemX, 3.05, emblemZ + .54);
      logo.renderOrder = 7;
      world.add(logo);
      void textureLogo(`${ASSETS}/${MARKS[sponsor.id]}`, signal).then((mark) => {
        if (!mark || signal.aborted) { mark?.texture.dispose(); return; }
        const size = flagship ? 3.56 : 3.20;
        logoSize.set(size * Math.min(1, mark.ratio), size * Math.min(1, 1 / mark.ratio));
        logo.material.map = mark.texture;
        logo.material.needsUpdate = true;
      }).catch(() => {});
    } else {
      logo.material.dispose();
    }
    return { world, design, hinges, beam, ray, spill, contact, frieze, cone, logoSize, logo, emblemX, emblemZ };
  });

  const throneRoom = slots[slots.length - 1].world;
  const throneRim = new T.SpotLight("#77d494", 72, 18, 0.72, 0.85, 1.5);
  throneRim.position.set(2.4, 5.4, -19.2);
  throneRim.target.position.set(0.3, 2.5, -15.6);
  throneRoom.add(throneRim, throneRim.target);

  interface DoomRigState {
    mount: T.Group;
    scaleFactor: number;
    bones: Record<string, RigControl>;
    cloakChains: RigControl[][];
    qTmp1: T.Quaternion;
    qTmp2: T.Quaternion;
  }

  let doomRig: DoomRigState | null = null;
  let figureRequested = false;

  async function loadFigure() {
    figureRequested = true;
    try {
      const asset = await loader.loadAsync("/3d_models/victor_von_doom.glb");
      if (signal.aborted) {
        dispose(asset.scene);
        return;
      }
      asset.scene.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(asset.scene);
      const size = bounds.getSize(new T.Vector3());
      if (!Number.isFinite(size.y) || size.y <= 0) {
        dispose(asset.scene);
        return;
      }
      const center = bounds.getCenter(new T.Vector3());
      const targetHeight = 3.42;
      const scaleFactor = targetHeight / size.y;

      const mount = new T.Group();
      mount.scale.setScalar(scaleFactor);
      asset.scene.position.sub(new T.Vector3(center.x, bounds.min.y, center.z));
      mount.add(asset.scene);
      mount.position.set(0.88, 0.66, -15.3);
      mount.updateMatrixWorld(true);

      const modelRootInv = new T.Quaternion();
      mount.getWorldQuaternion(modelRootInv).invert();

      const bones: Record<string, RigControl> = {};
      const cloakMap = new Map<string, { num: number; ctrl: RigControl }>();

      asset.scene.traverse((object) => {
        if (object instanceof T.Mesh) {
          object.frustumCulled = false;
          object.castShadow = true;
          object.receiveShadow = true;
        }
        if (!(object instanceof T.Bone)) return;
        const name = object.name;
        const ctrl = makeRigControl(object, modelRootInv);
        if (/mixamorig:?Hips/i.test(name)) bones.hips = ctrl;
        else if (/mixamorig:?Spine_/i.test(name)) bones.spine = ctrl;
        else if (/mixamorig:?Spine1/i.test(name)) bones.spine1 = ctrl;
        else if (/mixamorig:?Spine2/i.test(name)) bones.spine2 = ctrl;
        else if (/mixamorig:?Neck/i.test(name)) bones.neck = ctrl;
        else if (/mixamorig:?Head_07/i.test(name)) bones.head = ctrl;
        else if (/mixamorig:?LeftShoulder/i.test(name)) bones.lShoulder = ctrl;
        else if (/mixamorig:?LeftArm/i.test(name)) bones.lArm = ctrl;
        else if (/mixamorig:?LeftForeArm/i.test(name)) bones.lForeArm = ctrl;
        else if (/mixamorig:?RightShoulder/i.test(name)) bones.rShoulder = ctrl;
        else if (/mixamorig:?RightArm/i.test(name)) bones.rArm = ctrl;
        else if (/mixamorig:?RightForeArm/i.test(name)) bones.rForeArm = ctrl;
        else if (/mixamorig:?LeftUpLeg/i.test(name)) bones.lUpLeg = ctrl;
        else if (/mixamorig:?LeftLeg/i.test(name)) bones.lLeg = ctrl;
        else if (/mixamorig:?LeftFoot/i.test(name)) bones.lFoot = ctrl;
        else if (/mixamorig:?RightUpLeg/i.test(name)) bones.rUpLeg = ctrl;
        else if (/mixamorig:?RightLeg/i.test(name)) bones.rLeg = ctrl;
        else if (/mixamorig:?RightFoot/i.test(name)) bones.rFoot = ctrl;
        else {
          const cm = name.match(/Cloak\.?(\d+)/i);
          if (cm && !/end/i.test(name)) {
            const num = parseInt(cm[1], 10);
            const bucket = String(Math.floor(num / 7));
            if (!cloakMap.has(bucket + ":" + num)) {
              cloakMap.set(bucket + ":" + num, { num, ctrl });
            }
          }
        }
      });

      const grouped = new Map<number, { num: number; ctrl: RigControl }[]>();
      cloakMap.forEach((entry) => {
        const g = Math.floor(entry.num / 7);
        const list = grouped.get(g) ?? [];
        list.push(entry);
        grouped.set(g, list);
      });
      const cloakChains: RigControl[][] = Array.from(grouped.values()).map((list) =>
        list.sort((a, b) => a.num - b.num).map((e) => e.ctrl)
      );

      throneRoom.add(mount);
      doomRig = {
        mount,
        scaleFactor,
        bones,
        cloakChains,
        qTmp1: new T.Quaternion(),
        qTmp2: new T.Quaternion(),
      };
      renderer.shadowMap.needsUpdate = true;
    } catch {
      // Optional GLB fallback guard
    }
  }

  let doomEnterTime: number | null = null;
  let doomDwell = 0;
  // Begin streaming Doom GLB as soon as the WebGL fortress mounts so Gate 08 is instant
  void loadFigure();

  const fog = wash("#809e91", "floor");
  const ground = plane(scene, fog, 14, 11, 0, .036, 0);
  ground.rotateX(-Math.PI / 2);
  const dustGeo = new T.BufferGeometry();
  const dustData = new Float32Array(108 * 3);
  for (let k = 0; k < dustData.length; k += 3) {
    dustData[k] = (Math.random() - .5) * 13;
    dustData[k + 1] = .18 + Math.random() * 6.2;
    dustData[k + 2] = Math.random() * -25;
  }
  dustGeo.setAttribute("position", new T.BufferAttribute(dustData, 3));
  const dust = new T.Points(dustGeo, new T.PointsMaterial({
    color: "#aab59b", size: .025, transparent: true, opacity: .40, depthWrite: false,
  }));
  scene.add(dust);

  const camera = new T.PerspectiveCamera(50, 1, .08, 82);
  const pointer = new T.Vector2();
  const target = new T.Vector3();
  let width = 0, height = 0, dpr = 1;
  let samples = 0, elapsed = 0;
  let shadowProgress = -1;
  function resize(nextWidth: number, nextHeight: number) {
    if (!nextWidth || !nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    camera.aspect = width / height;
    camera.fov = width < 680 ? 58 : 49;
    camera.updateProjectionMatrix();
    dpr = Math.min(window.devicePixelRatio || 1, width < 680 ? 1.1 : 1.65);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
  }

  return {
    resize,
    render(progress: number, time: number, delta: number, aimX: number, aimY: number) {
      const position = clamp(progress) * slots.length;
      const index = Math.min(slots.length - 1, Math.floor(position));
      const t = position - index;
      const isFinal = index === sponsors.length;
      if (!figureRequested) void loadFigure();
      const slot = slots[index];
      const narrow = width < 680;
      const hold = smooth((t - .28) / .17) * (1 - smooth((t - .78) / .19));
      // The two smooth terms accelerate through the threshold and ease during each reveal.
      const travelled = isFinal
        ? 17.0 * (.70 * smooth(t / .65) + .30 * t)
        : CHAMBER_DEPTH * (.12 * t + .50 * smooth(t / .46) + .38 * smooth((t - .78) / .22));
      const cameraZ = -index * CHAMBER_DEPTH + 7 - travelled;
      const parallax = Math.min(1, delta * .008);
      pointer.x += (aimX - pointer.x) * parallax;
      pointer.y += (aimY - pointer.y) * parallax;
      const sway = narrow || isFinal ? 0 : pointer.x * .22;
      const impact = Math.sin(t * 82) * smooth((t - .05) / .06) * (1 - smooth((t - .19) / .13)) * .020;
      const sideLook = isFinal ? 0 : slot.emblemX * hold;
      camera.position.set(
        sway + sideLook * (narrow ? .34 : .15),
        isFinal ? 2.48 + .22 * smooth(t) : 2.35 + impact + pointer.y * .1,
        cameraZ
      );
      target.set(
        sideLook + sway * .35,
        isFinal ? 2.74 : 2.80 - .18 * hold,
        isFinal
          ? slot.world.position.z - 15.65
          : T.MathUtils.lerp(cameraZ - 7.6, slot.world.position.z + slot.emblemZ + .54, hold)
      );
      camera.up.copy(Y);
      camera.lookAt(target);
      key.position.set(-2.7 + sway, 5.5, cameraZ - 1.1);
      fill.position.set(2.2, 3.95, cameraZ - 7.3);
      revealLight.position.set(isFinal ? -2.2 : slot.emblemX * .32, 6.5, slot.world.position.z - 1.5);
      revealLight.target.position.set(isFinal ? 0.5 : slot.emblemX, 2.7, slot.world.position.z + (isFinal ? -15.65 : slot.emblemZ));
      revealLight.intensity = 70 + (isFinal ? smooth(t * 2) : hold) * 78;

      // Choreograph Victor Von Doom in the throne room: regal idle -> turn & walk off frame after ~11s
      if (doomRig) {
        if (isFinal && t >= 0.38) {
          if (doomEnterTime === null) doomEnterTime = time;
          doomDwell = Math.max(0, time - doomEnterTime);
        } else if (!isFinal || t < 0.25) {
          doomEnterTime = null;
          doomDwell = 0;
        }

        const walkDelay = 11.0;
        const turnProgress = smooth((doomDwell - walkDelay) / 1.2);
        const walkTime = Math.max(0, doomDwell - (walkDelay + 0.65));
        const walkBlend = smooth(walkTime / 0.6);
        const walkDist = Math.min(7.5, walkTime * 1.15 * (0.35 + 0.65 * walkBlend));
        const exited = walkDist >= 6.8;

        const baseX = narrow ? 0 : 0.88;
        doomRig.mount.visible = !exited;
        doomRig.mount.position.set(baseX + walkDist, 0.66, -15.3);
        doomRig.mount.rotation.set(0, turnProgress * (Math.PI * 0.48), 0);

        if (!exited) {
          const { bones, cloakChains, qTmp1, qTmp2 } = doomRig;
          const breath = Math.sin(time * 1.65);
          const glance = Math.sin(time * 0.7) * 0.08 * (1 - turnProgress);
          const turnHeadLead = (smooth((doomDwell - (walkDelay - 0.35)) / 0.7) - turnProgress) * 0.55;

          const phase = walkTime * 3.8;
          const stride = Math.sin(phase);
          const cosPhase = Math.cos(phase);

          if (bones.hips) {
            bones.hips.bone.position.set(
              bones.hips.bindPos.x,
              bones.hips.bindPos.y + Math.abs(cosPhase) * 0.06 * walkBlend + breath * 0.015 * (1 - walkBlend),
              bones.hips.bindPos.z
            );
            applyBoneEuler(
              bones.hips,
              0,
              stride * 0.065 * walkBlend,
              cosPhase * 0.03 * walkBlend,
              qTmp1,
              qTmp2
            );
          }

          applyBoneEuler(
            bones.spine,
            0.05 * walkBlend + breath * 0.018,
            -stride * 0.04 * walkBlend,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.spine1,
            0.03 * walkBlend + breath * 0.024,
            -stride * 0.04 * walkBlend,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.spine2,
            breath * 0.025,
            -stride * 0.05 * walkBlend,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.neck,
            -breath * 0.015,
            glance * 0.45 + turnHeadLead * 0.45,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.head,
            breath * 0.012,
            glance * 0.65 + turnHeadLead * 0.65,
            0,
            qTmp1,
            qTmp2
          );

          // Relax arms smoothly into stride when walking
          applyBoneEuler(
            bones.lArm,
            (0.28 * stride * walkBlend) + breath * 0.02,
            0,
            -0.08 * walkBlend,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.rArm,
            (-0.28 * stride * walkBlend) + breath * 0.02,
            0,
            0.08 * walkBlend,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.lForeArm,
            (-0.18 + 0.14 * Math.max(0, stride)) * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.rForeArm,
            (-0.22 + 0.14 * Math.max(0, -stride)) * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );

          // Legs: alternating swing + knee flexion clearance + ankle strike
          applyBoneEuler(
            bones.lUpLeg,
            (-0.44 * stride - 0.06) * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.rUpLeg,
            (0.44 * stride + 0.06) * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.lLeg,
            Math.max(0, cosPhase) * 0.54 * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.rLeg,
            Math.max(0, -cosPhase) * 0.54 * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.lFoot,
            stride * 0.18 * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );
          applyBoneEuler(
            bones.rFoot,
            -stride * 0.18 * walkBlend,
            0,
            0,
            qTmp1,
            qTmp2
          );

          // Billowing royal cloak ripple (amplifies when turning & striding offstage)
          const cloakFlow = 1 + walkBlend * 1.4;
          for (let c = 0; c < cloakChains.length; c++) {
            const chain = cloakChains[c];
            for (let b = 0; b < chain.length; b++) {
              const wave = Math.sin(time * 2.4 - b * 0.7 + c * 1.1) * 0.032 * cloakFlow;
              const trailLift = -0.045 * walkBlend * (b + 1) * 0.35;
              applyBoneEuler(chain[b], wave + trailLift, 0, wave * 0.4, qTmp1, qTmp2);
            }
          }
        }
      }

      slots.forEach((room, roomIndex) => {
        room.world.visible = roomIndex >= index - 1 && roomIndex <= index + 1;
        const local = position - roomIndex;
        const lead = hingeProgress(local, room.design.duration);
        const follow = hingeProgress(local, room.design.duration, room.design.delay);
        const open = (lead + follow) / 2;
        room.hinges[0].rotation.y = (roomIndex % 2 ? follow : lead) * 1.66;
        room.hinges[1].rotation.y = -(roomIndex % 2 ? lead : follow) * 1.66;
        const leak = smooth((local - .01) / .16) * (1 - smooth((local - .40) / .28));
        room.beam.uniforms.amount.value = leak * (roomIndex === sponsors.length ? .37 : .17);
        room.ray.scale.x = .15 + open * .85;
        room.ray.visible = leak > .005;
        room.spill.uniforms.amount.value = .055 + leak * .29;
        room.contact.uniforms.amount.value = .54 * (1 - open * .73);
        const revealed = roomIndex === sponsors.length ? smooth((local - .27) / .37) : smooth((local - .20) / .23);
        const emblem = revealed * (1 - smooth((local - .79) / .15));
        const scale = (.88 + .12 * revealed) * (narrow ? Math.min(1, camera.aspect * 1.82) : 1);
        room.logo.scale.set(room.logoSize.x * scale, room.logoSize.y * scale, 1);
        room.logo.material.opacity = room.logo.material.map ? emblem : 0;
        room.cone.uniforms.amount.value = roomIndex === sponsors.length ? 0 : emblem * .095;
        room.frieze.uniforms.amount.value = revealed * (roomIndex === sponsors.length ? .42 : .32 + .08 * Math.sin(Math.PI * revealed));
      });
      ground.position.z = cameraZ - 5.7 - Math.sin(time * .23) * .75;
      fog.uniforms.amount.value = (isFinal ? .24 : .13) * (1 - .57 * smooth((t - .25) / .38));
      dust.position.set(Math.sin(time * .31) * .26, Math.cos(time * .6) * .06, Math.floor(cameraZ / 12) * 12 + 6);
      if (Math.abs(progress - shadowProgress) > .00055) {
        shadowProgress = progress;
        renderer.shadowMap.needsUpdate = true;
      }
      renderer.render(scene, camera);
      if (delta < 46) { samples++; elapsed += delta; }
      if (samples >= 90) {
        if (elapsed / samples > 21 && dpr > 1) {
          dpr = Math.max(1, dpr - .22);
          renderer.setPixelRatio(dpr);
          renderer.setSize(width, height, false);
        }
        samples = elapsed = 0;
      }
      return { legibility: isFinal ? hingeProgress(t - .53, .25) : 0 };
    },
    dispose() {
      dispose(scene);
      gear.dispose();
      reflections.dispose();
      revealLight.shadow.dispose();
      renderer.dispose();
    },
  };
}
