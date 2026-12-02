import React from "react";
import { Defs } from "./Atmosphere";

/** Full-frame SVG world layer (1080x1920 coordinate space, overflow allowed for camera moves). */
export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", ...style }}>
    <Defs />
    {children}
  </svg>
);

/** Rule card chip shown under the headline ("RULE 01"). */
export { RuleChip } from "./RuleChip";
