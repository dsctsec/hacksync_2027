"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

// --- GLSL Simplex Noise & Shaders (from Avengers Doomsday) ---

const NOISE_GLSL = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
     i.z + vec4(0.0, i1.z, i2.z, 1.0))
   + i.y + vec4(0.0, i1.y, i2.y, 1.0))
   + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float f = 0.0, a = 0.5;
  for (int i = 0; i < 2; i++) {
    f += a * snoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return f;
}
`;

const PARTICLE_VERTEX_SHADER = `
  attribute float aSeed;
  attribute float aScale;
  uniform float uTime, uEnergy, uReveal, uSize, uPixelRatio, uDrift, uRise, uSpreadY, uMouseStrength;
  uniform vec2 uMouse, uMouseRange;
  varying float vAlpha;
  varying float vMix;
  ${NOISE_GLSL}
  void main(){
    vec3 p = position;

    // rising loop for embers
    if(uRise > 0.001){
      float range = uSpreadY + 6.0;
      p.y = mod(position.y + uTime * uRise * (0.5 + aScale) + aSeed * 40.0, range) - range * 0.5;
    }

    // slow curl drift
    float t = uTime * 0.12 * uDrift;
    vec3 np = p * 0.05 + vec3(aSeed * 12.0, t, t * 0.7);
    vec3 disp = vec3(snoise(np), snoise(np + 19.1), snoise(np + 7.3));
    p += disp * (1.1 + uEnergy * 0.6);

    // pointer repulsion — the particles react and swirl away from the cursor
    vec2 m = uMouse * uMouseRange;
    vec2 d = p.xy - m;
    float dist = length(d);
    float infl = smoothstep(5.0, 0.0, dist);
    p.xy += normalize(d + 1e-4) * infl * uMouseStrength * (0.7 + 0.3 * sin(uTime * 2.0 + aSeed * 6.28));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float depth = -mv.z;
    float sizeAtten = clamp(9.0 / depth, 0.3, 7.0);
    gl_PointSize = uSize * aScale * uPixelRatio * sizeAtten * (0.75 + uEnergy * 0.4);

    float twinkle = 0.65 + 0.35 * sin(uTime * (1.2 + aSeed * 2.0) + aSeed * 30.0);
    float near = smoothstep(0.2, 1.8, depth);
    float far  = smoothstep(45.0, 10.0, depth);
    vAlpha = twinkle * uReveal * near * far * (0.9 + uEnergy * 0.45);
    vMix = aSeed;
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  precision highp float;
  uniform vec3 uColorA, uColorB;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vMix;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float mask = smoothstep(0.5, 0.05, d);
    float core = smoothstep(0.18, 0.0, d);
    vec3 col = mix(uColorA, uColorB, vMix) + core * 0.95;
    float a = mask * vAlpha * uOpacity;
    if(a < 0.004) discard;
    gl_FragColor = vec4(col, a);
  }
`;

const NEBULA_VERTEX_SHADER = `
  varying vec2 vUv;
  void main(){ 
    vUv = uv; 
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); 
  }
`;

const NEBULA_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uEnergy, uOpacity, uScale, uSpeed, uSeed, uAdditive;
  uniform vec3 uColor, uColor2;
  ${NOISE_GLSL}
  void main(){
    vec2 uv = vUv;
    float t = uTime * 0.06 * uSpeed;
    vec3 p = vec3(uv * uScale, uSeed + t);
    p.x += t * 0.6;
    float n = fbm(p) * 0.5 + 0.5;
    float wisp = pow(n, 1.5);

    vec2 c = uv - 0.5;
    float fall = smoothstep(0.6, 0.08, length(c));

    float bright = 0.14 + uEnergy * 0.42;
    vec3 col = mix(uColor, uColor2, n) * bright;

    float a = wisp * fall * uOpacity * (0.4 + uEnergy * 0.32);
    if(uAdditive > 0.5) a = max(a, 0.0);
    gl_FragColor = vec4(col, a);
  }
`;

interface NebulaLayerConfig {
  z: number;
  w: number;
  h: number;
  scale: number;
  speed: number;
  opacity: number;
  additive: boolean;
  color: string;
  color2: string;
  seed: number;
}

const NEBULA_LAYERS: NebulaLayerConfig[] = [
  { z: -6, w: 44, h: 26, scale: 2.2, speed: 0.55, opacity: 0.22, additive: true, color: "#101510", color2: "#19231C", seed: 0 },
  { z: -2.5, w: 34, h: 21, scale: 2.9, speed: 1.0, opacity: 0.14, additive: true, color: "#19231C", color2: "#344A36", seed: 4.5 },
];

function createParticleSystem(options: {
  count: number;
  mode: "dust" | "ember";
  colorA: string;
  colorB: string;
  size: number;
  opacity?: number;
  spread: [number, number, number];
  drift?: number;
  rise?: number;
  mouseStrength?: number;
}) {
  const {
    count,
    mode,
    colorA,
    colorB,
    size,
    opacity = 1,
    spread: [spreadX, spreadY, spreadZ],
    drift = 1,
    rise = 0,
    mouseStrength = 1.2,
  } = options;

  const positions = new Float32Array(count * 3);
  const aSeed = new Float32Array(count);
  const aScale = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[3 * i] = (Math.random() - 0.5) * spreadX;
    positions[3 * i + 1] = (Math.random() - 0.5) * spreadY;
    positions[3 * i + 2] =
      mode === "ember"
        ? Math.random() * spreadZ - 0.15 * spreadZ
        : (Math.random() - 0.5) * spreadZ - 2;

    aSeed[i] = Math.random();
    aScale[i] = 0.35 + 1.3 * Math.pow(Math.random(), 1.6);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 1));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(aScale, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseRange: { value: new THREE.Vector2(0.45 * spreadX, 0.45 * spreadY) },
      uEnergy: { value: 0.4 },
      uReveal: { value: 1.0 },
      uSize: { value: size },
      uPixelRatio: { value: 1.0 },
      uOpacity: { value: opacity },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uDrift: { value: drift },
      uRise: { value: rise },
      uSpreadY: { value: spreadY },
      uMouseStrength: { value: mouseStrength },
    },
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = mode === "ember" ? 5 : 1;

  return { points, material, geometry };
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fallbackCanvas = fallbackCanvasRef.current;
    if (!canvas || !fallbackCanvas) return;

    let fallbackCleanup: (() => void) | null = null;

    const activate2DFallback = () => {
      if (fallbackCleanup) return;
      canvas.style.display = "none";
      fallbackCanvas.style.display = "block";
      const ctx = fallbackCanvas.getContext("2d");
      if (!ctx) return;

      let width = (fallbackCanvas.width = window.innerWidth);
      let height = (fallbackCanvas.height = window.innerHeight);

      const palette = ["#A8C58B", "#C3D5A4", "#789B63", "#D4BE8A"];
      const particles = Array.from({ length: 95 }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.28,
        vy: idx % 5 === 0 ? -(0.35 + Math.random() * 0.45) : (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2,
        color: palette[idx % palette.length],
        alpha: 0.25 + Math.random() * 0.5,
      }));

      const onResize2D = () => {
        width = fallbackCanvas.width = window.innerWidth;
        height = fallbackCanvas.height = window.innerHeight;
      };
      window.addEventListener("resize", onResize2D);

      let isSleeping2D =
        Boolean((window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active) ||
        document.hidden;

      const onIntroComplete2D = () => {
        isSleeping2D = document.hidden;
      };
      const onIntroStart2D = () => {
        isSleeping2D = true;
      };
      const onVisibilityChange2D = () => {
        isSleeping2D =
          document.hidden ||
          Boolean((window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active);
      };

      window.addEventListener("hacksync-intro-complete", onIntroComplete2D);
      window.addEventListener("hacksync-play-intro", onIntroStart2D);
      document.addEventListener("visibilitychange", onVisibilityChange2D);

      let anim2D = 0;
      const render2D = (now: number) => {
        anim2D = requestAnimationFrame(render2D);
        if (isSleeping2D) return;

        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, width, height);

        const t = now * 0.0015;
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
          if (p.y < -8) p.y = height + 8;
          if (p.y > height + 8) p.y = -8;

          const twinkle = 0.6 + 0.4 * Math.sin(t + p.phase);
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };

      anim2D = requestAnimationFrame(render2D);

      fallbackCleanup = () => {
        cancelAnimationFrame(anim2D);
        window.removeEventListener("resize", onResize2D);
        window.removeEventListener("hacksync-intro-complete", onIntroComplete2D);
        window.removeEventListener("hacksync-play-intro", onIntroStart2D);
        document.removeEventListener("visibilitychange", onVisibilityChange2D);
      };
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: true,
        powerPreference: "default",
        depth: false,
        premultipliedAlpha: true,
        stencil: false,
      });
    } catch {
      activate2DFallback();
      return () => {
        fallbackCleanup?.();
      };
    }

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.background = null;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);
    camera.position.set(0, 0, 6);

    renderer.setClearColor(0x000000, 1);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));

    // Nebula Atmospheric Background Layers
    const nebulaGroup = new THREE.Group();
    const nebulaMaterials: THREE.ShaderMaterial[] = [];

    NEBULA_LAYERS.forEach((layer) => {
      const geo = new THREE.PlaneGeometry(layer.w, layer.h, 1, 1);
      const mat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: layer.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        uniforms: {
          uTime: { value: 0 },
          uEnergy: { value: 0.25 },
          uOpacity: { value: layer.opacity },
          uScale: { value: layer.scale },
          uSpeed: { value: layer.speed },
          uSeed: { value: layer.seed },
          uColor: { value: new THREE.Color(layer.color) },
          uColor2: { value: new THREE.Color(layer.color2) },
          uAdditive: { value: layer.additive ? 1.0 : 0.0 },
        },
        vertexShader: NEBULA_VERTEX_SHADER,
        fragmentShader: NEBULA_FRAGMENT_SHADER,
      });
      nebulaMaterials.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.z = layer.z;
      mesh.renderOrder = layer.additive ? 2 : 0;
      nebulaGroup.add(mesh);
    });
    scene.add(nebulaGroup);

    // Dust Particles (Refined sage & pale sage cosmic dust)
    const dust = createParticleSystem({
      count: 1400,
      mode: "dust",
      colorA: "#A8C58B",
      colorB: "#C3D5A4",
      size: 4.8,
      spread: [38, 22, 18],
      drift: 1,
      mouseStrength: 1.2,
    });
    scene.add(dust.points);

    // Ember Particles (Rising embers in muted emerald & champagne brass)
    const ember = createParticleSystem({
      count: 280,
      mode: "ember",
      colorA: "#789B63",
      colorB: "#D4BE8A",
      size: 6.2,
      spread: [26, 20, 9],
      rise: 1.5,
      drift: 0.6,
      mouseStrength: 0.5,
      opacity: 0.85,
    });
    scene.add(ember.points);

    // Mouse Tracking
    const mouse = {
      tx: 0,
      ty: 0,
      x: 0,
      y: 0,
    };
    const targetLookAt = new THREE.Vector3(0, 0, 0);

    const onPointerMove = (e: MouseEvent | PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight * 2 - 1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Resize Handler
    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
    };
    window.addEventListener("resize", onResize);

    // Sleep flag: Pause RAF loop during intro, hidden tab, or full-screen opaque sections
    let isSleeping =
      (typeof window !== "undefined" &&
        Boolean((window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active)) ||
      (typeof document !== "undefined" && document.hidden);
    const opaqueSources = new Set<string>();

    const handleIntroComplete = () => {
      isSleeping = typeof document !== "undefined" && document.hidden;
    };

    const handleIntroStart = () => {
      isSleeping = true;
    };

    const handleVisibilityChange = () => {
      isSleeping =
        document.hidden ||
        Boolean((window as unknown as { __hacksync_intro_active?: boolean }).__hacksync_intro_active);
    };

    const handleOcclusion = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string; opaque?: boolean }>).detail;
      if (!detail?.source) return;
      if (detail.opaque) opaqueSources.add(detail.source);
      else opaqueSources.delete(detail.source);
    };

    // Pause particle rendering when full-screen opaque sections (#home, #gallery) fill the viewport
    const opaqueObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (!id) continue;
          if (entry.intersectionRatio >= 0.94) opaqueSources.add(id);
          else opaqueSources.delete(id);
        }
      },
      { threshold: [0, 0.94] }
    );
    const heroEl = document.getElementById("home");
    const galleryEl = document.getElementById("gallery");
    if (heroEl) opaqueObserver.observe(heroEl);
    if (galleryEl) opaqueObserver.observe(galleryEl);

    window.addEventListener("hacksync-intro-complete", handleIntroComplete);
    window.addEventListener("hacksync-play-intro", handleIntroStart);
    window.addEventListener("hacksync-bg-occlusion", handleOcclusion);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Animation Loop with 30fps cap for low GPU overhead
    let animId = 0;
    let contextLost = false;
    const startTime = performance.now();
    let lastTime = startTime;
    let lastRenderAt = 0;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      cancelAnimationFrame(animId);
      activate2DFallback();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const render = (now: number) => {
      if (contextLost) return;
      animId = requestAnimationFrame(render);

      // Completely bypass rendering when asleep or covered by a full-viewport opaque section
      if (isSleeping || opaqueSources.size > 0) return;
      if (now - lastRenderAt < 32) return;
      lastRenderAt = now;

      const delta = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      const time = (now - startTime) * 0.001;

      // Smooth mouse damping
      const damp = 1 - Math.exp(-7 * delta);
      mouse.x += (mouse.tx - mouse.x) * damp;
      mouse.y += (mouse.ty - mouse.y) * damp;

      // Camera parallax tilt
      camera.position.x += (mouse.x * 0.7 - camera.position.x) * 0.06;
      camera.position.y += (mouse.y * 0.5 - camera.position.y) * 0.06;
      targetLookAt.set(-0.22 * mouse.x, -0.16 * mouse.y, 0);
      camera.lookAt(targetLookAt);

      const pixelRatio = renderer.getPixelRatio();

      // Update Dust Uniforms
      dust.material.uniforms.uTime.value = time;
      dust.material.uniforms.uMouse.value.set(mouse.x, mouse.y);
      dust.material.uniforms.uPixelRatio.value = pixelRatio;

      // Update Ember Uniforms
      ember.material.uniforms.uTime.value = time;
      ember.material.uniforms.uMouse.value.set(mouse.x, mouse.y);
      ember.material.uniforms.uPixelRatio.value = pixelRatio;

      // Update Nebula Uniforms
      for (const mat of nebulaMaterials) {
        mat.uniforms.uTime.value = time;
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(render);

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      opaqueObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hacksync-intro-complete", handleIntroComplete);
      window.removeEventListener("hacksync-play-intro", handleIntroStart);
      window.removeEventListener("hacksync-bg-occlusion", handleOcclusion);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      dust.geometry.dispose();
      dust.material.dispose();

      ember.geometry.dispose();
      ember.material.dispose();

      nebulaGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material?.dispose();
          }
        }
      });

      renderer.dispose();
      fallbackCleanup?.();
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
        style={{
          background: "#000000",
        }}
      />
      <canvas
        ref={fallbackCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
        style={{
          display: "none",
          background: "#000000",
        }}
      />

      {/* Subtle edge vignette aura */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          boxShadow:
            "inset 0 0 100px 30px rgba(0, 0, 0, 0.85), inset 0 0 50px 8px rgba(0, 255, 156, 0.06)",
        }}
      />
    </>
  );
}
