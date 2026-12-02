import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { EPISODES } from "./lib/episode";

export const RemotionRoot: React.FC = () => (
  <>
    {Object.values(EPISODES).map((ep) => (
      <Composition
        key={ep.id}
        id={ep.compId}
        component={Video}
        defaultProps={{ episode: ep.id }}
        durationInFrames={ep.timing.totalFrames}
        fps={ep.timing.fps}
        width={ep.script.width}
        height={ep.script.height}
      />
    ))}
  </>
);
