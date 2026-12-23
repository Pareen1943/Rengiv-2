import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import "./TechText.css";
import {
  applyClickKick,
  clamp01,
  computeAssembleTransform,
  computeFittedFontSize,
  computePointerReveal,
  computeSweepReveal,
  createInitialSprings,
  generateGlyphSpecks,
  stepGlyphSpring,
} from "../utils/techTextMath";

const DEFAULT_FONT_FAMILY =
  '"Bricolage Grotesque", "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';

function getDashArray(lineStyle, dashLength, dashGap) {
  if (lineStyle === "solid") return undefined;
  if (lineStyle === "dotted") return `1 ${Math.max(2, dashGap + 1)}`;
  return `${dashLength} ${dashGap}`;
}

function createHub(charCount) {
  return {
    visible: false,
    hasEntered: false,
    introStartMs: null,
    sweepStartMs: null,
    pointerX: 0,
    pointerY: 0,
    pointerActive: false,
    springs: createInitialSprings(charCount),
    lastFrameMs: 0,
    layout: null,
    targets: new Set(),
    kicks: 0,
    onKickListeners: new Set(),
  };
}

export default function TechText({
  text = "RENGIV.",
  fontWeight = 700,
  fontSize = 150,
  letterSpacing = -0.06,
  align = "center",
  reveal = "letter",
  reach = 180,
  softness = 0.7,
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.5,
  lineStyle = "dashed",
  specks = 8,
  selection = true,
  labels = false,
  draggable = false,
  bounce = 0.25,
  clickKick = true,
  intro = "assemble",
  introDuration = 1.8,
  guides = false,
  sweep = true,
  speed = 0.7,
  color = "#141414",
  outlineColor = "#141414",
  handleFill = "#ece7dd",
  speckSecondaryColor,
  fontFamily = DEFAULT_FONT_FAMILY,
  maxHeightRatio = 0.74,
  syncRef,
  syncRole = "standalone",
  ariaHidden = false,
  tabIndex,
  testId = "techtext-root",
  className = "",
}) {
  const rootRef = useRef(null);
  const solidGroupRefs = useRef([]);
  const solidTextRefs = useRef([]);
  const outlineTextRefs = useRef([]);
  const selectionRefs = useRef([]);
  const speckGroupRefs = useRef([]);

  const [layout, setLayout] = useState({
    width: 0,
    height: 0,
    fontSize: fontSize,
    baselineY: 0,
    capTopY: 0,
    wordLeft: 0,
    wordWidth: 0,
    glyphs: [],
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [kickCount, setKickCount] = useState(0);

  const chars = useMemo(() => Array.from(text), [text]);
  const speckDefs = useMemo(
    () => chars.map((_, idx) => generateGlyphSpecks(idx, specks)),
    [chars, specks]
  );

  // Either use a caller-supplied shared hub (for exact dual-face pendulum wipe sync)
  // or a local hub for standalone usage.
  const localHubRef = useRef(null);
  const hubRef = syncRef || localHubRef;
  if (!hubRef.current) {
    hubRef.current = createHub(chars.length);
  }

  const isFollower = syncRole === "follower";

  useEffect(() => {
    const hub = hubRef.current;
    if (hub.springs.length !== chars.length) {
      hub.springs = createInitialSprings(chars.length);
    }
  }, [chars.length, hubRef]);

  // Register this instance's SVG DOM refs into the shared hub so a single rAF tick
  // updates both cream-side (black) and dark-side (white) layers in lockstep.
  useEffect(() => {
    const hub = hubRef.current;
    const target = {
      solidGroupRefs,
      solidTextRefs,
      outlineTextRefs,
      selectionRefs,
      speckGroupRefs,
    };
    hub.targets.add(target);
    const onKick = (count) => setKickCount(count);
    hub.onKickListeners.add(onKick);
    return () => {
      hub.targets.delete(target);
      hub.onKickListeners.delete(onKick);
    };
  }, [hubRef]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Measure container & exact per-character glyph metrics once fonts are ready and on resize.
  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let alive = true;

    const measure = () => {
      if (!alive) return;
      const rect = el.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const refSize = 100;
      ctx.font = `${fontWeight} ${refSize}px ${fontFamily}`;

      const refAdvances = chars.map((ch) => ctx.measureText(ch).width);
      const refTracking = letterSpacing * refSize;
      const measuredWidthAt100 =
        refAdvances.reduce((sum, w) => sum + w, 0) +
        Math.max(0, chars.length - 1) * refTracking;

      const hPad = width < 480 ? 10 : width < 960 ? 24 : 36;
      const fittedSize = computeFittedFontSize({
        desiredFontSize: fontSize,
        measuredWidthAt100,
        containerWidth: width,
        containerHeight: height,
        horizontalPadding: hPad,
        maxHeightRatio,
        minFontSize: 40,
      });

      ctx.font = `${fontWeight} ${fittedSize}px ${fontFamily}`;
      const trackingPx = letterSpacing * fittedSize;
      const capMetrics = ctx.measureText("R");
      const capHeight =
        capMetrics.actualBoundingBoxAscent && capMetrics.actualBoundingBoxAscent > 10
          ? capMetrics.actualBoundingBoxAscent
          : fittedSize * 0.72;
      const baselineY = height / 2 + capHeight / 2;
      const capTopY = baselineY - capHeight;

      const glyphMetrics = chars.map((ch) => {
        const m = ctx.measureText(ch);
        const adv = m.width;
        const leftBearing =
          typeof m.actualBoundingBoxLeft === "number" ? m.actualBoundingBoxLeft : 0;
        const rightBearing =
          typeof m.actualBoundingBoxRight === "number" && m.actualBoundingBoxRight > 0
            ? m.actualBoundingBoxRight
            : adv;
        const ascent =
          typeof m.actualBoundingBoxAscent === "number" && m.actualBoundingBoxAscent > 0
            ? m.actualBoundingBoxAscent
            : ch === "."
              ? fittedSize * 0.16
              : capHeight;
        const descent =
          typeof m.actualBoundingBoxDescent === "number" ? m.actualBoundingBoxDescent : 0;

        return { ch, adv, leftBearing, rightBearing, ascent, descent };
      });

      const totalWidth =
        glyphMetrics.reduce((sum, g) => sum + g.adv, 0) +
        Math.max(0, glyphMetrics.length - 1) * trackingPx;

      let startX = (width - totalWidth) / 2;
      if (align === "left") startX = hPad;
      if (align === "right") startX = width - hPad - totalWidth;

      let cursorX = startX;
      const glyphs = glyphMetrics.map((g, index) => {
        const x = cursorX;
        cursorX += g.adv + trackingPx;

        const padX = Math.max(3, fittedSize * 0.035);
        const padY = Math.max(3, fittedSize * 0.035);
        const rawLeft = x - Math.max(0, g.leftBearing);
        const rawWidth = Math.max(g.adv * 0.7, g.leftBearing + g.rightBearing);
        const boxX = rawLeft - padX;
        const boxW = rawWidth + padX * 2;
        const boxY = baselineY - g.ascent - padY;
        const boxH = g.ascent + g.descent + padY * 2;

        return {
          index,
          ch: g.ch,
          x,
          adv: g.adv,
          cx: boxX + boxW / 2,
          cy: boxY + boxH / 2,
          boxX,
          boxY,
          boxW,
          boxH,
        };
      });

      const nextLayout = {
        width,
        height,
        fontSize: fittedSize,
        baselineY,
        capTopY,
        wordLeft: startX,
        wordWidth: totalWidth,
        glyphs,
      };
      if (!isFollower) {
        hubRef.current.layout = nextLayout;
      }
      setLayout(nextLayout);
    };

    measure();
    if (document.fonts) {
      Promise.all([
        document.fonts.ready,
        document.fonts.load(`${fontWeight} 100px ${fontFamily}`).catch(() => {}),
      ])
        .then(measure)
        .catch(() => {});
    }

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [chars, fontWeight, fontSize, letterSpacing, align, fontFamily, maxHeightRatio, hubRef, isFollower]);

  // Single IntersectionObserver + 60fps animation loop on the leader/standalone instance.
  // Writes identical transforms and opacities to all registered targets in the same frame.
  useEffect(() => {
    if (isFollower) return;
    const el = rootRef.current;
    if (!el) return;

    const hub = hubRef.current;
    let rafId = 0;

    const applyStaticReduced = () => {
      const lay = hub.layout;
      if (!lay) return;
      for (const target of hub.targets) {
        for (let i = 0; i < lay.glyphs.length; i++) {
          const sg = target.solidGroupRefs.current[i];
          const stxt = target.solidTextRefs.current[i];
          const otxt = target.outlineTextRefs.current[i];
          const sel = target.selectionRefs.current[i];
          const spg = target.speckGroupRefs.current[i];
          if (sg) sg.setAttribute("transform", "translate(0, 0)");
          if (stxt) stxt.setAttribute("opacity", "1");
          if (otxt) otxt.setAttribute("opacity", "0");
          if (sel) sel.setAttribute("opacity", "0");
          if (spg) spg.setAttribute("opacity", "0");
        }
      }
    };

    const tick = (now) => {
      if (!hub.visible || document.hidden || reducedMotion) {
        rafId = 0;
        return;
      }

      const lay = hub.layout;
      if (lay && lay.glyphs.length > 0) {
        if (hub.introStartMs === null) {
          hub.introStartMs = now;
          hub.sweepStartMs = now + (intro === "assemble" ? introDuration * 1000 : 0) + 450;
        }
        const dt = hub.lastFrameMs ? Math.min(0.05, (now - hub.lastFrameMs) / 1000) : 1 / 60;
        hub.lastFrameMs = now;

        const introElapsed = (now - hub.introStartMs) / 1000;
        const sweepElapsed = Math.max(0, (now - (hub.sweepStartMs ?? now)) / 1000);
        const scaledReach = Math.max(85, reach * (lay.fontSize / Math.max(1, fontSize)));

        let globalPointerReveal = 0;
        if (reveal !== "letter" && hub.pointerActive) {
          for (let i = 0; i < lay.glyphs.length; i++) {
            const g = lay.glyphs[i];
            const r = computePointerReveal({
              pointerX: hub.pointerX,
              pointerY: hub.pointerY,
              glyphCx: g.cx,
              glyphCy: g.cy,
              reach: scaledReach,
              softness,
              active: true,
            });
            if (r > globalPointerReveal) globalPointerReveal = r;
          }
        }

        const tSec = now / 1000;

        for (let i = 0; i < lay.glyphs.length; i++) {
          const g = lay.glyphs[i];
          const spring = hub.springs[i];
          if (spring) {
            stepGlyphSpring(spring, dt, bounce);
          }

          const assemble = computeAssembleTransform({
            intro,
            elapsedSec: introElapsed,
            durationSec: introDuration,
            index: i,
            count: lay.glyphs.length,
            reducedMotion,
          });

          const pointerReveal =
            reveal === "letter"
              ? computePointerReveal({
                  pointerX: hub.pointerX,
                  pointerY: hub.pointerY,
                  glyphCx: g.cx,
                  glyphCy: g.cy,
                  reach: scaledReach,
                  softness,
                  active: hub.pointerActive,
                })
              : globalPointerReveal;

          const sweepReveal =
            assemble.settled && !hub.pointerActive
              ? computeSweepReveal({
                  elapsedSec: sweepElapsed,
                  glyphCx: g.cx,
                  wordLeft: lay.wordLeft,
                  wordWidth: lay.wordWidth,
                  reach: scaledReach,
                  speed,
                  enabled: sweep,
                })
              : 0;

          const kickGlow = spring ? spring.kickGlow : 0;
          const activeReveal = clamp01(Math.max(pointerReveal, sweepReveal));

          let solidOpacity;
          let outlineOpacity;
          if (!assemble.settled) {
            solidOpacity = assemble.solidOpacity;
            outlineOpacity = Math.max(assemble.outlineOpacity, activeReveal);
          } else {
            const revealFade = activeReveal * (1 - kickGlow * 0.72);
            solidOpacity = clamp01(1 - revealFade * 0.92);
            outlineOpacity = clamp01(Math.max(activeReveal, kickGlow * 0.95));
          }

          const selOpacity = selection
            ? clamp01(Math.max(activeReveal * 0.9, kickGlow * 0.95, assemble.outlineOpacity * 0.65))
            : 0;

          const tx = assemble.dx;
          const ty = assemble.dy + (spring ? spring.y : 0);
          const rot = spring ? spring.rot : 0;
          const transformStr =
            Math.abs(rot) > 0.02
              ? `translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) rotate(${rot.toFixed(2)}, ${g.cx.toFixed(1)}, ${g.cy.toFixed(1)})`
              : `translate(${tx.toFixed(2)}, ${ty.toFixed(2)})`;
          const solidOpStr = solidOpacity.toFixed(3);
          const outlineOpStr = outlineOpacity.toFixed(3);
          const selOpStr = selOpacity.toFixed(3);
          const speckIntensity = clamp01(
            Math.max(activeReveal, kickGlow * 0.9, assemble.outlineOpacity * 0.75)
          );
          const defs = speckDefs[i] || [];

          for (const target of hub.targets) {
            const sg = target.solidGroupRefs.current[i];
            if (sg) sg.setAttribute("transform", transformStr);

            const stxt = target.solidTextRefs.current[i];
            if (stxt) stxt.setAttribute("opacity", solidOpStr);

            const otxt = target.outlineTextRefs.current[i];
            if (otxt) otxt.setAttribute("opacity", outlineOpStr);

            const sel = target.selectionRefs.current[i];
            if (sel) sel.setAttribute("opacity", selOpStr);

            const spg = target.speckGroupRefs.current[i];
            if (spg) {
              spg.setAttribute("opacity", speckIntensity > 0.04 ? "1" : "0");
              if (speckIntensity > 0.04) {
                const children = spg.children;
                for (let k = 0; k < children.length && k < defs.length; k++) {
                  const wave = 0.5 + 0.5 * Math.sin(tSec * defs[k].freq * Math.PI + defs[k].phase);
                  const blink =
                    wave > 0.35 ? ((wave - 0.35) / 0.65) * speckIntensity * 0.85 : 0;
                  children[k].setAttribute("opacity", blink.toFixed(2));
                }
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion) {
        applyStaticReduced();
        return;
      }
      if (!rafId && hub.visible && !document.hidden) {
        hub.lastFrameMs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isVis = Boolean(entry && entry.isIntersecting);
        hub.visible = isVis;
        if (isVis) {
          if (!hub.hasEntered) {
            hub.hasEntered = true;
            hub.introStartMs = null;
          }
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    if (reducedMotion) applyStaticReduced();

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [
    isFollower,
    hubRef,
    layout,
    reducedMotion,
    reveal,
    reach,
    softness,
    fontSize,
    selection,
    bounce,
    intro,
    introDuration,
    sweep,
    speed,
    speckDefs,
  ]);

  const handlePointerMove = (e) => {
    if (reducedMotion) return;
    const el = rootRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    hubRef.current.pointerX = e.clientX - rect.left;
    hubRef.current.pointerY = e.clientY - rect.top;
    hubRef.current.pointerActive = true;
    hubRef.current.pointerOwner = el;
  };

  const handlePointerLeave = () => {
    if (hubRef.current.pointerOwner === rootRef.current) {
      hubRef.current.pointerActive = false;
      hubRef.current.pointerOwner = null;
    }
  };

  const triggerKickAtPoint = (clientX, clientY) => {
    if (!clickKick || reducedMotion) return;
    const el = rootRef.current;
    const hub = hubRef.current;
    const lay = hub.layout || layout;
    if (!el || !lay || lay.glyphs.length === 0) return;

    const rect = el.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;

    hub.pointerX = lx;
    hub.pointerY = ly;

    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < lay.glyphs.length; i++) {
      const g = lay.glyphs[i];
      const d = Math.hypot(lx - g.cx, ly - g.cy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx >= 0 && bestDist <= Math.max(110, lay.fontSize * 1.15)) {
      applyClickKick(hub.springs, bestIdx, lay.fontSize);
      hub.kicks += 1;
      for (const listener of hub.onKickListeners) {
        listener(hub.kicks);
      }
    }
  };

  const handleClick = (e) => {
    triggerKickAtPoint(e.clientX, e.clientY);
  };

  const handleKeyDown = (e) => {
    if (!clickKick || reducedMotion) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const hub = hubRef.current;
      const lay = hub.layout || layout;
      if (!lay || lay.glyphs.length === 0) return;
      const mid = Math.floor(lay.glyphs.length / 2);
      applyClickKick(hub.springs, mid, lay.fontSize);
      hub.kicks += 1;
      for (const listener of hub.onKickListeners) {
        listener(hub.kicks);
      }
    }
  };

  const dashArray = getDashArray(lineStyle, dashLength, dashGap);
  const lineCap = lineStyle === "dotted" ? "round" : "square";
  const handleSize = layout.fontSize < 80 ? 3.5 : 4.5;
  const secondarySpeck = speckSecondaryColor || outlineColor;
  const resolvedTabIndex =
    tabIndex !== undefined ? tabIndex : clickKick && !reducedMotion && !ariaHidden ? 0 : undefined;

  return (
    <div
      ref={rootRef}
      data-testid={testId}
      data-text={text}
      data-kicks={kickCount}
      data-clickable={clickKick && !reducedMotion ? "true" : "false"}
      data-draggable={draggable ? "true" : "false"}
      className={`techtext-root${className ? ` ${className}` : ""}`}
      role={ariaHidden ? undefined : "img"}
      aria-label={ariaHidden ? undefined : text}
      aria-hidden={ariaHidden ? true : undefined}
      tabIndex={resolvedTabIndex}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {!ariaHidden && <span className="techtext-sr-only">{text}</span>}
      {layout.width > 0 && layout.height > 0 && (
        <svg
          className="techtext-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
          aria-hidden="true"
        >
          {guides && (
            <g opacity="0.22">
              <line
                x1={0}
                y1={layout.baselineY}
                x2={layout.width}
                y2={layout.baselineY}
                stroke={outlineColor}
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <line
                x1={0}
                y1={layout.capTopY}
                x2={layout.width}
                y2={layout.capTopY}
                stroke={outlineColor}
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            </g>
          )}

          {layout.glyphs.map((g, i) => {
            const defs = speckDefs[i] || [];
            return (
              <g key={`${g.ch}-${i}`} data-glyph={g.ch}>
                {/* Anchored technical blueprint layer (outline + selection + specks) */}
                <text
                  ref={(node) => {
                    outlineTextRefs.current[i] = node;
                  }}
                  x={g.x}
                  y={layout.baselineY}
                  className="techtext-glyph-outline"
                  fill="none"
                  stroke={outlineColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  strokeLinecap={lineCap}
                  strokeLinejoin="miter"
                  opacity="0"
                  style={{
                    fontFamily,
                    fontWeight,
                    fontSize: `${layout.fontSize}px`,
                  }}
                >
                  {g.ch}
                </text>

                {selection && (
                  <g
                    ref={(node) => {
                      selectionRefs.current[i] = node;
                    }}
                    className="techtext-selection-box"
                    opacity="0"
                  >
                    <rect
                      x={g.boxX}
                      y={g.boxY}
                      width={g.boxW}
                      height={g.boxH}
                      fill="none"
                      stroke={outlineColor}
                      strokeWidth="0.9"
                      strokeOpacity="0.45"
                    />
                    <rect
                      x={g.boxX - handleSize / 2}
                      y={g.boxY - handleSize / 2}
                      width={handleSize}
                      height={handleSize}
                      fill={handleFill}
                      stroke={outlineColor}
                      strokeWidth="1"
                    />
                    <rect
                      x={g.boxX + g.boxW - handleSize / 2}
                      y={g.boxY - handleSize / 2}
                      width={handleSize}
                      height={handleSize}
                      fill={handleFill}
                      stroke={outlineColor}
                      strokeWidth="1"
                    />
                    <rect
                      x={g.boxX - handleSize / 2}
                      y={g.boxY + g.boxH - handleSize / 2}
                      width={handleSize}
                      height={handleSize}
                      fill={handleFill}
                      stroke={outlineColor}
                      strokeWidth="1"
                    />
                    <rect
                      x={g.boxX + g.boxW - handleSize / 2}
                      y={g.boxY + g.boxH - handleSize / 2}
                      width={handleSize}
                      height={handleSize}
                      fill={handleFill}
                      stroke={outlineColor}
                      strokeWidth="1"
                    />
                    {labels && (
                      <text
                        x={g.boxX}
                        y={g.boxY - 5}
                        fill={outlineColor}
                        opacity="0.65"
                        className="techtext-label"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </text>
                    )}
                  </g>
                )}

                {defs.length > 0 && (
                  <g
                    ref={(node) => {
                      speckGroupRefs.current[i] = node;
                    }}
                    opacity="0"
                  >
                    {defs.map((sp, k) => (
                      <rect
                        key={k}
                        className="techtext-speck"
                        x={g.boxX + sp.nx * g.boxW - sp.size / 2}
                        y={g.boxY + sp.ny * g.boxH - sp.size / 2}
                        width={sp.size}
                        height={sp.size}
                        fill={k % 3 === 0 ? secondarySpeck : outlineColor}
                        opacity="0"
                      />
                    ))}
                  </g>
                )}

                {/* Dynamic solid ink layer (assembles on entry & bounces on clickKick) */}
                <g
                  ref={(node) => {
                    solidGroupRefs.current[i] = node;
                  }}
                >
                  <text
                    ref={(node) => {
                      solidTextRefs.current[i] = node;
                    }}
                    x={g.x}
                    y={layout.baselineY}
                    className="techtext-glyph-solid"
                    fill={color}
                    opacity={reducedMotion ? "1" : "0"}
                    style={{
                      fontFamily,
                      fontWeight,
                      fontSize: `${layout.fontSize}px`,
                    }}
                  >
                    {g.ch}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
