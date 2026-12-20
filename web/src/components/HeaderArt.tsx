/* Approved header illustration: karst islets, junk, rice paddies and Hội An lanterns. */
export function HeaderArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 340" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Junco de velas rojas navegando entre los islotes kársticos de la bahía de Hạ Long, con una barca de remos, arrozales faroles de Hội An y una rama de mai en flor" fill="none" strokeLinecap="round" strokeLinejoin="round">
  {/* Sun and far ridges give depth behind the karst. */}
  <circle cx="630" cy="92" r="46" style={{fill: 'var(--primary)'}} opacity="0.14"/>
  <circle cx="630" cy="92" r="33" style={{stroke: 'var(--primary)'}} strokeWidth="1.25"/>
  <path d="M0 268 V214 C40 196 70 150 108 158 C140 164 150 208 184 210 C214 212 226 170 262 172 C300 174 318 232 372 226 C420 220 430 160 476 156 C520 152 530 214 580 222 C640 232 668 196 712 200 C760 204 790 236 850 226 C900 218 912 150 958 146 C1002 142 1012 206 1052 208 C1090 210 1104 164 1140 168 C1170 172 1180 196 1200 190 V268 Z" style={{fill: 'var(--relief-fill)'}} opacity="0.55"/>
  <g style={{stroke: 'var(--pine)'}} strokeWidth="1.25">
    <path d="M540 92 q9 -8 18 0 q9 -8 18 0 M580 68 q7 -6 14 0 q7 -6 14 0 M908 108 q7 -6 14 0 q7 -6 14 0"/>
  </g>
  {/* Mai blossom, the flower of Tết in the south. */}
  <g style={{stroke: 'var(--foreground)'}} strokeWidth="2">
    <path d="M0 40 C60 44 120 34 172 58 C212 76 250 72 292 92 M118 42 C140 24 168 22 196 14 M188 66 C196 90 214 104 236 112"/>
  </g>
  <g style={{fill: 'var(--highlight)', stroke: 'var(--foreground)'}} strokeWidth="1">
    {[[62, 42], [118, 42], [172, 58], [196, 14], [146, 26], [236, 112], [250, 76], [292, 92], [204, 96], [92, 30]].map(([cx, cy], i) => (
      <g key={i} transform={`translate(${cx} ${cy}) scale(${i % 3 === 0 ? 1.25 : 0.9}) rotate(${i * 23})`}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-6" rx="4.2" ry="5.6" transform={`rotate(${a})`}/>)}
        <circle r="2.4" style={{fill: 'var(--primary)', stroke: 'none'}}/>
      </g>
    ))}
  </g>
  <g style={{stroke: 'var(--pine)'}} strokeWidth="1" opacity="0.55">
    <path d="M250 252 C262 205 268 150 292 138 C312 130 318 170 330 172 C342 174 346 112 372 108 C398 106 400 160 414 190 C424 212 436 232 452 252"/>
    <path d="M520 252 C536 222 540 186 558 180 C576 176 580 204 592 208 C606 212 612 196 624 200 C640 208 646 236 660 252"/>
    <path d="M930 252 C944 214 950 176 968 168 C990 160 992 200 1006 204 C1022 208 1032 182 1050 190 C1070 202 1078 232 1094 252"/>
  </g>
  <g style={{stroke: 'var(--pine)', fill: 'var(--accent)'}} strokeWidth="1.5">
    <path d="M300 268 C316 236 318 190 340 176 C358 168 362 204 374 204 C388 204 390 172 408 170 C432 168 434 222 450 236 C462 246 476 254 490 268 Z"/>
    <path d="M990 268 C1006 244 1010 198 1032 186 C1056 176 1058 222 1074 226 C1090 230 1096 204 1116 210 C1140 220 1150 252 1170 268 Z"/>
    <path d="M880 268 C892 250 900 232 914 230 C930 228 934 256 950 268 Z"/>
  </g>
  <g style={{stroke: 'var(--pine)'}} strokeWidth="1.5">
    <path d="M318 222 q8 -6 14 2 M384 190 q10 -8 18 0 M1022 204 q8 -8 16 0 M1100 226 q8 -6 14 2"/>
  </g>
  <g style={{stroke: 'var(--pine)'}} strokeWidth="1.25">
    <path d="M0 268 H1200"/>
    <path d="M470 284 h90 M590 284 h36 M870 282 h60 M958 292 h110 M640 312 h70 M735 312 h170 M930 314 h40 M560 326 h44 M1080 310 h70"/>
  </g>
  <g className="junk">
    <path d="M706 270 L706 116" style={{stroke: 'var(--foreground)'}} strokeWidth="2"/>
    <path d="M790 272 L790 74" style={{stroke: 'var(--foreground)'}} strokeWidth="2"/>
    <path d="M858 268 L858 152" style={{stroke: 'var(--foreground)'}} strokeWidth="2"/>
    <path d="M704 128 C672 146 656 190 652 236 C672 228 690 232 706 240 Z" style={{fill: 'var(--primary)'}}/>
    <path d="M788 82 C742 104 722 168 718 238 C744 226 768 232 790 244 Z" style={{fill: 'var(--primary)'}}/>
    <path d="M856 162 C834 176 822 204 820 240 C834 234 848 236 858 242 Z" style={{fill: 'var(--primary)'}}/>
    <path d="M682 156 L706 164 M668 184 L706 196 M658 212 L706 220 M762 112 L790 122 M742 142 L790 156 M730 174 L790 190 M722 206 L790 220 M838 188 L858 196 M826 214 L858 222" style={{stroke: 'var(--background)'}} strokeWidth="1.5" opacity="0.8"/>
    <path d="M640 250 L668 258 L850 260 L884 244 C878 270 860 284 838 286 L690 286 C666 284 650 270 640 250 Z" style={{fill: 'var(--pine)'}}/>
    <path d="M668 270 H852" style={{stroke: 'var(--background)'}} strokeWidth="1.5"/>
    <path d="M790 74 l24 6 l-24 6" style={{stroke: 'var(--primary)'}} strokeWidth="1.5"/>
    <path d="M668 298 h180 M700 308 h24 M760 298 h0" style={{stroke: 'var(--pine)'}} strokeWidth="1.25"/>
  </g>
  <g>
    <path d="M462 296 C486 310 540 310 566 294 C548 299 480 300 462 296 Z" style={{fill: 'var(--foreground)'}}/>
    <path d="M522 297 L516 276 C512 270 504 272 503 280 L500 297 Z" style={{fill: 'var(--primary)'}}/>
    <path d="M492 270 L510 257 L528 270 C516 273 504 273 492 270 Z" style={{fill: 'var(--highlight)', stroke: 'var(--foreground)'}} strokeWidth="1.25"/>
    <path d="M514 282 L546 318" style={{stroke: 'var(--foreground)'}} strokeWidth="1.5"/>
    <path d="M452 310 h60 M534 320 h44" style={{stroke: 'var(--pine)'}} strokeWidth="1.25"/>
  </g>
  <g style={{stroke: 'var(--pine)'}} strokeWidth="1.25">
    <path d="M0 286 C90 270 170 268 262 282 C300 288 330 298 352 340"/>
    <path d="M0 302 C80 290 160 288 236 300 C268 306 292 318 306 340"/>
    <path d="M0 320 C70 310 140 308 200 320 C226 326 244 332 252 340"/>
    <path d="M40 281 l-4 -8 M40 281 l4 -8 M96 275 l-4 -8 M96 275 l4 -8 M152 274 l-4 -8 M152 274 l4 -8 M208 277 l-4 -8 M208 277 l4 -8 M62 295 l-4 -8 M62 295 l4 -8 M122 292 l-4 -8 M122 292 l4 -8 M182 294 l-4 -8 M182 294 l4 -8 M34 314 l-4 -8 M34 314 l4 -8 M92 311 l-4 -8 M92 311 l4 -8 M150 313 l-4 -8 M150 313 l4 -8"/>
  </g>
  <g transform="translate(-150 0)">
  <g style={{stroke: 'var(--foreground)'}} strokeWidth="1">
    <path d="M1046 0 V42 M1108 0 V76 M1162 0 V28"/>
    <path d="M1038 42 h16 M1100 76 h16 M1154 28 h16 M1038 90 h16 M1103 132 h10 M1154 70 h16" strokeWidth="2.5"/>
  </g>
  <g style={{fill: 'var(--primary)'}}>
    <path d="M1038 43 C1014 52 1014 80 1038 89 H1054 C1078 80 1078 52 1054 43 Z"/>
    <path d="M1100 77 C1094 90 1094 118 1103 131 H1113 C1122 118 1122 90 1116 77 Z"/>
    <path d="M1154 29 C1140 34 1134 44 1138 50 C1142 60 1148 66 1154 69 H1170 C1176 66 1182 60 1186 50 C1190 44 1184 34 1170 29 Z"/>
  </g>
  <g style={{stroke: 'var(--background)'}} strokeWidth="1" opacity="0.75">
    <path d="M1046 44 V88 M1038 46 C1028 58 1028 74 1038 86 M1054 46 C1064 58 1064 74 1054 86 M1108 79 V129 M1154 31 C1150 44 1150 56 1156 67 M1170 31 C1174 44 1174 56 1168 67"/>
  </g>
  <g style={{stroke: 'var(--primary)'}} strokeWidth="1.25">
    <path d="M1043 92 v20 M1046 92 v24 M1049 92 v20 M1106 134 v18 M1110 134 v18 M1159 72 v18 M1162 72 v22 M1165 72 v18"/>
  </g>
  </g>
</svg>
  );
}
