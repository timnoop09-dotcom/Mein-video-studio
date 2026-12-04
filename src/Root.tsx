import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { TIMING } from "./lib/timing";

export const RemotionRoot: React.FC = () => (
  <Composition id="TenMinutesOrTenYears" component={Video} durationInFrames={TIMING.totalFrames} fps={TIMING.fps} width={1080} height={1920} />
);
