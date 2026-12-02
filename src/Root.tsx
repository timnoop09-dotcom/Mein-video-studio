import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import timing from "./data/timing.json";
import script from "./data/script.json";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Lanternwake"
      component={Video}
      durationInFrames={timing.totalFrames}
      fps={timing.fps}
      width={script.width}
      height={script.height}
    />
  </>
);
