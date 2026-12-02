import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, random } from "remotion";
import { bgA } from "../theme";

/** Film grain + vignette + faint scanlines for the eerie documentary look. */
export const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const ox = Math.floor(random(`gx${step}`) * 512), oy = Math.floor(random(`gy${step}`) * 512);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, bottom: 0, background: `radial-gradient(ellipse 80% 65% at 50% 45%, transparent 45%, ${bgA(0.7)} 100%)` }} />
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("noise.png")})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.05, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(9,10,15,0.18) 0px, rgba(9,10,15,0.18) 1px, transparent 1px, transparent 4px)", opacity: 0.22 }} />
      <Img src={staticFile("noise.png")} style={{ display: "none" }} />
    </AbsoluteFill>
  );
};
