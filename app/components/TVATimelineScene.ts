import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

function dispose(root: THREE.Object3D, replaced: THREE.Material[] = []) {
  const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
  function collect(material: THREE.Material) {
    resources.add(material);
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) resources.add(value);
    }
  }
  replaced.forEach(collect);
  root.traverse((object) => {
    if (!("geometry" in object) || !("material" in object)) return;
    const { geometry, material } = object as THREE.Mesh;
    resources.add(geometry);
    (Array.isArray(material) ? material : [material]).forEach(collect);
  });
  resources.forEach((resource) => resource.dispose());
}

export async function createTimelineScene(canvas: HTMLCanvasElement, count: number, signal: AbortSignal) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "default",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.25 : 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const projection = new THREE.Vector3();
  const target = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3();

  let gltf;
  try {
    gltf = await new GLTFLoader().loadAsync("/3d_models/vintage_tv.glb");
  } catch (err) {
    renderer.dispose();
    throw err;
  }
  const model = gltf.scene;
  const screen = model.getObjectByName("Object_6");
  const glass = model.getObjectByName("Object_4");

  if (signal.aborted || !(screen instanceof THREE.Mesh) || !(glass instanceof THREE.Mesh)) {
    dispose(model);
    renderer.dispose();
    throw new Error("CRT geometry unavailable");
  }

  // Object_6 is the phosphor surface, behind the offset Object_4 lens.
  // The asset's local +X faces the viewer, +Y points up and -Z points right.
  const originals = [screen.material, glass.material].flat() as THREE.Material[];
  screen.material = new THREE.MeshBasicMaterial({ color: 0x160e07, toneMapped: false });
  glass.material = new THREE.MeshBasicMaterial({
    color: 0xb58c60, transparent: true, opacity: 0.055, depthWrite: false, toneMapped: false,
  });

  const bounds = new THREE.Box3().setFromObject(model, true);
  model.position.sub(bounds.getCenter(new THREE.Vector3()));
  scene.add(model, new THREE.HemisphereLight(0xffdeb2, 0x2b3e30, 2));
  const key = new THREE.DirectionalLight(0xffc694, 3);
  key.position.set(-4, 5, 8);
  const fill = new THREE.DirectionalLight(0x86a991, 1.6);
  fill.position.set(5, 1, 3);
  scene.add(key, fill);

  scene.updateMatrixWorld(true);
  const screenBounds = new THREE.Box3().setFromObject(screen, true);
  screen.geometry.computeBoundingBox();
  const surface = screen.geometry.boundingBox!;
  const raycaster = new THREE.Raycaster();
  const front = new THREE.Vector3(-1, 0, 0);
  screen.material.side = THREE.DoubleSide;
  const probe = new THREE.Mesh(screen.geometry, screen.material);

  function point(u: number, v: number) {
    const y = THREE.MathUtils.lerp(surface.min.y, surface.max.y, v);
    const z = THREE.MathUtils.lerp(surface.max.z, surface.min.z, u);
    raycaster.set(new THREE.Vector3(surface.max.x + 1, y, z), front);
    const hit = raycaster.intersectObject(probe, false)[0];
    if (!hit) throw new Error("Timeline coordinate outside the CRT surface");
    return hit.point.add(new THREE.Vector3(0.007, 0, 0));
  }

  function trace(points: THREE.Vector3[], color: number, opacity: number) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
    const line = new THREE.Line(geometry, material);
    screen!.add(line);
    return line;
  }

  const path = (u: number) => point(u, 0.53 + Math.sin(u * Math.PI * 3) * 0.058);
  const sample = (start: number, end: number, steps: number) =>
    Array.from({ length: steps + 1 }, (_, i) => path(THREE.MathUtils.lerp(start, end, i / steps)));

  for (let v = 0.22; v <= 0.81; v += 0.09) {
    trace(Array.from({ length: 25 }, (_, i) => point(0.09 + i * 0.82 / 24, v)), 0xb4814d, 0.11);
  }

  const start = 0.105;
  const end = 0.895;
  const spacing = (end - start) / Math.max(1, count - 1);
  const base = sample(start, end, 160);
  const standby = trace(sample(0.36, 0.64, 40), 0xf5a45d, 0.56);
  // A phosphor texture is mapped onto the actual curved screen geometry.
  const phosphor = document.createElement("canvas");
  phosphor.width = 1024;
  phosphor.height = 512;
  const ink = phosphor.getContext("2d")!;
  ink.fillStyle = "#160e07";
  ink.fillRect(0, 0, 1024, 512);
  ink.textAlign = "center";
  ink.fillStyle = "#e9a665";
  ink.font = "24px monospace";
  ink.fillText("TIME VARIANCE AUTHORITY", 512, 145);
  ink.font = "bold 66px monospace";
  ink.fillText("SACRED", 512, 235);
  ink.fillText("TIMELINE", 512, 310);
  ink.font = "18px monospace";
  ink.fillStyle = "#b89d78";
  ink.fillText("HACKSYNC / ARCHIVED TRANSMISSION", 512, 390);
  const standbyTexture = new THREE.CanvasTexture(phosphor);
  standbyTexture.colorSpace = THREE.SRGBColorSpace;
  const screenPositions = screen.geometry.attributes.position;
  const uv = new Float32Array(screenPositions.count * 2);
  for (let i = 0; i < screenPositions.count; i++) {
    uv[i * 2] = (surface.max.z - screenPositions.getZ(i)) / (surface.max.z - surface.min.z);
    uv[i * 2 + 1] = (screenPositions.getY(i) - surface.min.y) / (surface.max.y - surface.min.y);
  }
  screen.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  const standbyMaterial = new THREE.MeshBasicMaterial({map: standbyTexture, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false});
  const standbyPanel = new THREE.Mesh(screen.geometry, standbyMaterial);
  standbyPanel.position.x = 0.012;
  screen.add(standbyPanel);

  // A ribbon follows the phosphor surface. Its UVs measure distance along
  // and across the strand so the light falls off continuously at both edges.
  const beamPositions: number[] = [];
  const beamUVs: number[] = [];
  const beamIndices: number[] = [];
  const tangent = new THREE.Vector3();
  const across = new THREE.Vector3();
  base.forEach((centerline, i) => {
    tangent.subVectors(base[Math.min(i + 1, base.length - 1)], base[Math.max(i - 1, 0)]);
    across.set(0, -tangent.z, tangent.y).normalize().multiplyScalar(0.019);
    for (const side of [-1, 1]) {
      beamPositions.push(centerline.x + .014, centerline.y + side * across.y, centerline.z + side * across.z);
      beamUVs.push(i / (base.length - 1), side);
    }
    if (i > 0) {
      const j = i * 2;
      beamIndices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  });
  const beamGeometry = new THREE.BufferGeometry();
  beamGeometry.setAttribute("position", new THREE.Float32BufferAttribute(beamPositions, 3));
  beamGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(beamUVs, 2));
  beamGeometry.setIndex(beamIndices);
  const beamMaterial = new THREE.ShaderMaterial({
    uniforms: { reveal: { value: 0 }, clock: { value: 0 } },
    side: THREE.DoubleSide, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `
      varying vec2 strand;
      void main() {
        strand = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float reveal;
      uniform float clock;
      varying vec2 strand;
      void main() {
        float u = strand.x;
        float weave = sin(u * 151.0 + sin(u * 43.0)) * 0.019;
        float d = abs(strand.y - weave);
        float shimmer = 0.96 + 0.04 * sin(u * 96.0 - clock * 1.7);
        float core = exp(-pow(d / (0.095 * shimmer), 2.0));
        float amber = exp(-pow(d / 0.24, 2.0));
        float halo = exp(-4.8 * d * d) * (1.0 - smoothstep(0.78, 1.0, d));
        float tip = 1.0 - smoothstep(reveal - 0.0025, reveal + 0.0001, u);
        vec3 light = vec3(1.0, 0.97, 0.78) * core
                   + vec3(0.84, 0.47, 0.13) * amber * 0.76
                   + vec3(0.70, 0.25, 0.065) * halo * 0.28;
        gl_FragColor = vec4(light * shimmer * tip, 1.0);
      }
    `,
  });
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  screen.add(beam);
  const nodeGeometry = new THREE.OctahedronGeometry(0.017);
  const segments = Array.from({ length: count }, (_, i) => {
    const u = start + i * spacing;
    const node = path(u);
    const side = i % 2 === 0 ? 1 : -1;
    const branchPoints = Array.from({ length: 25 }, (_, step) => {
      const t = step / 24;
      return point(u + spacing * 0.38 * t, 0.53 + Math.sin(u * Math.PI * 3) * 0.058 + side * 0.12 * t * t);
    });
    const branch = trace(branchPoints, 0xe68141, 0.62);
    const marker = new THREE.Mesh(nodeGeometry, new THREE.MeshBasicMaterial({ color: 0xffbd76, toneMapped: false }));
    marker.position.copy(node);
    marker.position.x += 0.008;
    screen.add(marker);
    return { node, branch, tip: branchPoints[branchPoints.length - 1], marker };
  });

  const sparkCanvas = document.createElement("canvas");
  sparkCanvas.width = sparkCanvas.height = 32;
  const sparkInk = sparkCanvas.getContext("2d")!;
  const sparkLight = sparkInk.createRadialGradient(16, 16, 0, 16, 16, 16);
  sparkLight.addColorStop(0, "#fff9e8");
  sparkLight.addColorStop(.15, "#ffe1a8");
  sparkLight.addColorStop(.4, "#ffae5960");
  sparkLight.addColorStop(1, "#ff8a3000");
  sparkInk.fillStyle = sparkLight;
  sparkInk.fillRect(0, 0, 32, 32);
  const sparkTexture = new THREE.CanvasTexture(sparkCanvas);
  const sparks = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(36 * 3), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  sparks.setAttribute("position", positions);
  const particles = new THREE.Points(sparks, new THREE.PointsMaterial({
    map: sparkTexture, color: 0xffd39c, size: .012, transparent: true,
    opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  }));
  particles.frustumCulled = false;
  screen.add(particles);

  if (signal.aborted) {
    dispose(scene, originals);
    renderer.dispose();
    throw new Error("Timeline aborted");
  }


  const center = screenBounds.getCenter(new THREE.Vector3());
  const normal = new THREE.Vector3(1, 0, 0).transformDirection(screen.matrixWorld);
  const right = new THREE.Vector3(0, 0, -1).transformDirection(screen.matrixWorld);
  const up = new THREE.Vector3(0, 1, 0).transformDirection(screen.matrixWorld);
  const phosphorWidth = Math.abs((surface.max.z - surface.min.z) * screen.getWorldScale(new THREE.Vector3()).z);
  const phosphorHeight = Math.abs((surface.max.y - surface.min.y) * screen.getWorldScale(new THREE.Vector3()).y);
  const frontPlane = point(0.5, 0.5).applyMatrix4(screen.matrixWorld);
  center.addScaledVector(normal, frontPlane.clone().sub(center).dot(normal));

  // Fit all eight model bounds corners in the camera basis, rather than
  // assuming that the GLB local axes match the camera or viewport.
  const worldBounds = new THREE.Box3().setFromObject(model, true);
  const modelCenter = worldBounds.getCenter(new THREE.Vector3());
  const corners: THREE.Vector3[] = [];
  for (const x of [worldBounds.min.x, worldBounds.max.x])
    for (const y of [worldBounds.min.y, worldBounds.max.y])
      for (const z of [worldBounds.min.z, worldBounds.max.z])
        corners.push(new THREE.Vector3(x, y, z).sub(modelCenter));

  let width = 1;
  let height = 1;
  let wideDistance = 16;
  let coverSpan = 1;
  let trackingSpan = 1;
  const smooth = (low: number, high: number, value: number) => THREE.MathUtils.smoothstep(value, low, high);
  const mix = THREE.MathUtils.lerp;

  return {
    resize(nextWidth: number, nextHeight: number) {
      width = nextWidth;
      height = nextHeight;
      camera.aspect = width / height;
      const wideFov = Math.tan(THREE.MathUtils.degToRad(38 / 2));
      wideDistance = Math.max(...corners.map((corner) =>
        corner.dot(normal) + Math.max(
          Math.abs(corner.dot(up)) / wideFov,
          Math.abs(corner.dot(right)) / (wideFov * camera.aspect),
        ) * 1.18,
      ));
      coverSpan = Math.min(phosphorWidth * 0.79, phosphorHeight * 0.77 * camera.aspect);
      const visibleIntervals = width < 640 ? 2.15 : 3.65;
      trackingSpan = Math.min(coverSpan, phosphorWidth * spacing * visibleIntervals);
      renderer.setSize(width, height, false);
    },
    render(progress: number, sequence: number, active: number, time: number,
      project: (i: number, x: number, y: number, branchX: number, branchY: number) => void) {
      const push = smooth(0.15, 0.35, progress);
      const enter = smooth(0.35, 0.45, progress);
      const span = mix(coverSpan, trackingSpan, enter);
      const sweep = Math.min(Math.max(0, count - 1), Math.max(0, sequence - 0.42));
      const currentU = start + sweep * spacing;
      const inset = span / (2 * phosphorWidth) + 0.052;
      const trackingU = THREE.MathUtils.clamp(currentU, inset, 1 - inset);
      camera.fov = mix(38, 30, push) - enter * 5;
      camera.updateProjectionMatrix();
      const distance = span / (2 * camera.aspect * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));

      target.copy(modelCenter).lerp(center, push);
      target.addScaledVector(right, (trackingU - 0.5) * phosphorWidth * enter);
      target.addScaledVector(up, phosphorHeight * 0.037 * enter);
      cameraOffset.copy(normal).multiplyScalar(mix(wideDistance, distance, push));
      const drift = 0;
      cameraOffset.addScaledVector(right, -drift).addScaledVector(up, drift * 0.5);
      camera.position.copy(target).add(cameraOffset);
      camera.lookAt(target);
      camera.updateMatrixWorld();

      standbyPanel.visible = progress < 0.44;
      standbyMaterial.opacity = (1 - smooth(0.29, 0.44, progress)) * (.975 + Math.sin(time * 8.3) * .015 + Math.sin(time * 19) * .01);
      standby.visible = active < 0;
      standby.material.opacity = (0.64 + Math.sin(time * 8.3) * 0.07 + Math.sin(time * 19) * 0.045) * (1 - enter);
      const signal = Math.min(1, sequence / Math.max(1, count - 1));
      beam.visible = active >= 0 && signal > 0;
      beamMaterial.uniforms.reveal.value = signal;
      beamMaterial.uniforms.clock.value = time;
      const renderPosition = (position: THREE.Vector3) => projection.copy(position).applyMatrix4(screen.matrixWorld).project(camera);

      segments.forEach(({ node, branch, tip, marker }, i) => {
        const revealed = i <= active;
        branch.visible = revealed;
        marker.visible = revealed;
        if (!revealed) {
          project(i, -1, -1, -1, -1);
          return;
        }
        const amount = smooth(i, i + 0.5, sequence);
        branch.geometry.setDrawRange(0, Math.round(1 + amount * 24));
        branch.material.opacity = i === active ? 0.75 : 0.36;
        marker.scale.setScalar(i === active ? 1.1 + Math.sin(time * 4) * 0.16 : 0.75);
        marker.material.color.setHex(i === active ? 0xffdd9e : 0xe99451);
        renderPosition(node);
        const x = (projection.x + 1) * width / 2;
        const y = (1 - projection.y) * height / 2;
        renderPosition(tip);
        project(i, x, y, (projection.x + 1) * width / 2, (1 - projection.y) * height / 2);
      });

      particles.visible = active >= 0 && signal > 0.01;
      if (particles.visible) {
        for (let i = 0; i < positions.count; i++) {
          const spark = base[Math.floor(((time * 0.12 + i / positions.count) % 1) * signal * (base.length - 1))];
          positions.setXYZ(i, spark.x + .028, spark.y + Math.sin(time * 1.6 + i * 2.4) * .004, spark.z);
        }
        positions.needsUpdate = true;
      }
      renderer.render(scene, camera);
    },
    dispose() {
      dispose(scene, originals);
      renderer.dispose();
    },
  };
}
