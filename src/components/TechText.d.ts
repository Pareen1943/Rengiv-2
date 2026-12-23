import type { ComponentType, MutableRefObject } from "react";

export interface TechTextProps {
  text?: string;
  fontWeight?: number | string;
  fontSize?: number;
  letterSpacing?: number;
  align?: "left" | "center" | "right";
  reveal?: "letter" | "word" | "all";
  reach?: number;
  softness?: number;
  dashLength?: number;
  dashGap?: number;
  strokeWidth?: number;
  lineStyle?: "dashed" | "dotted" | "solid";
  specks?: number;
  selection?: boolean;
  labels?: boolean;
  draggable?: boolean;
  bounce?: number;
  clickKick?: boolean;
  intro?: "assemble" | "none";
  introDuration?: number;
  guides?: boolean;
  sweep?: boolean;
  speed?: number;
  color?: string;
  outlineColor?: string;
  handleFill?: string;
  speckSecondaryColor?: string;
  fontFamily?: string;
  maxHeightRatio?: number;
  syncRef?: MutableRefObject<unknown>;
  syncRole?: "standalone" | "leader" | "follower";
  ariaHidden?: boolean;
  tabIndex?: number;
  testId?: string;
  className?: string;
}

declare const TechText: ComponentType<TechTextProps>;
export default TechText;
