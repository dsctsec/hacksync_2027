"use client";

import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { TVAScreenRenderer } from "./TVAScreenCanvas";

interface VintageTVMonitorProps {
  progress: number; // Overall scroll progress (0.0 to 1.0)
  className?: string;
}

export default function VintageTVMonitor({
  progress,
  className = "",
}: VintageTVMonitorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // References for Three.js state
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    tvGroup: THREE.Group | null;
    screenMesh: THREE.Mesh | null;
    glassMesh: THREE.Mesh | null;
    screenTexture: THREE.CanvasTexture | null;
    screenRenderer: TVAScreenRenderer | null;
    animationFrameId: number | null;
    lastRenderedProgress: number;
    lastUpdateTime: number;
    startTime: number;
  }>({
    renderer: null,
    scene: null,
    camera: null,
    tvGroup: null,
    screenMesh: null,
    glassMesh: null,
    screenTexture: null,
    screenRenderer: null,
    animationFrameId: null,
    lastRenderedProgress: -1,
    lastUpdateTime: 0,
    startTime: 0,
  });

  // Current progress ref to avoid stale closures in render loop
  const progressRef = useRef(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const state = stateRef.current;
    state.startTime = typeof performance !== "undefined" ? performance.now() : 0;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    // 1. Initialize Screen Canvas Renderer
    const screenRenderer = new TVAScreenRenderer();
    screenRenderer.render(0.0, 0);

    const screenTexture = new THREE.CanvasTexture(screenRenderer.canvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.minFilter = THREE.LinearFilter;
    screenTexture.magFilter = THREE.LinearFilter;
    screenTexture.generateMipmaps = false;

    // 2. Initialize Three.js Scene & Renderer
    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "default",
      });
    } catch {
      screenTexture.dispose();
      queueMicrotask(() => setLoadError("WebGL unavailable — 3D monitor disabled."));
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (state.animationFrameId !== null) {
        cancelAnimationFrame(state.animationFrameId);
        state.animationFrameId = null;
      }
      setLoadError("WebGL context lost — 3D monitor paused.");
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // 3. Lighting setup tailored for retro aged brass, dark wood casing & CRT phosphor glow
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffeedd, 0x101510, 1.0);
    scene.add(hemiLight);

    // Front key light directly illuminating the vintage TV dials, knobs & frame
    const frontLight = new THREE.DirectionalLight(0xffffff, 1.7);
    frontLight.position.set(0, 2, 7);
    scene.add(frontLight);

    // Subtle TVA muted sage / bronze fill from bottom-left
    const tvaFillLight = new THREE.DirectionalLight(0x789b63, 0.85);
    tvaFillLight.position.set(-5, -2, 3);
    scene.add(tvaFillLight);

    // Warm champagne key light on TV casing & top dials
    const keyLight = new THREE.DirectionalLight(0xd4be8a, 1.3);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    // Subtle aged brass rim backlight
    const rimLight = new THREE.DirectionalLight(0xb99a60, 0.75);
    rimLight.position.set(0, -4, -3);
    scene.add(rimLight);

    // 4. Create Pivot Group for Model Transformations
    const tvGroup = new THREE.Group();
    scene.add(tvGroup);

    // Initial scale and position (small state entering from Domains)
    tvGroup.scale.setScalar(0.28);
    tvGroup.position.set(0, -0.6, -4.5);
    tvGroup.rotation.set(0.12, -0.22, 0.05);

    stateRef.current.renderer = renderer;
    stateRef.current.scene = scene;
    stateRef.current.camera = camera;
    stateRef.current.tvGroup = tvGroup;
    stateRef.current.screenTexture = screenTexture;
    stateRef.current.screenRenderer = screenRenderer;

    // 5. Deferred Loading for the 21MB vintage_tv.glb Model
    // Prevents network/CPU contention during critical initial page load & intro video playback
    let hasRequestedModel = false;

    const loadModel = () => {
      if (hasRequestedModel) return;
      hasRequestedModel = true;

      const loader = new GLTFLoader();
      const modelUrl = "/3d_models/vintage_tv.glb";

      loader.load(
        modelUrl,
        (gltf) => {
          const model = gltf.scene;

          // Model Center offset: centers both the CRT screen and lower control dials/frame
          model.position.set(-0.584, -1.05, 0.305);

          let screenMesh: THREE.Mesh | null = null;
          let glassMesh: THREE.Mesh | null = null;

          model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;

              const mat = mesh.material;
              const matName = Array.isArray(mat)
                ? mat.map((m) => m.name).join(", ")
                : mat.name;

              // Mesh 2 (Object_6) is the emissive CRT screen mesh
              if (mesh.name === "Object_6" || matName.includes("Material.053")) {
                screenMesh = mesh;
              } else if (mesh.name === "Object_4" || matName.includes("Material.051")) {
                glassMesh = mesh;
              } else {
                // Enhance TV body material visibility under front lighting
                if (mat && !Array.isArray(mat) && "roughness" in mat) {
                  const stdMat = mat as THREE.MeshStandardMaterial;
                  if (stdMat.roughness > 0.75) stdMat.roughness = 0.6;
                }
              }
            }
          });

          // 6. Remap screen UVs so the 2048x1080 canvas texture fits the curved CRT geometry
          if (screenMesh) {
            const geo = (screenMesh as THREE.Mesh).geometry;
            const posAttr = geo.attributes.position;
            const count = posAttr.count;

            // Compute exact Y and Z bounds of the screen geometry
            let minY = Infinity,
              maxY = -Infinity;
            let minZ = Infinity,
              maxZ = -Infinity;

            for (let i = 0; i < count; i++) {
              const y = posAttr.getY(i);
              const z = posAttr.getZ(i);
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              if (z < minZ) minZ = z;
              if (z > maxZ) maxZ = z;
            }

            // Remap UVs: maxZ is left (u=0), minZ is right (u=1), minY is bottom (v=0), maxY is top (v=1)
            const newUVs = new Float32Array(count * 2);
            for (let i = 0; i < count; i++) {
              const y = posAttr.getY(i);
              const z = posAttr.getZ(i);
              const u = (maxZ - z) / (maxZ - minZ);
              const v = (y - minY) / (maxY - minY);
              newUVs[i * 2] = u;
              newUVs[i * 2 + 1] = v;
            }

            geo.setAttribute("uv", new THREE.BufferAttribute(newUVs, 2));
            geo.attributes.uv.needsUpdate = true;

            // Custom emissive screen material with subtle screen illumination
            const screenMat = new THREE.MeshStandardMaterial({
              map: screenTexture,
              emissiveMap: screenTexture,
              emissive: new THREE.Color(0xffffff),
              emissiveIntensity: 1.25,
              roughness: 0.15,
              metalness: 0.05,
            });

            (screenMesh as THREE.Mesh).material = screenMat;
            stateRef.current.screenMesh = screenMesh;
          }

          // Configure outer glass lens mesh for subtle reflection without occlusion
          if (glassMesh) {
            (glassMesh as THREE.Mesh).material = new THREE.MeshPhysicalMaterial({
              color: 0xffffff,
              transparent: true,
              opacity: 0.16,
              roughness: 0.1,
              metalness: 0.1,
              transmission: 0.88,
              ior: 1.45,
              clearcoat: 0.8,
              clearcoatRoughness: 0.12,
              depthWrite: false, // Prevents z-fighting with the screen directly behind it
            });
            stateRef.current.glassMesh = glassMesh;
          }

          tvGroup.add(model);
          setModelLoaded(true);
        },
        undefined,
        (error) => {
          console.error("Error loading vintage_tv.glb:", error);
          setLoadError("Unable to load 3D monitor asset.");
        }
      );
    };

    // Intersection observer: triggers prefetch when approaching timeline & pauses RAF when offscreen
    let isInView = false;
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
        if (isInView) {
          loadModel();
        }
      },
      { rootMargin: "600px" }
    );
    viewObserver.observe(container);

    // Idle preloader: if user doesn't scroll right away, prefetch model after intro finishes
    const idlePrefetchTimer = setTimeout(() => {
      loadModel();
    }, 4500);

    // 7. Continuous Render Loop with Time-based Shimmer & Scroll Choreography
    const renderLoop = () => {
      const state = stateRef.current;
      if (!state.renderer || !state.scene || !state.camera || !state.tvGroup) {
        state.animationFrameId = requestAnimationFrame(renderLoop);
        return;
      }

      // Performance Optimization: Pause WebGL render passes when section is offscreen or tab is backgrounded
      if (!isInView || (typeof document !== "undefined" && document.hidden)) {
        state.animationFrameId = requestAnimationFrame(renderLoop);
        return;
      }

      const p = progressRef.current;
      const elapsedTime = (performance.now() - state.startTime) * 0.001;

      // =========================================================================
      // SCROLL CHOREOGRAPHY FOR THE 3D TV
      // =========================================================================
      // Phase 1 (0.00 -> 0.16): TV starts small and zooms up to fill almost full width & height
      // Phase 2 (0.16 -> 0.78): TV stays pinned and fully enlarged; Sacred Timeline animates inside!
      // Phase 3 (0.78 -> 0.94): TV gets smaller, retreats into dark void, and completely disappears!
      // Phase 4 (0.94 -> 1.00): Serene cosmic void buffer before smoothly unpinning into SponsorsSection

      let currentScale = 1.0;
      let currentPosY = 0;
      let currentPosZ = 0;
      let currentRotX = 0.01;
      let currentRotY = -0.04;
      let currentRotZ = 0;
      let currentOpacity = 1.0;

      // Internal timeline progress (0.0 to 1.0) inside the TV display
      let timelineProgress = 0.0;

      if (p < 0.16) {
        // Entrance & Enlarging: TV starts small in the distance and enlarges into full stage focus
        const t = p / 0.16; // 0.0 to 1.0
        const ease = t * t * (3 - 2 * t); // smoothstep
        currentScale = 0.28 + (1.0 - 0.28) * ease;
        currentPosY = -0.6 * (1 - ease);
        currentPosZ = -4.5 * (1 - ease);
        currentRotX = 0.12 * (1 - ease) + 0.01 * ease;
        currentRotY = -0.22 * (1 - ease) - 0.04 * ease;
        currentRotZ = 0.05 * (1 - ease);
        currentOpacity = 0.5 + 0.5 * ease;
        timelineProgress = 0.0;
      } else if (p <= 0.78) {
        // Main Viewing Stage (Fully Enlarged & Pinned)
        const t = (p - 0.16) / (0.78 - 0.16); // 0.0 to 1.0
        currentScale = 1.0;
        currentPosY = 0;
        currentPosZ = 0;
        // Subtle ambient physical breathing angle
        currentRotX = 0.01 + Math.sin(elapsedTime * 0.8) * 0.008;
        currentRotY = -0.04 + Math.cos(elapsedTime * 0.7) * 0.008;
        currentRotZ = 0;
        currentOpacity = 1.0;
        timelineProgress = t; // Drives main line & all 11 branches!
      } else if (p <= 0.94) {
        // Exit Sequence: TV gets smaller, retreats into distance, and disappears before next section
        const t = (p - 0.78) / (0.94 - 0.78); // 0.0 to 1.0
        const ease = t * t; // Accelerating shrink & retreat
        currentScale = Math.max(0, 1.0 * (1.0 - ease)); // Shrinks towards zero
        currentPosY = -0.4 * ease;
        currentPosZ = -8.0 * ease; // Retreats deep into distance
        currentRotX = 0.01 + 0.15 * ease;
        currentRotY = -0.04 + 0.28 * ease;
        currentRotZ = -0.06 * ease;
        // Reaches complete 0 opacity by t ≈ 0.82 (p ≈ 0.91)
        currentOpacity = Math.max(0, 1.0 - t * 1.25);
        timelineProgress = 1.0;
      } else {
        // Complete disappearance before next section comes
        currentScale = 0.0;
        currentOpacity = 0.0;
        currentPosZ = -10.0;
        timelineProgress = 1.0;
      }

      // Group visibility toggle to prevent ghost rendering when fully disappeared
      state.tvGroup.visible = currentOpacity > 0.001;

      // Apply transformations to the 3D TV pivot group
      state.tvGroup.scale.setScalar(currentScale);
      state.tvGroup.position.set(0, currentPosY, currentPosZ);
      state.tvGroup.rotation.set(currentRotX, currentRotY, currentRotZ);

      // Update mesh opacity and transparency correctly for forward, hold, and reverse scrubbing
      state.tvGroup.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh === state.glassMesh) {
            if (mesh.material && !Array.isArray(mesh.material)) {
              mesh.material.opacity = 0.16 * currentOpacity;
            }
            return;
          }
          const mat = mesh.material;
          if (Array.isArray(mat)) {
            mat.forEach((m) => {
              m.transparent = currentOpacity < 0.99;
              m.opacity = currentOpacity;
            });
          } else if (mat) {
            mat.transparent = currentOpacity < 0.99;
            mat.opacity = currentOpacity;
          }
        }
      });

      // 8. Update CRT Canvas Graphics only when needed or throttled for pulses
      if (state.screenRenderer && state.screenTexture) {
        const progressDelta = Math.abs(timelineProgress - state.lastRenderedProgress);
        const timeSinceLastUpdate = elapsedTime - state.lastUpdateTime;
        const isPulseActive = timelineProgress > 0.01 && timelineProgress < 0.99;

        // Immediate update on scrub; throttled to ~8fps for branch glow pulses during active phase
        if (progressDelta > 0.0008 || (isPulseActive && timeSinceLastUpdate > 0.12) || state.lastRenderedProgress < 0) {
          state.screenRenderer.render(timelineProgress, elapsedTime);
          state.screenTexture.needsUpdate = true;
          state.lastRenderedProgress = timelineProgress;
          state.lastUpdateTime = elapsedTime;
        }
      }

      // Render Three.js frame
      state.renderer.render(state.scene, state.camera);
      state.animationFrameId = requestAnimationFrame(renderLoop);
    };

    stateRef.current.animationFrameId = requestAnimationFrame(renderLoop);

    // 9. Resize Handling
    const handleResize = () => {
      const state = stateRef.current;
      if (!container || !state.renderer || !state.camera) return;

      const newWidth = container.clientWidth || window.innerWidth;
      const newHeight = container.clientHeight || window.innerHeight;

      state.camera.aspect = newWidth / newHeight;

      // Model dimensions in world space:
      // Width (X) ~ 6.8, Height (Y) ~ 5.45
      // Position camera so the TV occupies almost the full width and height of the timeline section
      const vFovRad = THREE.MathUtils.degToRad(state.camera.fov / 2);
      const tvWidth = 6.8;
      const tvHeight = 5.45;

      // Fill ~94% of the limiting dimension for maximum cinematic presence
      const fitRatio = 0.94;
      const zForHeight = (tvHeight / fitRatio) / (2 * Math.tan(vFovRad));
      const zForWidth = (tvWidth / fitRatio) / (2 * Math.tan(vFovRad) * state.camera.aspect);

      state.camera.position.z = Math.max(zForHeight, zForWidth);

      state.camera.updateProjectionMatrix();
      state.renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // 10. Cleanup on Unmount
    return () => {
      clearTimeout(idlePrefetchTimer);
      viewObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      window.removeEventListener("resize", handleResize);

      if (state.animationFrameId) {
        cancelAnimationFrame(state.animationFrameId);
      }

      if (state.screenTexture) {
        state.screenTexture.dispose();
      }

      if (state.tvGroup) {
        state.tvGroup.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.geometry.dispose();
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => m.dispose());
            } else if (mesh.material) {
              mesh.material.dispose();
            }
          }
        });
      }

      if (state.renderer) {
        state.renderer.dispose();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center overflow-hidden pointer-events-none select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ touchAction: "none" }}
      />

      {/* Loading state indicator before 3D model loads */}
      {!modelLoaded && !loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#080A09]/70 backdrop-blur-sm pointer-events-none z-10">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#A8C58B] border-t-transparent animate-spin shadow-[0_0_15px_rgba(168,197,139,0.3)]" />
            <span className="text-xs font-mono tracking-widest text-[#A8C58B] uppercase">
              INITIALIZING TVA TEMPORAL MONITOR...
            </span>
          </div>
        </div>
      )}

      {/* Graceful fallback if WebGL error occurs */}
      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 pointer-events-none z-10">
          <div className="p-4 rounded-xl border border-red-500/30 bg-[#080A09] text-center text-xs font-mono text-[#C5C7BD]">
            {loadError}
          </div>
        </div>
      )}
    </div>
  );
}
