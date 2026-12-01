import React from 'react';
/** Right-facing head profile (same character as the montage close-up), drawn in a 1080x1920 space. */
export const Face: React.FC<{ rim: string; fill?: string; collar: 'hood' | 'jacket'; t: number; eyeGlint?: number; under?: string; underOpacity?: number }> = ({ rim, collar, t, eyeGlint = 0.9, under, underOpacity = 0 }) => (
  <g>
    <defs>
      <linearGradient id="skin5" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#1c110c" /><stop offset="0.7" stopColor="#3d2519" /><stop offset="1" stopColor="#6e4229" />
      </linearGradient>
      <linearGradient id="under5" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={under ?? '#000'} stopOpacity={1} /><stop offset="0.6" stopColor={under ?? '#000'} stopOpacity={0} />
      </linearGradient>
    </defs>
    {collar === 'hood' && <path d="M150,520 Q170,260 470,240 Q700,240 760,420 L700,470 Q560,330 380,400 Q260,470 250,900 L260,1500 L60,1500 Q80,800 150,520 Z" fill="#2f3237" />}
    <path id="facepath" d="M300,560 Q330,380 520,370 Q700,372 742,520 Q752,600 748,640 L800,760 Q808,780 786,790 L756,796 Q764,830 756,850 Q770,870 756,890 Q740,900 742,930 Q736,990 680,1000 Q620,1004 590,1040 L580,1180 L330,1180 Q300,1000 300,860 Z" fill="url(#skin5)" />
    {under && <path d="M300,560 Q330,380 520,370 Q700,372 742,520 Q752,600 748,640 L800,760 Q808,780 786,790 L756,796 Q764,830 756,850 Q770,870 756,890 Q740,900 742,930 Q736,990 680,1000 Q620,1004 590,1040 L580,1180 L330,1180 Q300,1000 300,860 Z" fill="url(#under5)" opacity={underOpacity} style={{ mixBlendMode: 'screen' }} />}
    <path d="M300,600 Q310,380 520,366 Q690,368 735,500 Q640,430 470,460 Q360,490 330,640 Z" fill="#0d0907" />
    <ellipse cx={440} cy={720} rx={40} ry={62} fill="#2a1912" />
    <path d="M660,640 Q700,628 730,640" stroke="#0d0907" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M680,690 Q705,682 726,690" stroke="#0a0605" strokeWidth={7} fill="none" />
    <circle cx={712} cy={690} r={4} fill="#f2d2a8" opacity={eyeGlint} />
    <path d="M520,370 Q700,372 742,520 Q752,600 748,640 L800,760 Q808,780 786,790 L756,796 Q764,830 756,850 Q770,870 756,890 Q740,900 742,930 Q736,990 680,1000" stroke={rim} strokeWidth={7} fill="none" opacity={0.85} style={{ filter: 'blur(2px)' }} />
    {collar === 'jacket' ? (
      <g>
        <path d="M200,1120 Q420,1050 660,1090 Q880,1140 960,1420 L1000,1920 L80,1920 Q100,1320 200,1120 Z" fill="#14233f" />
        <path d="M330,1100 L420,1260 L560,1080" stroke="#0c1628" strokeWidth={30} fill="none" />
        <path d="M200,1120 Q420,1050 660,1090" stroke="#d9ad45" strokeWidth={6} fill="none" opacity={0.85} />
        <path d="M660,1090 Q880,1140 960,1420" stroke={rim} strokeWidth={5} fill="none" opacity={0.6} style={{ filter: 'blur(2px)' }} />
      </g>
    ) : (
      <path d="M240,1100 Q420,1040 640,1080 Q860,1130 940,1400 L980,1920 L100,1920 Q120,1300 240,1100 Z" fill="#33363c" />
    )}
  </g>
);
