import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export const RG_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Compositor-only scroll reveal that respects prefers-reduced-motion and
 * uses viewport amount: "some" so tall blocks never stall invisible.
 */
export function RevealBlock({ children, className = "", delay = 0, y = 18 }: RevealBlockProps) {
  const prefersReduced = Boolean(useReducedMotion());

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.56, delay, ease: RG_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  accent?: "amber" | "sage" | "crimson" | "neutral";
  interactive?: boolean;
}

const SPOTLIGHT_COLORS: Record<NonNullable<SpotlightCardProps["accent"]>, string> = {
  amber: "rgba(242, 190, 114, 0.12)",
  sage: "rgba(142, 196, 173, 0.12)",
  crimson: "rgba(244, 63, 94, 0.11)",
  neutral: "rgba(255, 255, 255, 0.08)",
};

/**
 * Raycast-inspired dark obsidian glass card with a subtle cursor-tracking
 * radial specular sheen. Uses CSS custom properties without re-rendering on mouse move.
 */
export function SpotlightCard({
  children,
  className = "",
  accent = "amber",
  interactive = true,
  onPointerMove,
  onPointerLeave,
  ...rest
}: SpotlightCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactive && cardRef.current && e.pointerType === "mouse") {
      const rect = cardRef.current.getBoundingClientRect();
      cardRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      cardRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
      cardRef.current.style.setProperty("--mo", "1");
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (interactive && cardRef.current) {
      cardRef.current.style.setProperty("--mo", "0");
    }
    onPointerLeave?.(e);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`rg-card-elevated relative overflow-hidden rounded-2xl transition-[transform,border-color,box-shadow] duration-250 ease-out ${className}`}
      style={
        {
          "--mx": "50%",
          "--my": "0%",
          "--mo": "0",
        } as React.CSSProperties
      }
      {...rest}
    >
      {interactive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
          style={{
            opacity: "var(--mo)",
            background: `radial-gradient(360px circle at var(--mx) var(--my), ${SPOTLIGHT_COLORS[accent]}, transparent 62%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

interface SectionAmbientProps {
  tone?: "amber" | "sage" | "crimson" | "neutral";
  align?: "left" | "center" | "right";
}

/**
 * Restrained atmospheric overhead spotlight and subtle radial wash giving each
 * obsidian band tactile depth without neon glow clutter.
 */
export function SectionAmbient({ tone = "amber", align = "center" }: SectionAmbientProps) {
  const pos =
    align === "left" ? "20% 0%" : align === "right" ? "82% 0%" : "50% 0%";
  const darkTint =
    tone === "sage"
      ? "rgba(110, 178, 150, 0.085)"
      : tone === "crimson"
        ? "rgba(225, 65, 85, 0.075)"
        : tone === "neutral"
          ? "rgba(236, 231, 221, 0.065)"
          : "rgba(242, 190, 114, 0.085)";

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-0 transition-opacity duration-300 dark:opacity-100"
        style={{
          background: `radial-gradient(58% 72% at ${pos}, ${darkTint}, transparent 72%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="rg-hairline-divider pointer-events-none absolute inset-x-0 top-0 h-px"
      />
    </>
  );
}

interface SectionEyebrowProps {
  index: string;
  label: string;
  accent?: "amber" | "sage" | "crimson";
}

/**
 * Clean inline editorial eyebrow (zero pill box, zero slash comments).
 */
export function SectionEyebrow({ index, label, accent = "amber" }: SectionEyebrowProps) {
  const colorClass =
    accent === "sage"
      ? "text-[#1f5c45] dark:text-[#8ec4ad]"
      : accent === "crimson"
        ? "text-[#9f2b3a] dark:text-[#f29aa7]"
        : "text-[#8a5d1c] dark:text-[#f2be72]";

  return (
    <p className={`inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.18em] ${colorClass}`}>
      <span className="tabular-nums opacity-85">{index}</span>
      <span aria-hidden="true" className="opacity-35">
        ·
      </span>
      <span>{label}</span>
    </p>
  );
}
