"use client";

import * as React from "react";
import createGlobe, { type Globe } from "cobe";
import {
  RENGIV_GLOBE_ARCS,
  RENGIV_GLOBE_MARKERS,
  applyGlobeDrag,
  stepGlobeVelocity,
} from "../utils/globeHeroLogic";

export interface RengivGlobeProps {
  theme?: "light" | "dark";
  className?: string;
}

function getGlobeThemeOptions(theme: "light" | "dark") {
  const isDark = theme === "dark";
  return {
    dark: isDark ? 1 : 0.12,
    diffuse: isDark ? 1.85 : 1.1,
    mapBrightness: isDark ? 7.2 : 4.2,
    mapBaseBrightness: isDark ? 0.08 : 0.12,
    baseColor: (isDark ? [0.11, 0.08, 0.2] : [0.88, 0.85, 0.96]) as [number, number, number],
    markerColor: (isDark ? [0.76, 0.52, 1.0] : [0.49, 0.23, 0.93]) as [number, number, number],
    glowColor: (isDark ? [0.46, 0.2, 0.85] : [0.68, 0.52, 0.96]) as [number, number, number],
    arcColor: (isDark ? [0.78, 0.48, 1.0] : [0.55, 0.28, 0.92]) as [number, number, number],
    opacity: isDark ? 0.96 : 0.98,
  };
}

export function RengivGlobe({ theme = "dark", className }: RengivGlobeProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const globeRef = React.useRef<Globe | null>(null);
  const initialThemeRef = React.useRef(theme);
  const [dragging, setDragging] = React.useState(false);

  // Rotation & momentum refs (never trigger React state updates inside rAF)
  const rotRef = React.useRef({ phi: 4.55, theta: 0.24 });
  const velRef = React.useRef({ vx: 0, vy: 0 });
  const dragRef = React.useRef({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
  });

  // Initialize a single persistent cobe v2 WebGL globe instance once on mount.
  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = Math.max(260, Math.round(container.getBoundingClientRect().width || 560));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let globe: Globe | null = null;
    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: size,
        height: size,
        phi: rotRef.current.phi,
        theta: rotRef.current.theta,
        mapSamples: 14000,
        arcWidth: 0.65,
        arcHeight: 0.24,
        markerElevation: 0.03,
        markers: RENGIV_GLOBE_MARKERS,
        arcs: RENGIV_GLOBE_ARCS,
        context: {
          antialias: true,
          alpha: true,
        },
        ...getGlobeThemeOptions(initialThemeRef.current),
      });
      globeRef.current = globe;
    } catch {
      // Fallback CSS atmospheric orb beneath canvas remains visible if WebGL is unavailable.
      return;
    }

    const handleResize = () => {
      if (!container || !globeRef.current) return;
      const nextSize = Math.max(260, Math.round(container.getBoundingClientRect().width || size));
      if (Math.abs(nextSize - size) > 2) {
        size = nextSize;
        globeRef.current.update({ width: size, height: size });
      }
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let rafId = 0;
    let isVisible = true;
    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0] ? entries[0].isIntersecting : true;
    });
    io.observe(container);

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!globeRef.current) return;
      if (!isVisible && !dragRef.current.active) return;

      if (!dragRef.current.active) {
        if (Math.abs(velRef.current.vx) > 0 || Math.abs(velRef.current.vy) > 0) {
          rotRef.current = applyGlobeDrag(
            rotRef.current,
            velRef.current.vx,
            velRef.current.vy,
            1
          );
          velRef.current = stepGlobeVelocity(velRef.current, 0.93);
        } else if (!prefersReduced) {
          rotRef.current.phi += 0.0024;
        }
      }

      globeRef.current.update({
        phi: rotRef.current.phi,
        theta: rotRef.current.theta,
      });
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      try {
        globe?.destroy();
      } catch {
        // Ignore cleanup errors if WebGL context was already lost.
      }
      globeRef.current = null;
    };
  }, []);

  // Hot-update theme colors live via cobe v2's update() without destroying or recreating WebGL.
  React.useEffect(() => {
    initialThemeRef.current = theme;
    if (!globeRef.current) return;
    globeRef.current.update(getGlobeThemeOptions(theme));
  }, [theme]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      lastY: e.clientY,
    };
    velRef.current = { vx: 0, vy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;

    rotRef.current = applyGlobeDrag(rotRef.current, dx, dy, 0.0058);
    velRef.current = { vx: dx * 0.0052, vy: dy * 0.0038 };
  };

  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      dragRef.current.pointerId = -1;
      setDragging(false);
    }
  };

  return (
    <div
      ref={containerRef}
      data-testid="rengiv-globe"
      data-dragging={dragging}
      className={`relative aspect-square w-full select-none ${className ?? ""}`}
    >
      {/* Soft ambient purple-indigo atmospheric halo behind the sphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle_at_36%_30%,rgba(168,85,247,0.38)_0%,rgba(88,28,135,0.22)_42%,rgba(17,12,28,0.55)_72%,transparent_100%)] blur-[28px] dark:opacity-100 opacity-55"
      />

      {/* Crisp subtle atmospheric sphere edge fallback */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[10%] rounded-full border border-purple-400/20 bg-[radial-gradient(circle_at_32%_28%,rgba(126,58,242,0.2),rgba(18,13,31,0.92)_68%,rgba(7,6,10,0.96)_100%)] shadow-[inset_0_0_80px_rgba(168,85,247,0.28)] dark:opacity-90 opacity-35"
      />

      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D marketplace globe — drag to rotate"
        role="img"
        data-testid="rengiv-globe-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        className={`relative z-10 h-full w-full touch-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      />
    </div>
  );
}

export default RengivGlobe;
