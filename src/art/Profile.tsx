import React from 'react';
import {useCurrentFrame} from 'remotion';
import {flicker, noise1} from '../anim';
import {SIL, ink} from '../theme';

type Props = {p: string; x?: number; y?: number; s?: number; look?: number; light?: number; blink?: number[]};

const HEAD =
  'M 430 905 C 450 830, 560 800, 625 838 C 662 862, 672 905, 668 945 L 676 965 ' +
  'C 690 990, 704 1005, 702 1014 C 700 1022, 688 1024, 678 1026 C 682 1036, 688 1044, 682 1050 ' +
  'C 686 1058, 682 1066, 676 1070 C 682 1082, 684 1096, 672 1106 C 656 1118, 636 1124, 622 1130 ' +
  'L 624 1190 C 660 1230, 760 1260, 800 1330 L 830 1980 L 230 1980 L 260 1330 ' +
  'C 300 1270, 420 1230, 450 1180 C 440 1140, 410 1080, 412 1020 C 412 960, 418 930, 430 905 Z';
const FRONT =
  'M 625 838 C 662 862, 672 905, 668 945 L 676 965 C 690 990, 704 1005, 702 1014 C 700 1022, 688 1024, 678 1026 ' +
  'C 682 1036, 688 1044, 682 1050 C 686 1058, 682 1066, 676 1070 C 682 1082, 684 1096, 672 1106 C 656 1118, 636 1124, 622 1130';

/** Person in profile (facing right), lit from below by the phone. Breathes, blinks, eyes shift. */
export const Profile: React.FC<Props> = ({p, x = 0, y = 0, s = 1, look = 0, light = 1, blink = []}) => {
  const f = useCurrentFrame();
  const breathe = Math.sin(f / 22) * 4;
  const fl = flicker('face', f, 0.12) * light;
  const closed = blink.some((b) => f >= b && f < b + 4);
  const px = 652 + look * 6 + noise1('eye', f / 9) * 1.2;
  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${s})`}>
      <path d={HEAD} fill={SIL} />
      {/* hair */}
      <path d="M 430 905 C 450 830, 560 800, 625 838 C 640 846, 646 860, 640 872 C 600 856, 540 860, 500 900 C 470 930, 450 980, 440 1040 C 420 1000, 418 940, 430 905 Z" fill="#000" />
      {/* ear */}
      <path d="M 520 985 C 506 965, 482 972, 486 1000 C 488 1024, 504 1036, 520 1030" fill="none" stroke={ink(0.08)} strokeWidth={4} />
      {/* rim light along forehead, nose, lips, chin */}
      <path d={FRONT} stroke={ink(0.75 * fl)} strokeWidth={3.5} fill="none" strokeLinejoin="round" />
      <path d={FRONT} stroke={ink(0.4 * fl)} strokeWidth={16} fill="none" filter={`url(#${p}-blur12)`} />
      {/* under-light on chin / jaw */}
      <path d="M 672 1106 C 656 1118, 636 1124, 622 1130 L 610 1140" stroke={ink(0.5 * fl)} strokeWidth={5} fill="none" filter={`url(#${p}-blur4)`} />
      {/* brow */}
      <path d="M 628 942 Q 648 934 668 944" stroke={ink(0.22 * fl)} strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* eye */}
      {closed ? (
        <path d="M 636 968 Q 650 972 664 966" stroke={ink(0.5)} strokeWidth={2.5} fill="none" />
      ) : (
        <g>
          <path d="M 636 966 Q 652 956 666 965 Q 652 974 636 966 Z" fill={ink(0.7 * fl)} />
          <circle cx={px} cy={966} r={5} fill={SIL} />
          <circle cx={px + 2} cy={964} r={1.6} fill={ink(0.95)} />
        </g>
      )}
      {/* collar */}
      <path d="M 624 1190 C 660 1230, 700 1250, 720 1262 L 690 1300 C 660 1270, 630 1240, 610 1210 Z" fill="#0C0E13" />
      <path d="M 624 1190 C 660 1230, 760 1260, 800 1330" stroke={ink(0.25 * fl)} strokeWidth={3} fill="none" />
    </g>
  );
};
