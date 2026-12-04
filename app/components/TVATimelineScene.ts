import * as THREE from "three";
import { INFINITY_STONE_THEMES } from "./TVAStoneThemes";

export interface BranchProjectResult {
  show: boolean;
  tipX: number;
  edge: number;
}

function disposeScene(root: THREE.Object3D) {
  const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();
  const collect = (material: THREE.Material) => {
    resources.add(material);
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) resources.add(value);
    }
  };
  root.traverse((object) => {
    if ("geometry" in object && object.geometry instanceof THREE.BufferGeometry) {
      resources.add(object.geometry);
    }
    if ("material" in object && object.material) {
      const mats = Array.isArray(object.material) ? object.material : [object.material];
      mats.forEach(collect);
    }
  });
  resources.forEach((resource) => resource.dispose());
}

/**
 * Builds an updatable strip BufferGeometry carrying spine coordinates,
 * normal direction, normalized arc u, and side (-1 / +1) so shaders can render
 * either the glowing core ribbon or true 3D corkscrew tendrils around any curve.
 */
function buildCurveStripGeometry(pointsCount: number) {
  const vertexCount = pointsCount * 2;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2); // x = u (0..1), y = side (-1..+1)
  const indices: number[] = [];

  for (let i = 0; i < pointsCount; i++) {
    const u = pointsCount <= 1 ? 0 : i / (pointsCount - 1);
    uvs[i * 4 + 0] = u;
    uvs[i * 4 + 1] = -1;
    uvs[i * 4 + 2] = u;
    uvs[i * 4 + 3] = 1;
    if (i > 0) {
      const j = i * 2;
      indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const normAttr = new THREE.BufferAttribute(normals, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  normAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", posAttr);
  geometry.setAttribute("aNormal", normAttr);
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return { geometry, posAttr, normAttr };
}

function writeCurveStripGeometry(
  pts: THREE.Vector3[],
  posAttr: THREE.BufferAttribute,
  normAttr: THREE.BufferAttribute,
  zOffset = 0
) {
  const n = pts.length;
  const posArr = posAttr.array as Float32Array;
  const normArr = normAttr.array as Float32Array;
  let tx = 1;
  let ty = 0;

  for (let i = 0; i < n; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(n - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy);
    if (len > 1e-6) {
      tx = dx / len;
      ty = dy / len;
    }
    const nx = -ty;
    const ny = tx;
    const p = pts[i];
    const baseZ = p.z + zOffset;

    for (let s = 0; s < 2; s++) {
      const idx = (i * 2 + s) * 3;
      posArr[idx] = p.x;
      posArr[idx + 1] = p.y;
      posArr[idx + 2] = baseZ;
      normArr[idx] = nx;
      normArr[idx + 1] = ny;
      normArr[idx + 2] = 0;
    }
  }

  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
}

const CORE_STRAND_VERT = `
  attribute vec3 aNormal;
  uniform float uHalfWidth;
  varying vec2 strand;
  void main() {
    strand = uv;
    vec3 displaced = position + aNormal * (uv.y * uHalfWidth);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const CORE_STRAND_FRAG = `
  uniform float uReveal;
  uniform float uClock;
  uniform float uAlpha;
  uniform vec3 uCoreColor;
  uniform vec3 uGlowColor;
  uniform vec3 uHaloColor;
  varying vec2 strand;
  void main() {
    float u = strand.x;
    float weave = sin(u * 145.0 + sin(u * 41.0)) * 0.022;
    float d = abs(strand.y - weave);
    float shimmer = 0.96 + 0.04 * sin(u * 92.0 - uClock * 1.7);
    float core = exp(-pow(d / (0.095 * shimmer), 2.0));
    float glow = exp(-pow(d / 0.25, 2.0));
    float halo = exp(-4.6 * d * d) * (1.0 - smoothstep(0.78, 1.0, d));
    float tip = 1.0 - smoothstep(uReveal - 0.008, uReveal + 0.001, u);
    vec3 light = uCoreColor * core
               + uGlowColor * glow * 0.80
               + uHaloColor * halo * 0.34;
    gl_FragColor = vec4(light * shimmer * tip * uAlpha, 1.0);
  }
`;

const SPIRAL_TENDRIL_VERT = `
  attribute vec3 aNormal;
  uniform float uRadius;
  uniform float uHalfWidth;
  uniform float uFreq;
  uniform float uScrollPhase;
  uniform float uPhaseOffset;
  uniform float uClock;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float u = uv.x;
    float theta = u * uFreq - uScrollPhase + uPhaseOffset + uClock * 0.45;
    // Smoothly braid out from start and converge subtly near reveal tip
    float envStart = smoothstep(0.0, 0.04, u);
    float envTip = smoothstep(0.0, 0.06, max(0.0001, uReveal - u));
    float radius = uRadius * envStart * mix(0.35, 1.0, envTip);

    float sTheta = sin(theta);
    float cTheta = cos(theta);
    vDepth = cTheta;

    vec3 spiralOffset = aNormal * (sTheta * radius) + vec3(0.0, 0.0, cTheta * radius * 0.55);
    vec3 ribbonOffset = aNormal * (uv.y * uHalfWidth);
    vec3 displaced = position + spiralOffset + ribbonOffset;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const SPIRAL_TENDRIL_FRAG = `
  uniform float uReveal;
  uniform float uAlpha;
  uniform vec3 uCoreColor;
  uniform vec3 uGlowColor;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    float u = vUv.x;
    float d = abs(vUv.y);
    float core = exp(-d * d * 7.8);
    float aura = exp(-d * d * 2.4) * (1.0 - smoothstep(0.82, 1.0, d));
    float tip = 1.0 - smoothstep(uReveal - 0.01, uReveal + 0.001, u);
    // Slightly softer when coiling behind the main strand
    float depthShade = mix(0.45, 1.0, vDepth * 0.5 + 0.5);
    vec3 col = (uCoreColor * core * 0.9 + uGlowColor * aura * 0.72) * depthShade;
    gl_FragColor = vec4(col * tip * uAlpha, 1.0);
  }
`;

function createCoreMaterial(
  core: [number, number, number],
  glow: [number, number, number],
  halo: [number, number, number],
  halfWidth: number
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uReveal: { value: 0 },
      uClock: { value: 0 },
      uAlpha: { value: 1 },
      uHalfWidth: { value: halfWidth },
      uCoreColor: { value: new THREE.Vector3(...core) },
      uGlowColor: { value: new THREE.Vector3(...glow) },
      uHaloColor: { value: new THREE.Vector3(...halo) },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    vertexShader: CORE_STRAND_VERT,
    fragmentShader: CORE_STRAND_FRAG,
  });
}

function createSpiralMaterial(
  core: [number, number, number],
  glow: [number, number, number],
  opts: { radius: number; halfWidth: number; freq: number; phaseOffset: number }
) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uReveal: { value: 0 },
      uClock: { value: 0 },
      uScrollPhase: { value: 0 },
      uAlpha: { value: 1 },
      uRadius: { value: opts.radius },
      uHalfWidth: { value: opts.halfWidth },
      uFreq: { value: opts.freq },
      uPhaseOffset: { value: opts.phaseOffset },
      uCoreColor: { value: new THREE.Vector3(...core) },
      uGlowColor: { value: new THREE.Vector3(...glow) },
    },
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    vertexShader: SPIRAL_TENDRIL_VERT,
    fragmentShader: SPIRAL_TENDRIL_FRAG,
  });
}

/**
 * Procedural full-viewport TVA phosphor CRT scene:
 * - Main glowing yellow-orange Sacred Timeline + 4 thinner orange spiraling tendrils spinning on scroll
 * - 11 Infinity-Stone colored Nexus branches (glowing spine + coiling spiral threads) connecting directly to cards
 */
export async function createTimelineScene(
  canvas: HTMLCanvasElement,
  count: number,
  signal: AbortSignal
) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: "default",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x0b0603, 1);
  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.25 : 1.5)
  );

  const scene = new THREE.Scene();
  const fovDeg = 34;
  const camera = new THREE.PerspectiveCamera(fovDeg, 1, 0.1, 100);
  const projection = new THREE.Vector3();

  // Horizontal Sacred Timeline world coordinates
  const spacing = 1.2;
  const trackLength = Math.max(1, count - 1) * spacing;
  const startX = -trackLength / 2;
  const endX = trackLength / 2;
  const gridSpanX = trackLength + 10.0;
  const gridSpanY = 4.2;

  // Full-bleed phosphor CRT screen backdrop shader
  const backdropGeo = new THREE.PlaneGeometry(gridSpanX + 16, 12, 1, 1);
  const backdropMat = new THREE.ShaderMaterial({
    uniforms: {
      uClock: { value: 0 },
      uCamX: { value: 0 },
      uVisibleW: { value: 3.2 },
      uVisibleH: { value: 2.0 },
    },
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      varying vec2 vWorldXY;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldXY = worldPos.xy;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uClock;
      uniform float uCamX;
      uniform float uVisibleW;
      uniform float uVisibleH;
      varying vec2 vWorldXY;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vec2(
          (vWorldXY.x - uCamX) / max(0.001, uVisibleW) + 0.5,
          vWorldXY.y / max(0.001, uVisibleH) + 0.5
        );
        vec2 centered = uv * 2.0 - 1.0;
        float r2 = dot(centered, centered);

        vec3 centerCol = vec3(0.118, 0.072, 0.036);
        vec3 midCol = vec3(0.068, 0.041, 0.021);
        vec3 edgeCol = vec3(0.030, 0.018, 0.010);

        vec3 col = mix(centerCol, midCol, smoothstep(0.0, 0.72, r2));
        col = mix(col, edgeCol, smoothstep(0.55, 1.65, r2));

        float band = exp(-abs(vWorldXY.y) * 2.4);
        col += vec3(0.12, 0.058, 0.018) * band * 0.42;

        float n = (hash(uv * 320.0 + fract(uClock * 0.73)) - 0.5) * 0.016;
        col = max(vec3(0.0), col + n);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const backdrop = new THREE.Mesh(backdropGeo, backdropMat);
  backdrop.position.z = -0.05;
  scene.add(backdrop);

  const screenGroup = new THREE.Group();
  scene.add(screenGroup);

  const trace = (points: THREE.Vector3[], color: number, opacity: number) => {
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    });
    const line = new THREE.Line(geometry, material);
    screenGroup.add(line);
    return line;
  };

  // Edge-to-edge CRT coordinate grid
  const gridLeft = -gridSpanX / 2;
  const gridRight = gridSpanX / 2;
  const gridBottom = -gridSpanY / 2;
  const gridTop = gridSpanY / 2;

  for (let y = -1.6; y <= 1.61; y += 0.32) {
    trace(
      [new THREE.Vector3(gridLeft, y, -0.02), new THREE.Vector3(gridRight, y, -0.02)],
      0xb4814d,
      Math.abs(y) < 0.05 ? 0.16 : 0.095
    );
  }
  for (let x = Math.floor(gridLeft); x <= Math.ceil(gridRight); x += 0.6) {
    trace(
      [new THREE.Vector3(x, gridBottom, -0.02), new THREE.Vector3(x, gridTop, -0.02)],
      0xb4814d,
      0.085
    );
  }

  // Main Sacred Timeline centerline
  const pathPoint = (u: number) => {
    const x = THREE.MathUtils.lerp(startX, endX, u);
    const y = Math.sin(u * Math.PI * 3) * 0.105;
    return new THREE.Vector3(x, y, 0);
  };
  const base = Array.from({ length: 241 }, (_, i) => pathPoint(i / 240));
  const startCamX = startX + spacing * 0.8;

  // Ambient standby waveform
  const standbyHalfSpan = 1.1;
  const standbyPoints = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const x = THREE.MathUtils.lerp(startCamX - standbyHalfSpan, startCamX + standbyHalfSpan, t);
    const wave = Math.sin(t * Math.PI * 3) * 0.055;
    return new THREE.Vector3(x, wave, 0.005);
  });
  const standbyLine = trace(standbyPoints, 0xf5a45d, 0.62);

  // Standby phosphor watermark texture
  const phosphor = document.createElement("canvas");
  phosphor.width = 1440;
  phosphor.height = 720;
  const ink = phosphor.getContext("2d")!;
  ink.clearRect(0, 0, 1440, 720);
  ink.textAlign = "center";
  ink.fillStyle = "#e9a665";
  ink.font = "28px monospace";
  ink.fillText("TIME VARIANCE AUTHORITY", 720, 215);
  ink.font = "bold 96px monospace";
  ink.fillStyle = "#f5e5ce";
  ink.fillText("SACRED", 720, 330);
  ink.fillText("TIMELINE", 720, 430);
  ink.font = "22px monospace";
  ink.fillStyle = "#c1a990";
  ink.fillText("SCROLL TO TRACE CHRONOLOGY", 720, 520);

  const standbyTexture = new THREE.CanvasTexture(phosphor);
  standbyTexture.colorSpace = THREE.SRGBColorSpace;
  const standbyMaterial = new THREE.MeshBasicMaterial({
    map: standbyTexture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const standbyPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), standbyMaterial);
  standbyPanel.position.set(startCamX, 0.04, 0.015);
  screenGroup.add(standbyPanel);

  // Main Sacred Timeline bright yellow-orange core beam (slightly thicker spine)
  const mainStrip = buildCurveStripGeometry(base.length);
  writeCurveStripGeometry(base, mainStrip.posAttr, mainStrip.normAttr, 0.01);
  const beamMat = createCoreMaterial([1.0, 0.97, 0.78], [0.92, 0.54, 0.14], [0.76, 0.28, 0.06], 0.082);
  const beam = new THREE.Mesh(mainStrip.geometry, beamMat);
  screenGroup.add(beam);

  // 4 ultra-thin orange helical spiral tendrils hugging closely around the main line
  const MAIN_SPIRAL_CONFIGS = [
    { radius: 0.025, halfWidth: 0.0048, freq: 64.0, phaseOffset: 0.0 },
    { radius: 0.020, halfWidth: 0.0042, freq: 78.0, phaseOffset: Math.PI * 0.55 },
    { radius: 0.030, halfWidth: 0.0046, freq: 54.0, phaseOffset: Math.PI * 1.1 },
    { radius: 0.017, halfWidth: 0.0038, freq: 92.0, phaseOffset: Math.PI * 1.6 },
  ];
  const mainSpirals = MAIN_SPIRAL_CONFIGS.map((cfg) => {
    const mat = createSpiralMaterial([1.0, 0.76, 0.34], [0.96, 0.40, 0.07], cfg);
    const mesh = new THREE.Mesh(mainStrip.geometry, mat);
    mesh.position.z = 0.003;
    screenGroup.add(mesh);
    return { mesh, mat };
  });

  // Per-milestone Infinity-Stone colored Nexus branches (spine + 3 tight thin spiral tendrils each)
  const BRANCH_STEPS = 29;
  const BRANCH_SPIRAL_CONFIGS = [
    { radius: 0.017, halfWidth: 0.0038, freq: 20.0, phaseOffset: 0.0 },
    { radius: 0.013, halfWidth: 0.0034, freq: 26.0, phaseOffset: (Math.PI * 2) / 3 },
    { radius: 0.015, halfWidth: 0.0036, freq: 23.0, phaseOffset: (Math.PI * 4) / 3 },
  ];

  const auraCanvas = document.createElement("canvas");
  auraCanvas.width = auraCanvas.height = 128;
  const auraInk = auraCanvas.getContext("2d")!;
  const auraGrad = auraInk.createRadialGradient(64, 64, 0, 64, 64, 64);
  auraGrad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
  auraGrad.addColorStop(0.28, "rgba(255, 255, 255, 0.72)");
  auraGrad.addColorStop(0.62, "rgba(255, 255, 255, 0.20)");
  auraGrad.addColorStop(1.0, "rgba(255, 255, 255, 0)");
  auraInk.fillStyle = auraGrad;
  auraInk.fillRect(0, 0, 128, 128);
  const auraTexture = new THREE.CanvasTexture(auraCanvas);

  const auraGeo = new THREE.PlaneGeometry(0.26, 0.26);
  const stoneGeo = new THREE.PlaneGeometry(0.118, 0.118);
  const stoneTextures: Array<THREE.CanvasTexture | null> = Array(6).fill(null);

  const unitSpan = 1 / Math.max(1, count - 1);
  const cubicP1 = new THREE.Vector3();
  const cubicP2 = new THREE.Vector3();
  const cubicP3 = new THREE.Vector3();

  const segments = Array.from({ length: count }, (_, i) => {
    const theme = INFINITY_STONE_THEMES[i % INFINITY_STONE_THEMES.length];
    const u = count <= 1 ? 0.5 : i * unitSpan;
    const node = pathPoint(u);
    const side = i % 2 === 0 ? 1 : -1;
    const defaultTip = new THREE.Vector3(
      node.x + spacing * 0.34,
      side * 0.33,
      0.012
    );

    const branchPts = Array.from({ length: BRANCH_STEPS }, () => new THREE.Vector3());
    const branchStrip = buildCurveStripGeometry(BRANCH_STEPS);

    const branchGroup = new THREE.Group();
    const coreMat = createCoreMaterial(theme.core, theme.glow, theme.halo, 0.042);
    const coreMesh = new THREE.Mesh(branchStrip.geometry, coreMat);
    coreMesh.frustumCulled = false;
    branchGroup.add(coreMesh);

    const spirals = BRANCH_SPIRAL_CONFIGS.map((cfg) => {
      const mat = createSpiralMaterial(theme.tendrilCore, theme.tendrilGlow, cfg);
      const mesh = new THREE.Mesh(branchStrip.geometry, mat);
      mesh.position.z = 0.002;
      mesh.frustumCulled = false;
      branchGroup.add(mesh);
      return mat;
    });
    screenGroup.add(branchGroup);

    // Two-layer glowing Infinity Stone milestone marker replacing the diamond icon
    const markerGroup = new THREE.Group();
    markerGroup.position.copy(node);
    markerGroup.position.z = 0.026;

    const auraMat = new THREE.MeshBasicMaterial({
      map: auraTexture,
      color: theme.markerHex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    markerGroup.add(auraMesh);

    const stoneMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    });
    const stoneMesh = new THREE.Mesh(stoneGeo, stoneMat);
    stoneMesh.position.z = 0.005;
    markerGroup.add(stoneMesh);

    const glintMat = new THREE.MeshBasicMaterial({
      color: theme.markerHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const glintMesh = new THREE.Mesh(stoneGeo, glintMat);
    glintMesh.position.z = 0.007;
    markerGroup.add(glintMesh);

    screenGroup.add(markerGroup);

    const updateCurveToTarget = (endWorldX: number, endWorldY: number) => {
      cubicP3.set(endWorldX, endWorldY, 0.012);
      // Exit tangentially along the horizontal Sacred Timeline before curving to the card edge
      const dx = endWorldX - node.x;
      cubicP1.set(node.x + dx * 0.34, node.y, 0.012);
      cubicP2.set(node.x + dx * 0.68, endWorldY, 0.012);

      for (let s = 0; s < BRANCH_STEPS; s++) {
        const t = s / (BRANCH_STEPS - 1);
        const it = 1 - t;
        const b0 = it * it * it;
        const b1 = 3 * it * it * t;
        const b2 = 3 * it * t * t;
        const b3 = t * t * t;
        branchPts[s].set(
          b0 * node.x + b1 * cubicP1.x + b2 * cubicP2.x + b3 * cubicP3.x,
          b0 * node.y + b1 * cubicP1.y + b2 * cubicP2.y + b3 * cubicP3.y,
          0.012
        );
      }
      writeCurveStripGeometry(branchPts, branchStrip.posAttr, branchStrip.normAttr);
    };

    updateCurveToTarget(defaultTip.x, defaultTip.y);

    return {
      theme,
      node,
      defaultTip,
      lastTipX: defaultTip.x,
      lastTipY: defaultTip.y,
      branchGroup,
      coreMat,
      spirals,
      markerGroup,
      auraMesh,
      auraMat,
      stoneMat,
      glintMat,
      hasTexture: false,
      updateCurveToTarget,
    };
  });

  // Load and slice the 6 crystal sprites from /infinity stones.jpg cleanly on black background
  const stoneImg = new window.Image();
  stoneImg.onload = () => {
    if (signal.aborted || !stoneImg.naturalWidth || !stoneImg.naturalHeight) return;
    const w = stoneImg.naturalWidth;
    const h = stoneImg.naturalHeight;
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = w;
    srcCanvas.height = h;
    const srcCtx = srcCanvas.getContext("2d");
    if (!srcCtx) return;
    srcCtx.drawImage(stoneImg, 0, 0);
    const { data } = srcCtx.getImageData(0, 0, w, h);

    const yScanStart = Math.floor(h * 0.32);
    const yScanEnd = Math.ceil(h * 0.68);
    const colActive = new Uint8Array(w);
    for (let x = 0; x < w; x++) {
      for (let y = yScanStart; y < yScanEnd; y++) {
        const idx = (y * w + x) * 4;
        if (Math.max(data[idx], data[idx + 1], data[idx + 2]) > 22) {
          colActive[x] = 1;
          break;
        }
      }
    }

    const runs: Array<[number, number]> = [];
    let runStart = -1;
    for (let x = 0; x < w; x++) {
      if (colActive[x] && runStart < 0) runStart = x;
      else if (!colActive[x] && runStart >= 0) {
        if (x - runStart >= w * 0.04) runs.push([runStart, x - 1]);
        runStart = -1;
      }
    }
    if (runStart >= 0 && w - runStart >= w * 0.04) runs.push([runStart, w - 1]);

    const boxes: Array<{ x0: number; y0: number; bw: number; bh: number }> = [];
    if (runs.length === 6) {
      for (const [rx0, rx1] of runs) {
        let ry0 = yScanEnd;
        let ry1 = yScanStart;
        for (let y = yScanStart; y < yScanEnd; y++) {
          for (let x = rx0; x <= rx1; x++) {
            const idx = (y * w + x) * 4;
            if (Math.max(data[idx], data[idx + 1], data[idx + 2]) > 22) {
              if (y < ry0) ry0 = y;
              if (y > ry1) ry1 = y;
            }
          }
        }
        boxes.push({
          x0: Math.max(0, rx0 - 2),
          y0: Math.max(0, ry0 - 2),
          bw: Math.min(w, rx1 + 2) - Math.max(0, rx0 - 2) + 1,
          bh: Math.min(h, ry1 + 2) - Math.max(0, ry0 - 2) + 1,
        });
      }
    } else {
      const spanW = w * 0.9;
      const startLeft = w * 0.05;
      const sliceW = spanW / 6;
      const sy0 = Math.floor(h * 0.44);
      const sy1 = Math.ceil(h * 0.58);
      for (let k = 0; k < 6; k++) {
        boxes.push({
          x0: Math.round(startLeft + k * sliceW),
          y0: sy0,
          bw: Math.round(sliceW),
          bh: sy1 - sy0,
        });
      }
    }

    const outSize = 160;
    const targetSpan = outSize - 16;
    boxes.forEach((box, slot) => {
      const tile = document.createElement("canvas");
      tile.width = outSize;
      tile.height = outSize;
      const tCtx = tile.getContext("2d");
      if (!tCtx) return;

      const scale = Math.min(targetSpan / Math.max(1, box.bw), targetSpan / Math.max(1, box.bh));
      const dw = box.bw * scale;
      const dh = box.bh * scale;
      const dx = (outSize - dw) / 2;
      const dy = (outSize - dh) / 2;
      tCtx.drawImage(stoneImg, box.x0, box.y0, box.bw, box.bh, dx, dy, dw, dh);

      const imgData = tCtx.getImageData(0, 0, outSize, outSize);
      const px = imgData.data;
      for (let p = 0; p < px.length; p += 4) {
        const lum = Math.max(px[p], px[p + 1], px[p + 2]);
        const alpha = Math.min(1, Math.max(0, (lum - 10) / 34));
        px[p + 3] = Math.round(alpha * 255);
      }
      tCtx.putImageData(imgData, 0, 0);

      const tex = new THREE.CanvasTexture(tile);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      stoneTextures[slot] = tex;
    });

    segments.forEach((seg) => {
      const tex = stoneTextures[seg.theme.spriteSlot];
      if (!tex) return;
      seg.stoneMat.map = tex;
      seg.stoneMat.needsUpdate = true;
      seg.glintMat.map = tex;
      seg.glintMat.needsUpdate = true;
      seg.hasTexture = true;
    });
  };
  stoneImg.src = "/infinity stones.jpg";

  // Drifting golden ember sparks along the main timeline
  const sparkCanvas = document.createElement("canvas");
  sparkCanvas.width = sparkCanvas.height = 32;
  const sparkInk = sparkCanvas.getContext("2d")!;
  const sparkLight = sparkInk.createRadialGradient(16, 16, 0, 16, 16, 16);
  sparkLight.addColorStop(0, "#fff9e8");
  sparkLight.addColorStop(0.18, "#ffe1a8");
  sparkLight.addColorStop(0.45, "#ffae5960");
  sparkLight.addColorStop(1, "#ff8a3000");
  sparkInk.fillStyle = sparkLight;
  sparkInk.fillRect(0, 0, 32, 32);

  const sparkTexture = new THREE.CanvasTexture(sparkCanvas);
  const sparks = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(36 * 3), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  sparks.setAttribute("position", positions);
  const particles = new THREE.Points(
    sparks,
    new THREE.PointsMaterial({
      map: sparkTexture,
      color: 0xffd39c,
      size: 0.036,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
  );
  particles.frustumCulled = false;
  screenGroup.add(particles);

  if (signal.aborted) {
    disposeScene(scene);
    renderer.dispose();
    throw new Error("Timeline aborted");
  }

  let width = 1;
  let height = 1;
  let visibleWidth = 3.2;
  let visibleHeight = 2.0;
  let camZ = 3.27;
  const halfTan = Math.tan(THREE.MathUtils.degToRad(fovDeg / 2));

  const smooth = (low: number, high: number, value: number) =>
    THREE.MathUtils.smoothstep(value, low, high);

  return {
    resize(nextWidth: number, nextHeight: number) {
      width = nextWidth;
      height = nextHeight;
      camera.aspect = width / height;
      const minVisibleW = width < 640 ? 1.65 : 2.85;
      visibleHeight = Math.max(2.05, minVisibleW / camera.aspect);
      visibleWidth = visibleHeight * camera.aspect;
      camZ = visibleHeight / 2 / halfTan;
      camera.updateProjectionMatrix();

      const standbyScale = Math.min(1, (visibleWidth * 0.82) / 2.2);
      standbyPanel.scale.setScalar(standbyScale);

      backdropMat.uniforms.uVisibleW.value = visibleWidth;
      backdropMat.uniforms.uVisibleH.value = visibleHeight;
      renderer.setSize(width, height, false);
    },

    render(
      progress: number,
      sequence: number,
      active: number,
      time: number,
      project: (
        i: number,
        x: number,
        y: number,
        branchX: number,
        branchY: number
      ) => BranchProjectResult | void
    ) {
      const narrow = width < 640;
      const edgePad = narrow
        ? Math.min(spacing * 0.4, visibleWidth * 0.22)
        : Math.min(spacing * 0.95, visibleWidth * 0.28);
      const minCamX = startX + edgePad;
      const maxCamX = endX - edgePad;

      const sweep = Math.min(Math.max(0, count - 1), Math.max(0, sequence - 0.45));
      const targetX = startX + sweep * spacing;
      const camX = THREE.MathUtils.clamp(targetX, minCamX, maxCamX);

      standbyPanel.position.x = minCamX;
      standbyLine.position.x = minCamX - startCamX;

      camera.position.set(camX, 0, camZ);
      camera.lookAt(camX, 0, 0);
      camera.updateMatrixWorld();

      backdropMat.uniforms.uClock.value = time;
      backdropMat.uniforms.uCamX.value = camX;

      const standbyFade = 1 - smooth(0.015, 0.08, progress);
      standbyPanel.visible = standbyFade > 0.01;
      standbyMaterial.opacity =
        standbyFade * (0.96 + Math.sin(time * 8.3) * 0.02 + Math.sin(time * 19) * 0.012);

      standbyLine.visible = active < 0 && standbyFade > 0.01;
      (standbyLine.material as THREE.LineBasicMaterial).opacity =
        (0.62 + Math.sin(time * 8.3) * 0.07) * standbyFade;

      // Scroll-driven helical twist around both main line and Infinity Stone branches
      const scrollSpin = progress * Math.PI * 18;
      const signal = Math.min(1, sequence / Math.max(1, count - 1));
      const mainVisible = active >= 0 && signal > 0;
      beam.visible = mainVisible;
      beamMat.uniforms.uReveal.value = signal;
      beamMat.uniforms.uClock.value = time;

      for (let s = 0; s < mainSpirals.length; s++) {
        const sp = mainSpirals[s];
        sp.mesh.visible = mainVisible;
        sp.mat.uniforms.uReveal.value = signal;
        sp.mat.uniforms.uClock.value = time;
        sp.mat.uniforms.uScrollPhase.value = scrollSpin;
      }

      const projectWorld = (position: THREE.Vector3) =>
        projection.copy(position).project(camera);

      segments.forEach((seg, i) => {
        const revealed = i <= active;
        seg.branchGroup.visible = revealed;
        seg.markerGroup.visible = revealed;
        if (!revealed) {
          project(i, -1, -1, -1, -1);
          return;
        }

        projectWorld(seg.node);
        const nodeScreenX = ((projection.x + 1) * width) / 2;
        const nodeScreenY = ((1 - projection.y) * height) / 2;
        projectWorld(seg.defaultTip);
        const defScreenX = ((projection.x + 1) * width) / 2;
        const defScreenY = ((1 - projection.y) * height) / 2;

        const res = project(i, nodeScreenX, nodeScreenY, defScreenX, defScreenY);

        if (res && res.show) {
          // Map exact pixel anchor of the milestone card back to world space so the glowing branch docks cleanly
          const worldTipX = camX + (res.tipX / width - 0.5) * visibleWidth;
          const worldTipY = (0.5 - res.edge / height) * visibleHeight;
          if (
            Math.abs(worldTipX - seg.lastTipX) > 1e-4 ||
            Math.abs(worldTipY - seg.lastTipY) > 1e-4
          ) {
            seg.lastTipX = worldTipX;
            seg.lastTipY = worldTipY;
            seg.updateCurveToTarget(worldTipX, worldTipY);
          }
        }

        const amount = smooth(i, i + 0.52, sequence);
        const branchAlpha = i === active ? 1.0 : 0.52;

        seg.coreMat.uniforms.uReveal.value = amount;
        seg.coreMat.uniforms.uClock.value = time;
        seg.coreMat.uniforms.uAlpha.value = branchAlpha;

        for (let k = 0; k < seg.spirals.length; k++) {
          const bMat = seg.spirals[k];
          bMat.uniforms.uReveal.value = amount;
          bMat.uniforms.uClock.value = time;
          bMat.uniforms.uScrollPhase.value = scrollSpin * 0.8 + i * 1.1;
          bMat.uniforms.uAlpha.value = branchAlpha;
        }

        const isCurrent = i === active;
        const pulse = 0.5 + 0.5 * Math.sin(time * 3.6 + i * 0.9);
        seg.markerGroup.scale.setScalar(isCurrent ? 1.24 + pulse * 0.14 : 0.88);
        seg.auraMesh.scale.setScalar(isCurrent ? 1.18 + pulse * 0.25 : 0.85);
        seg.auraMat.opacity = isCurrent ? 0.72 + pulse * 0.24 : 0.44;
        if (seg.hasTexture) {
          seg.stoneMat.opacity = isCurrent ? 1.0 : 0.86;
          seg.glintMat.opacity = isCurrent ? 0.34 + pulse * 0.26 : 0.16;
        }
      });

      particles.visible = mainVisible && signal > 0.01;
      if (particles.visible) {
        for (let i = 0; i < positions.count; i++) {
          const spark =
            base[
              Math.floor(
                ((time * 0.12 + i / positions.count) % 1) * signal * (base.length - 1)
              )
            ];
          positions.setXYZ(
            i,
            spark.x,
            spark.y + Math.sin(time * 1.6 + i * 2.4) * 0.012,
            0.025
          );
        }
        positions.needsUpdate = true;
      }

      renderer.render(scene, camera);
    },

    dispose() {
      stoneImg.onload = null;
      stoneTextures.forEach((tex) => tex?.dispose());
      auraTexture.dispose();
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
