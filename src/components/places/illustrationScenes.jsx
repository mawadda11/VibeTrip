/**
 * Simple background drawings for places without a photo, one per kind of place.
 * Each scene is a few flat shapes on a 400 x 200 canvas. They are drawn in the mood's text
 * color ("currentColor") at low opacity, so the brand colors always match.
 */
const LIGHT = 0.1;
const MEDIUM = 0.18;
const STRONG = 0.28;

/** Draws the same shape at several x positions. */
const repeat = (positions, draw) => positions.map((x) => <g key={x}>{draw(x)}</g>);

const ground = <rect x="0" y="172" width="400" height="28" opacity={MEDIUM} />;

const tree = (x, height = 60) => (
  <>
    <rect x={x - 3} y={172 - height / 2} width="6" height={height / 2} opacity={STRONG} />
    <ellipse cx={x} cy={172 - height * 0.7} rx={height * 0.36} ry={height * 0.45} opacity={MEDIUM} />
  </>
);

const palm = (x, top = 92) => (
  <g opacity={STRONG} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
    <path d={`M${x} 174 Q${x + 8} 130 ${x} ${top}`} />
    <path d={`M${x} ${top} q-18 -14 -34 4 M${x} ${top} q18 -14 34 4 M${x} ${top} q-10 -22 -26 -18 M${x} ${top} q10 -22 26 -18`} />
  </g>
);

/** Row of fort battlements. */
const battlements = (x, y, count) =>
  Array.from({ length: count }, (_, index) => <rect key={index} x={x + index * 16} y={y} width="9" height="10" />);

export const SCENES = {
  park: (
    <>
      <circle cx="330" cy="48" r="20" opacity={LIGHT} />
      <path d="M0 172 Q110 112 230 160 T400 140 V200 H0Z" opacity={LIGHT} />
      {ground}
      {tree(46, 84)}
      {tree(98, 58)}
      {tree(306, 66)}
      {tree(358, 92)}
    </>
  ),
  hills: (
    <>
      <circle cx="84" cy="50" r="20" opacity={LIGHT} />
      <path d="M0 150 Q90 80 190 138 T400 108 V200 H0Z" opacity={LIGHT} />
      <path d="M0 178 Q120 124 240 170 T400 152 V200 H0Z" opacity={MEDIUM} />
      {tree(340, 50)}
      {tree(60, 44)}
    </>
  ),
  water: (
    <>
      <circle cx="318" cy="58" r="26" opacity={LIGHT} />
      <path d="M0 134 q25 -14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V200 H0Z" opacity={LIGHT} />
      <path d="M-20 154 q25 -14 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V200 H-20Z" opacity={MEDIUM} />
      <path d="M0 178 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V200 H0Z" opacity={MEDIUM} />
      <path d="M70 130 l30 -56 v56Z M62 134 h52 l-9 14 h-34Z" opacity={STRONG} />
    </>
  ),
  mountains: (
    <>
      <circle cx="70" cy="46" r="18" opacity={LIGHT} />
      <path d="M-20 200 L90 70 L170 160 L270 46 L420 200Z" opacity={LIGHT} />
      <path d="M-20 200 L60 128 L130 182 L214 112 L300 180 L360 138 L430 200Z" opacity={MEDIUM} />
      <path d="M270 46 l26 27 -14 8 -12 -10 -12 12 -9 -8Z" opacity={STRONG} />
    </>
  ),
  camp: (
    <>
      <circle cx="322" cy="46" r="16" opacity={MEDIUM} />
      {repeat([40, 110, 180, 256], (x) => <circle cx={x} cy={36 + (x % 5) * 8} r="2.5" opacity={STRONG} />)}
      <path d="M0 160 Q100 118 220 156 T400 136 V200 H0Z" opacity={LIGHT} />
      <path d="M46 178 L96 104 L146 178Z" opacity={MEDIUM} />
      <path d="M82 178 L96 138 L110 178Z" opacity={STRONG} />
      <path d="M276 178 L322 116 L368 178Z" opacity={MEDIUM} />
      <path d="M0 176 H400 V200 H0Z" opacity={MEDIUM} />
    </>
  ),
  fort: (
    <>
      <path d="M0 176 Q200 150 400 176 V200 H0Z" opacity={LIGHT} />
      <g opacity={MEDIUM}>
        <path d="M34 176 L44 78 H92 L102 176Z" />
        {battlements(44, 68, 3)}
        <path d="M298 176 L308 78 H356 L366 176Z" />
        {battlements(308, 68, 3)}
        <rect x="100" y="116" width="200" height="60" />
        {battlements(102, 106, 13)}
      </g>
      <path d="M62 176 v-30 a7 7 0 0 1 14 0 v30Z M326 176 v-30 a7 7 0 0 1 14 0 v30Z" opacity={STRONG} />
      {ground}
    </>
  ),
  arches: (
    <>
      <path
        d="M20 172 V70 H380 V172 H340 V128 a30 30 0 0 0 -60 0 V172 H240 V118 a40 40 0 0 0 -80 0 V172 H120 V128 a30 30 0 0 0 -60 0 V172Z"
        opacity={MEDIUM}
      />
      <g opacity={MEDIUM}>{battlements(24, 60, 23)}</g>
      {ground}
    </>
  ),
  ruins: (
    <>
      <circle cx="334" cy="50" r="20" opacity={LIGHT} />
      {repeat([44, 92, 300], (x) => (
        <g opacity={MEDIUM}>
          <rect x={x} y="82" width="18" height="90" />
          <rect x={x - 6} y="74" width="30" height="9" />
        </g>
      ))}
      <path d="M36 60 H118 V74 H36Z" opacity={STRONG} />
      <path d="M344 172 v-46 l8 6 6 -8 6 10 v38Z M130 172 v-22 h26 v22Z M250 172 v-14 h30 v14Z" opacity={MEDIUM} />
      {ground}
    </>
  ),
  monument: (
    <>
      <path d="M0 172 Q200 140 400 172Z" opacity={LIGHT} />
      <path d="M66 160 L74 62 L80 50 L86 62 L94 160Z" opacity={MEDIUM} />
      <path d="M50 160 H110 V172 H50Z" opacity={STRONG} />
      {tree(310, 58)}
      {tree(356, 78)}
      {ground}
    </>
  ),
  museum: (
    <>
      <path d="M40 84 L200 26 L360 84Z" opacity={MEDIUM} />
      <rect x="48" y="84" width="304" height="12" opacity={STRONG} />
      {repeat([62, 106, 150, 230, 274, 318], (x) => <rect x={x} y="100" width="20" height="60" opacity={MEDIUM} />)}
      <path d="M36 160 H364 V172 H36Z" opacity={STRONG} />
      {ground}
    </>
  ),
  gallery: (
    <>
      <g opacity={MEDIUM}>
        <path d="M34 40 H124 V120 H34Z M44 50 V110 H114 V50Z" fillRule="evenodd" />
        <path d="M284 36 H366 V128 H284Z M294 46 V118 H356 V46Z" fillRule="evenodd" />
      </g>
      <path d="M44 110 l24 -34 18 22 10 -12 18 24Z" opacity={STRONG} />
      <circle cx="325" cy="78" r="18" opacity={STRONG} />
      {ground}
    </>
  ),
  stage: (
    <>
      <path d="M0 0 H400 V26 Q360 46 320 26 Q280 46 240 26 Q200 46 160 26 Q120 46 80 26 Q40 46 0 26Z" opacity={MEDIUM} />
      <path d="M0 20 H76 Q74 110 26 172 H0Z M400 20 H324 Q326 110 374 172 H400Z" opacity={MEDIUM} />
      <path d="M150 40 L96 172 H304 L250 40Z" opacity={LIGHT} />
      {ground}
    </>
  ),
  cinema: (
    <>
      <path d="M0 0 H400 V200 H0Z" opacity={LIGHT} />
      <rect x="62" y="20" width="276" height="112" rx="6" opacity={LIGHT} />
      <path d="M62 20 H338 V132 H62Z M68 26 V126 H332 V26Z" fillRule="evenodd" opacity={MEDIUM} />
      {repeat([12, 60, 108, 156, 204, 252, 300, 348], (x) => (
        <path d={`M${x} 200 v-26 a10 10 0 0 1 10 -10 h20 a10 10 0 0 1 10 10 v26Z`} opacity={STRONG} />
      ))}
    </>
  ),
  bowling: (
    <>
      <path d="M150 60 H250 L370 200 H30Z" opacity={LIGHT} />
      <path d="M150 60 L30 200 H54 L158 60Z M250 60 L370 200 H346 L242 60Z" opacity={MEDIUM} />
      {repeat([62, 92, 308, 338], (x) => (
        <path
          d={`M${x} 60 a7 7 0 0 1 14 0 c0 8 -3 10 -2 18 c1 8 7 12 7 28 c0 10 -3 14 -5 20 h-14 c-2 -6 -5 -10 -5 -20 c0 -16 6 -20 7 -28 c1 -8 -2 -10 -2 -18Z`}
          opacity={MEDIUM}
        />
      ))}
    </>
  ),
  arcade: (
    <>
      {repeat([32, 98, 254, 320], (x) => (
        <g>
          <path d={`M${x} 172 V66 q0 -12 12 -12 h24 q12 0 12 12 V172Z`} opacity={MEDIUM} />
          <rect x={x + 8} y="70" width="32" height="28" rx="3" opacity={STRONG} />
          <path d={`M${x + 4} 112 h40 v10 h-40Z`} opacity={STRONG} />
        </g>
      ))}
      {ground}
    </>
  ),
  rides: (
    <>
      <g fill="none" stroke="currentColor" strokeWidth="5" opacity={MEDIUM}>
        <circle cx="84" cy="92" r="58" />
        <path d="M84 34 V150 M26 92 H142 M43 51 L125 133 M125 51 L43 133 M84 92 L56 172 M84 92 L112 172" />
        <path d="M210 172 C250 172 250 70 286 70 S318 172 346 150 S376 96 410 100" strokeWidth="6" />
        <path d="M262 104 V172 M286 72 V172 M310 120 V172 M346 152 V172 M376 112 V172" strokeWidth="3" />
      </g>
      {ground}
    </>
  ),
  stadium: (
    <>
      <path d="M24 172 Q18 92 70 88 Q200 64 330 88 Q382 92 376 172Z" opacity={LIGHT} />
      <path d="M40 120 Q200 84 360 120 V136 Q200 100 40 136Z M40 146 Q200 112 360 146 V160 Q200 128 40 160Z" opacity={MEDIUM} />
      <path d="M52 92 V34 H46 V24 H74 V34 H60 V90Z M348 92 V34 H354 V24 H326 V34 H340 V90Z" opacity={STRONG} />
      {ground}
    </>
  ),
  pitch: (
    <>
      <path d="M70 70 H330 L400 200 H0Z" opacity={LIGHT} />
      <g fill="none" stroke="currentColor" strokeWidth="4" opacity={MEDIUM}>
        <path d="M82 80 H318 L380 194 H20Z M50 137 H350" />
        <ellipse cx="200" cy="137" rx="52" ry="24" />
        <path d="M160 80 V52 H240 V80 M180 52 V80 M200 52 V80 M220 52 V80 M160 66 H240" strokeWidth="3" />
      </g>
    </>
  ),
  gym: (
    <>
      {repeat([26, 280], (x) => (
        <g opacity={MEDIUM}>
          <rect x={x} y="52" width="94" height="7" rx="3" />
          <rect x={x} y="96" width="94" height="7" rx="3" />
          <path d={`M${x + 8} 59 v113 h6 v-113Z M${x + 80} 59 v113 h6 v-113Z`} />
        </g>
      ))}
      {repeat([44, 74, 298, 328], (x) => (
        <path d={`M${x} 34 h7 v18 h-7Z M${x + 20} 34 h7 v18 h-7Z M${x + 7} 41 h13 v4 h-13Z M${x} 78 h7 v18 h-7Z M${x + 20} 78 h7 v18 h-7Z M${x + 7} 85 h13 v4 h-13Z`} opacity={STRONG} />
      ))}
      {ground}
    </>
  ),
  cafe: (
    <>
      <path d="M20 46 H380 V72 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0 q-18 18 -36 0Z" opacity={MEDIUM} />
      <path d="M30 82 H370 V172 H30Z" opacity={LIGHT} />
      {repeat([66, 310], (x) => (
        <g opacity={STRONG}>
          <rect x={x - 26} y="126" width="52" height="5" rx="2" />
          <rect x={x - 2} y="131" width="4" height="41" />
          <path d={`M${x - 8} 114 h14 v5 a7 7 0 0 1 -14 0Z`} />
        </g>
      ))}
      {ground}
    </>
  ),
  restaurant: (
    <>
      {repeat([76, 324], (x) => (
        <g>
          <path d={`M${x - 1.5} 0 h3 v34 h-3Z M${x - 24} 56 a24 24 0 0 1 48 0Z`} opacity={STRONG} />
          <path d={`M${x - 24} 56 h48 l26 88 h-100Z`} opacity={LIGHT} />
          <ellipse cx={x} cy="146" rx="60" ry="9" opacity={MEDIUM} />
          <path d={`M${x - 4} 150 h8 v22 h-8Z`} opacity={MEDIUM} />
          <path d={`M${x - 22} 138 a22 16 0 0 1 44 0Z`} opacity={STRONG} />
        </g>
      ))}
      {ground}
    </>
  ),
  mall: (
    <>
      <path d="M16 60 H384 V172 H16Z" opacity={LIGHT} />
      <path d="M16 46 H384 V62 H16Z" opacity={MEDIUM} />
      {repeat([32, 94, 246, 308], (x) => (
        <g>
          <path d={`M${x} 82 h52 v14 q-6.5 8 -13 0 q-6.5 8 -13 0 q-6.5 8 -13 0 q-6.5 8 -13 0Z`} opacity={STRONG} />
          <path d={`M${x + 4} 106 h26 v46 h-26Z M${x + 36} 106 h12 v66 h-12Z`} opacity={MEDIUM} />
        </g>
      ))}
      {ground}
    </>
  ),
  sky: (
    <>
      <path d="M40 66 a16 16 0 0 1 30 -8 a14 14 0 0 1 24 8 a12 12 0 0 1 0 22 H44 a11 11 0 0 1 -4 -22Z" opacity={LIGHT} />
      <path d="M296 44 a16 16 0 0 1 30 -8 a14 14 0 0 1 24 8 a12 12 0 0 1 0 22 H300 a11 11 0 0 1 -4 -22Z" opacity={LIGHT} />
      <path d="M0 172 H70 V150 a40 30 0 0 1 80 0 V172 H330 V120 h-8 v-14 h36 v14 h-8 V172 H400 V200 H0Z" opacity={MEDIUM} />
      <path d="M20 184 H80 V188 H20Z M120 184 H180 V188 H120Z M220 184 H280 V188 H220Z M320 184 H380 V188 H320Z" opacity={STRONG} />
    </>
  ),
  skyline: (
    <>
      <circle cx="196" cy="50" r="22" opacity={LIGHT} />
      <path d="M0 172 V104 H36 V74 H74 V120 H104 V92 H138 V172Z M262 172 V98 H296 V62 H330 V112 H362 V84 H400 V172Z" opacity={LIGHT} />
      <path d="M18 172 V128 H62 V172Z M84 172 V140 H128 V172Z M276 172 V132 H318 V172Z M340 172 V124 H384 V172Z" opacity={MEDIUM} />
      {ground}
      {palm(156, 116)}
      {palm(250, 108)}
    </>
  ),
};
