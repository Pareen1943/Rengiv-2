import * as React from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildRgRibbonLogo } from "../utils/rgRibbonLogo";
import {
  clampParallaxTarget,
  computeEntranceProgress,
  resolveSculptureViewportConfig,
} from "../utils/organicSculptureLogic";

interface OrganicCrimsonHero3DProps {
  className?: string;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement("canvas");
    const gl = probeCanvas.getContext("webgl2") || probeCanvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Clean static R-G infinity ribbon fallback shown only if WebGL is unavailable
 * or the browser loses its WebGL context.
 */
function StaticRgRibbonFallback() {
  return (
    <div
      aria-hidden="true"
      data-testid="hero-sculpture-fallback"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-transparent"
    >
      <img
        src="/assets/aistudio/image_07c52132.png"
        alt=""
        className="absolute right-[6%] top-1/2 w-[min(44vw,520px)] -translate-y-1/2 object-contain opacity-90"
      />
    </div>
  );
}

/**
 * Transparent WebGL canvas host rendering Rengiv's satin-glossy crimson 3D R-G
 * continuous infinity ribbon logo in a dynamic 3/4 perspective with dramatic
 * dark-mode studio lighting, gentle floating idle motion, and mouse parallax.
 */
export function OrganicCrimsonHero3D({ className = "" }: OrganicCrimsonHero3DProps) {
  const mountRef = React.useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = React.useState(false);

  React.useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareGl();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const initialConfig = resolveSculptureViewportConfig(
      container.clientWidth || window.innerWidth
    );
    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, initialConfig.maxDpr);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(dpr);
    // Keep WebGL canvas strictly transparent over the hero's #050505 backdrop
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.setAttribute("aria-hidden", "true");
    canvas.setAttribute("data-testid", "hero-sculpture-canvas");
    container.innerHTML = "";
    container.appendChild(canvas);

    const scene = new THREE.Scene();

    // Subtle studio PMREM environment for smooth satin-clearcoat curve highlights
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    if ("environmentIntensity" in scene) {
      (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = 0.38;
    }
    pmremGenerator.dispose();

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    const camera = new THREE.PerspectiveCamera(initialConfig.fov, width / height, 0.1, 45);
    camera.position.set(0, 0.08, initialConfig.cameraZ + 0.5);
    camera.lookAt(...initialConfig.lookAt);

    // Build 3D R-G continuous infinity ribbon logo
    const logo = buildRgRibbonLogo(initialConfig.segmentMultiplier, isSoftwareGl);
    const pivot = new THREE.Group();
    pivot.position.set(...initialConfig.position);
    pivot.scale.setScalar(initialConfig.scale);
    pivot.add(logo.group);
    scene.add(pivot);

    // Dramatic dark-mode studio lighting tuned to match rich #D61C38 crimson:
    // 1. Soft white key light from top-left catching smooth clearcoat ribbons
    const keyTarget = 2.05;
    const keyLight = new THREE.DirectionalLight("#fff6f5", 0);
    keyLight.position.set(-2.8, 3.8, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // 2. Very restrained front-right fill keeping shadows jewel-deep ruby
    const fillTarget = 0.28;
    const fillLight = new THREE.DirectionalLight("#ffccd6", 0);
    fillLight.position.set(4.8, -0.6, 4.2);
    scene.add(fillLight);

    // 3. Subtle crimson rim light separating outer edges cleanly from #050505
    const rimTarget = 2.1;
    const rimLight = new THREE.DirectionalLight("#d61c38", 0);
    rimLight.position.set(3.8, 2.4, -5.2);
    scene.add(rimLight);

    // 4. Lower deep-ruby back edge light enhancing the 3/4 underside curves
    const lowerRimTarget = 1.15;
    const lowerRimLight = new THREE.DirectionalLight("#9E0E26", 0);
    lowerRimLight.position.set(-3.2, -3.8, -4.4);
    scene.add(lowerRimLight);

    // 5. Minimal hemisphere base light keeping inner ruby rich and saturated
    const hemiTarget = 0.16;
    const hemiLight = new THREE.HemisphereLight("#ffd8de", "#180205", 0);
    scene.add(hemiLight);

    renderer.setSize(width, height, false);

    // Mutable animation state (zero React setState in loop)
    let activeConfig = initialConfig;
    let isDisposed = false;
    let isVisible = true;
    let contextLost = false;
    let frameId = 0;
    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;

    const pointerTarget = { x: 0, y: 0 };
    const pointerSmoothed = { x: 0, y: 0 };

    const applyLighting = (entrance: number) => {
      keyLight.intensity = keyTarget * entrance;
      fillLight.intensity = fillTarget * entrance;
      rimLight.intensity = rimTarget * entrance;
      lowerRimLight.intensity = lowerRimTarget * entrance;
      hemiLight.intensity = hemiTarget * entrance;
    };

    const renderFrame = (nowMs: number) => {
      const elapsedSec = (nowMs - startTimeMs) * 0.001;
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) * 0.001));
      lastTimeMs = nowMs;

      const entrance = prefersReducedMotion ? 1 : computeEntranceProgress(elapsedSec, 1.25);
      const driftTime = prefersReducedMotion ? 0 : elapsedSec;

      const strength = prefersReducedMotion ? 0 : activeConfig.parallaxStrength;
      pointerSmoothed.x = THREE.MathUtils.damp(
        pointerSmoothed.x,
        pointerTarget.x * strength,
        3.2,
        dt
      );
      pointerSmoothed.y = THREE.MathUtils.damp(
        pointerSmoothed.y,
        pointerTarget.y * strength,
        3.2,
        dt
      );

      // Dynamic 3/4 perspective showcasing solid deep-ruby side volume
      logo.group.rotation.y =
        -0.44 + Math.sin(driftTime * 0.4) * 0.075 + pointerSmoothed.x * 0.24;
      logo.group.rotation.x =
        0.13 + Math.cos(driftTime * 0.32) * 0.04 - pointerSmoothed.y * 0.15;
      logo.group.rotation.z =
        -0.02 + Math.sin(driftTime * 0.28) * 0.016 + pointerSmoothed.x * 0.025;

      const breatheScale = prefersReducedMotion ? 1 : 1 + Math.sin(driftTime * 0.6) * 0.014;
      pivot.scale.setScalar(activeConfig.scale * (0.94 + 0.06 * entrance) * breatheScale);
      pivot.position.x = activeConfig.position[0] + pointerSmoothed.x * 0.14;
      pivot.position.y =
        activeConfig.position[1] + (prefersReducedMotion ? 0 : Math.sin(driftTime * 0.55) * 0.085);

      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        activeConfig.cameraZ + (1 - entrance) * 0.45,
        3.8,
        dt
      );
      camera.lookAt(...activeConfig.lookAt);

      applyLighting(entrance);
      renderer.render(scene, camera);
    };

    const afterDraw = (cb: () => void) => {
      if (isDisposed || !isVisible || contextLost) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === "function") {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed || !isVisible || contextLost) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 120);
      }
    };

    const tick = () => {
      if (isDisposed || !isVisible || contextLost) return;
      renderFrame(performance.now());
      if (prefersReducedMotion) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isDisposed || contextLost) return;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      lastTimeMs = performance.now();
      tick();
    };

    if (prefersReducedMotion) {
      applyLighting(1);
      camera.position.z = initialConfig.cameraZ;
      renderFrame(performance.now());
    } else {
      startLoop();
    }

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      const clamped = clampParallaxTarget(nx, ny);
      pointerTarget.x = clamped.x;
      pointerTarget.y = clamped.y;
    };

    const handleResize = () => {
      if (isDisposed || !container) return;
      const w = Math.max(1, container.clientWidth || window.innerWidth);
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      activeConfig = resolveSculptureViewportConfig(w);
      camera.fov = activeConfig.fov;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const nextDpr = isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, activeConfig.maxDpr);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      if (prefersReducedMotion) renderFrame(performance.now());
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      setWebglUnavailable(true);
    };

    const handleContextRestored = () => {
      contextLost = false;
      setWebglUnavailable(false);
      startLoop();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const nextVisible = Boolean(entry?.isIntersecting);
          if (nextVisible === isVisible) return;
          isVisible = nextVisible;
          if (isVisible && !prefersReducedMotion) {
            startLoop();
          } else {
            window.cancelAnimationFrame(frameId);
            window.clearTimeout(frameId);
          }
        },
        { threshold: 0.04 }
      );
      observer.observe(container);
    }

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      observer?.disconnect();
      logo.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (container.contains(canvas)) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      data-testid="hero-sculpture-stage"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-transparent ${className}`}
    >
      <div
        ref={mountRef}
        className={`relative z-[1] h-full w-full ${webglUnavailable ? "hidden" : "block"}`}
      />
      {webglUnavailable && <StaticRgRibbonFallback />}
    </div>
  );
}
