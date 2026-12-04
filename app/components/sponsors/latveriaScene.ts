import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gateDesign, hingeProgress } from "./gateDesign";
import type { SponsorItem } from "@/app/data/sponsors";
import { arch, batch, box, CHAMBER_DEPTH, chamber, clamp, crest, makeMaterials, smooth } from "./fortress";

import { ASSETS, MARKS } from "./assets";

const Y = new T.Vector3(0, 1, 0);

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
    const emblemZ = -8.35;
    const flagship = sponsor?.level === "featured";
    if (sponsor) {
      const shrine = new T.Group();
      shrine.position.set(emblemX, 0, emblemZ);
      const half = flagship ? 1.69 : 1.45;
      const top = flagship ? 5.1 : 4.53;
      box(shrine, m.recess, 0, top * .43, -.07, half * 2.14, top * .82, .65);
      arch(shrine, m.cutStone, half, top, -.06, .23, .39);
      arch(shrine, m.brass, half - .11, top - .19, .35, .055, .08);
      for (const dy of [.15, .32]) box(shrine, m.stone, 0, dy, .18, half * 2.35, .18, 1.25);
      crest(shrine, m.brass, 0, 3.83, .39, .46, index % 4);
      if (sponsor.id === "ethindia") {
        box(shrine, new T.MeshStandardMaterial({ color: "#bdb69f", roughness: .7 }), 0, 2.6, .41, 1.75, 1.75, .04);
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
    plane(world, frieze, final ? 7.0 : 4.75, 4.4, final ? 0 : emblemX, 2.74, final ? -18.7 : emblemZ + .43);
    const logo = new T.Mesh(gear, new T.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    if (sponsor && MARKS[sponsor.id]) {
      logo.position.set(emblemX, flagship ? 2.60 : 2.47, emblemZ + .46);
      logo.renderOrder = 7;
      world.add(logo);
      void textureLogo(`${ASSETS}/${MARKS[sponsor.id]}`, signal).then((mark) => {
        if (!mark || signal.aborted) { mark?.texture.dispose(); return; }
        const size = flagship ? 1.72 : 1.52;
        logo.scale.set(size * Math.min(1, mark.ratio), size * Math.min(1, 1 / mark.ratio), 1);
        logo.material.map = mark.texture;
        logo.material.needsUpdate = true;
      }).catch(() => {});
    } else {
      logo.material.dispose();
    }
    return { world, design, hinges, beam, ray, spill, contact, frieze, logo, emblemX, emblemZ };
  });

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
      const slot = slots[index];
      const hold = smooth((t - .28) / .17) * (1 - smooth((t - .70) / .23));
      // The two smooth terms accelerate through the threshold and ease during each reveal.
      const travelled = isFinal
        ? 17.9 * (.70 * smooth(t / .65) + .30 * t)
        : CHAMBER_DEPTH * (.27 * t + .49 * smooth(t / .48) + .24 * smooth((t - .68) / .32));
      const cameraZ = -index * CHAMBER_DEPTH + 7 - travelled;
      const narrow = width < 680;
      const parallax = Math.min(1, delta * .008);
      pointer.x += (aimX - pointer.x) * parallax;
      pointer.y += (aimY - pointer.y) * parallax;
      const sway = narrow ? 0 : pointer.x * .22;
      const impact = Math.sin(t * 82) * smooth((t - .05) / .06) * (1 - smooth((t - .19) / .13)) * .020;
      const sideLook = isFinal ? 0 : slot.emblemX * hold;
      camera.position.set(sway + sideLook * (narrow ? .34 : .15), 2.35 + (isFinal ? .53 * smooth(t) : 0) + impact + pointer.y * .1, cameraZ);
      target.set(sideLook * (narrow ? .96 : .67) + sway * .35,
        isFinal ? 2.88 + .32 * smooth(t) : 2.80,
        cameraZ - 7.6);
      camera.up.copy(Y);
      camera.lookAt(target);
      key.position.set(-2.7 + sway, 5.5, cameraZ - 1.1);
      fill.position.set(2.2, 3.95, cameraZ - 7.3);
      revealLight.position.set(isFinal ? -2.2 : slot.emblemX * .32, 6.5, slot.world.position.z - 1.5);
      revealLight.target.position.set(isFinal ? 0 : slot.emblemX, 2.7, slot.world.position.z + (isFinal ? -15.8 : slot.emblemZ));
      revealLight.intensity = 70 + (isFinal ? smooth(t * 2) : hold) * 69;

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
        room.logo.material.opacity = room.logo.material.map ? revealed : 0;
        room.frieze.uniforms.amount.value = revealed * (roomIndex === sponsors.length ? .42 : .14);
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
      return { index, local: t, legibility: isFinal ? smooth((t - .53) / .28) : hold };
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
