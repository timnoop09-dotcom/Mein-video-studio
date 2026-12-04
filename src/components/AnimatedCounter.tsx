import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {easeOut} from '../anim';

type Props = {
  from: number; to: number; start: number; end: number;
  prefix?: string; suffix?: string; decimals?: number;
} & React.SVGProps<SVGTextElement>;

/** Number that counts up/down with ease-out, rendered as SVG text. */
export const AnimatedCounter: React.FC<Props> = ({from, to, start, end, prefix = '', suffix = '', decimals = 0, ...rest}) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [start, end], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
  const s = v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
  return <text {...rest}>{prefix + s + suffix}</text>;
};
