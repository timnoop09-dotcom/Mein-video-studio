import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {ink} from '../theme';

type Props = {count?: number; seed?: string; speed?: number; len?: number; slant?: number; opacity?: number; width?: number; area?: [number, number, number, number]};

/** Falling rain streaks (SVG). */
export const Rain: React.FC<Props> = ({count = 120, seed = 'rain', speed = 60, len = 60, slant = 0.18, opacity = 0.25, width = 2, area = [0, 0, 1080, 1920]}) => {
  const f = useCurrentFrame();
  const [ax, ay, aw, ah] = area;
  return (
    <g>
      {new Array(count).fill(0).map((_, i) => {
        const z = 0.4 + random(`${seed}z${i}`) * 0.6;
        const x0 = ax + random(`${seed}x${i}`) * (aw + 200) - 100;
        const y = ay + ((random(`${seed}y${i}`) * ah + f * speed * z) % (ah + len)) - len;
        const x = x0 + (y - ay) * slant;
        return <line key={i} x1={x} y1={y} x2={x + len * z * slant} y2={y + len * z} stroke={ink(opacity * z)} strokeWidth={width * z} strokeLinecap="round" />;
      })}
    </g>
  );
};
