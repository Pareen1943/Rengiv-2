"use client";

import * as React from "react";
import {
  DEFAULT_RIBBON_CONFIG,
  buildRibbonQuads,
  createRibbonNodes,
  shadeHexColor,
  stepRibbonNodes,
  type RibbonConfig,
  type RibbonNode,
} from "../../utils/ribbonPhysics";

export interface RibbonTrailProps {
  /** Front face color of the gymnast's ribbon (defaults to Rengiv ink black). */
  frontColor?: string;
  /** Back face color revealed when the ribbon twists (defaults to Rengiv warm cream). */
  backColor?: string;
  /** Maximum width of the ribbon in CSS pixels. */
  width?: number;
  /** Number of physics spine segments. */
  segments?: number;
  /** Length of each ribbon segment in CSS pixels. */
  segmentLength?: number;
  /** Overall opacity multiplier [0..1]. */
  opacity?: number;
  /** Additional Tailwind classes for the overlay container. */
  className?: string;
}

export function RibbonTrail({
  frontColor = "#141414",
  backColor = "#ece7dd",
  width = 22,
  segments = 38,
  segmentLength = 9,
  opacity = 0.94,
  className,
}: RibbonTrailProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const config: RibbonConfig = {
      ...DEFAULT_RIBBON_CONFIG,
      width,
      segments,
      segmentLength,
    };

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let nodes: RibbonNode[] | null = null;
    let pointerX = viewW * 0.5;
    let pointerY = viewH * 0.5;
    let pointerInView = false;
    let lastMoveMs = 0;
    let alpha = 0;
    let rafId = 0;
    const startMs = performance.now();

    const drawRibbon = (now: number) => {
      ctx.clearRect(0, 0, viewW, viewH);
      if (!nodes) return;

      const idleMs = now - lastMoveMs;
      const targetAlpha = pointerInView && idleMs < 1800 ? opacity : 0;
      alpha += (targetAlpha - alpha) * (targetAlpha > alpha ? 0.16 : 0.06);

      if (alpha < 0.008) {
        alpha = 0;
        canvas.dataset.active = "false";
        rafId = 0;
        return;
      }

      canvas.dataset.active = "true";
      const elapsedSec = (now - startMs) / 1000;
      stepRibbonNodes(nodes, pointerX, pointerY, elapsedSec, config);
      const quads = buildRibbonQuads(nodes, config.width);

      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Draw from tail to head so fresher folds layer naturally over trailing tail
      for (let i = quads.length - 1; i >= 0; i--) {
        const q = quads[i];
        const tailAlpha = Math.min(1, (1 - q.t) * 2.4);
        const segAlpha = alpha * tailAlpha;
        if (segAlpha <= 0.01) continue;

        const baseHex = q.isFront ? frontColor : backColor;
        const fillStyle = shadeHexColor(baseHex, q.facing);
        const rimColor = q.isFront
          ? `rgba(236, 231, 221, ${(0.32 * segAlpha).toFixed(3)})`
          : `rgba(20, 20, 20, ${(0.28 * segAlpha).toFixed(3)})`;

        ctx.globalAlpha = segAlpha;

        // Subtle satin drop shadow on wider body sections for sculptural depth
        if (q.facing > 0.2 && q.t < 0.85) {
          ctx.shadowColor = "rgba(20, 20, 20, 0.14)";
          ctx.shadowBlur = 8;
          ctx.shadowOffsetX = 2;
          ctx.shadowOffsetY = 4;
        } else {
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 0;
        }

        ctx.beginPath();
        ctx.moveTo(q.x0, q.y0);
        ctx.lineTo(q.x1, q.y1);
        ctx.lineTo(q.x2, q.y2);
        ctx.lineTo(q.x3, q.y3);
        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();

        // Fill-color hairline prevents subpixel anti-aliasing seams between adjacent quads
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.strokeStyle = fillStyle;
        ctx.lineWidth = 0.75;
        ctx.stroke();

        // Crisp contrasting silk selvedge edges so both ink & cream sides read over any hero/page zone
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rimColor;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(q.x0, q.y0);
        ctx.lineTo(q.x1, q.y1);
        ctx.moveTo(q.x3, q.y3);
        ctx.lineTo(q.x2, q.y2);
        ctx.stroke();
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawRibbon);
    };

    const wakeLoop = () => {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(drawRibbon);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerInView = true;
      lastMoveMs = performance.now();

      if (!nodes) {
        nodes = createRibbonNodes(pointerX, pointerY, config);
      } else if (alpha < 0.02) {
        // Re-anchor smoothly at the new cursor entry point after sleeping
        nodes = createRibbonNodes(pointerX, pointerY, config);
      }
      wakeLoop();
    };

    const onPointerLeave = () => {
      pointerInView = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [frontColor, backColor, width, segments, segmentLength, opacity, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="ribbon-trail-canvas"
      data-front-color={frontColor}
      data-back-color={backColor}
      data-active="false"
      className={
        "pointer-events-none fixed inset-0 z-[45] block select-none" +
        (className ? ` ${className}` : "")
      }
    />
  );
}

export default RibbonTrail;
