import type { WorthItem } from '../types';
import { productArt } from '../utils/productArt';

const ink = '#183f38';
const paper = '#fff4d9';
const lime = '#d6f471';
const orange = '#f18854';
const mint = '#78b6a1';
const blue = '#80b6cb';

const art = {
  gym: <g transform="rotate(-34 32 32)">
    <rect x="2" y="28" width="60" height="8" rx="3" fill={paper}/>
    {[false,true].map(flip => <g key={String(flip)} transform={flip ? 'translate(64 0) scale(-1 1)' : ''}>
      <rect x="6" y="19" width="8" height="26" rx="3" fill={lime}/>
      <rect x="13" y="12" width="11" height="40" rx="4" fill="#47756e"/>
      <path d="M17 17v17" stroke={paper}/>
    </g>)}
  </g>,
  headphones: <g transform="rotate(-19 32 32)">
    <path d="M7 38V29a25 25 0 1 1 50 0v9" fill="none" strokeWidth="7"/>
    <path d="M7 37V29a25 25 0 1 1 50 0v8" stroke={mint} strokeWidth="3" fill="none"/>
    {[false,true].map(flip => <g key={String(flip)} transform={flip ? 'translate(64 0) scale(-1 1)' : ''}>
      <rect x="4" y="31" width="17" height="24" rx="8" fill={mint}/>
      <rect x="16" y="28" width="9" height="30" rx="4" fill="#305c53"/>
      <path d="M9 43v-4l2-3" stroke={paper}/>
      <path d="M19 36v9" stroke={lime} strokeWidth="2"/>
    </g>)}
  </g>,
  buds: <g transform="rotate(-10 32 32)" fill={paper}>
    <rect x="8" y="11" width="48" height="42" rx="14" fill={mint}/>
    {[18,37].map(x => <g key={x}><rect x={x} y="19" width="9" height="27" rx="4"/><circle cx={x+4} cy="21" r="8"/><path d={`M${x+2} 20h4`}/></g>)}
    <path d="M7 32h50v10q0 14-14 14H21Q7 56 7 42Z"/><path d="M29 44h6"/>
  </g>,
  phone: <g transform="rotate(-14 32 32)">
    <rect x="14" y="4" width="36" height="56" rx="7" fill={blue}/>
    <path d="M16 35Q21 20 48 17V50Q48 58 41 58H21Q16 58 16 53" fill="#437c8e" stroke="none"/>
    <circle cx="36" cy="26" r="6" fill={lime} stroke="none"/>
    <path d="M16 45Q34 35 48 39V52Q48 58 42 58H22Q16 58 16 52Z" fill={ink}/>
    <path d="M27 10h10"/><path d="M27 53h10" stroke={paper}/>
  </g>,
  coffee: <g fill={paper}>
    <rect x="8" y="6" width="47" height="51" rx="6" fill={orange}/>
    <rect x="14" y="23" width="35" height="29" rx="3" fill="#72483a"/>
    <rect x="7" y="6" width="49" height="17" rx="5" fill={orange}/>
    <circle cx="19" cy="14" r="4"/><path d="M36 14h2m6 0h2"/>
    <path d="M24 23h15v6H24zM39 26h20M31 29v5"/>
    <path d="M36 39h6q6 7-5 8"/><path d="M20 37h19v5q0 10-10 10t-9-10Z"/>
    <rect x="6" y="52" width="50" height="6" rx="2"/>
  </g>,
  cup: <g transform="rotate(12 32 32)">
    <path d="M32 23V8l10-5" fill="none" strokeWidth="4"/>
    <path d="M15 21h34l-5 35q-1 4-5 4H25q-4 0-5-4Z" fill={mint}/>
    <path d="M17 31h30l-2 16H19Z" fill={paper}/>
    <ellipse cx="32" cy="39" rx="4" ry="5" fill="#805236" stroke="none" transform="rotate(32 32 39)"/>
    <rect x="12" y="15" width="40" height="8" rx="3" fill={lime}/>
  </g>,
  video: <g transform="rotate(8 32 32)">
    <path d="M21 54h22M32 44v10" strokeWidth="4"/>
    <rect x="4" y="10" width="56" height="36" rx="5" fill={orange}/>
    <path d="M27 19v18l15-9Z" fill={paper}/><path d="M10 40h43" strokeWidth="2"/><path d="M10 40h15" stroke={paper} strokeWidth="2"/>
  </g>,
  shoes: <g transform="rotate(-12 32 32)">
    <path d="M6 21q7 9 16 3l6-9 13 15q5 6 16 9l3 7H4Z" fill={orange}/>
    <path d="M5 32q12 0 19 10H5Z" fill={mint}/>
    <path d="M4 42q20-3 30 1t26 0v6q-1 5-11 5H9q-6 0-6-5Z" fill={paper}/>
    <path d="M26 26l5-4m0 9 5-4m0 9 5-4" stroke={paper}/>
    <path d="M12 53h8m15 0h9" strokeWidth="4"/>
  </g>,
  laptop: <g>
    <rect x="9" y="9" width="46" height="35" rx="4" fill={blue}/>
    <circle cx="39" cy="22" r="6" fill={lime} stroke="none"/>
    <path d="M11 35l13-12 11 11 6-5 12 8v6H11Z" fill="#477d77" stroke="none"/>
    <path d="M9 43h46l7 9-3 3H5l-3-3Z" fill={paper}/><path d="M26 49h12"/>
  </g>,
  tablet: <g transform="rotate(11 32 32)">
    <rect x="8" y="6" width="42" height="52" rx="5" fill={blue}/>
    <path d="M17 33q7-23 10-3t13-7" fill="none" stroke={paper} strokeWidth="4"/>
    <path d="M55 12h5v34l-3 7-2-7Z" fill={orange}/><path d="M26 52h5"/>
  </g>,
  watch: <g transform="rotate(16 32 32)">
    <rect x="21" y="3" width="22" height="58" rx="5" fill={orange}/>
    <rect x="13" y="14" width="38" height="36" rx="10" fill={ink}/>
    <circle cx="32" cy="32" r="14" fill={lime}/><path d="M32 23v10l7 3M54 26v5"/>
  </g>,
  camera: <g transform="rotate(-9 32 32)">
    <path d="M7 18h12l5-8h15l5 8h13q4 0 4 5v25q0 5-5 5H8q-5 0-5-5V23q0-5 4-5Z" fill={paper}/>
    <path d="M4 27h56v18H4Z" fill={mint}/>
    <circle cx="32" cy="35" r="14" fill={blue}/><circle cx="32" cy="35" r="8" fill={ink}/><circle cx="29" cy="32" r="3" fill={paper} stroke="none"/><path d="M10 13h5"/>
  </g>,
  book: <g transform="rotate(-12 32 32)">
    <rect x="12" y="8" width="40" height="49" rx="5" fill={paper}/>
    <path d="M12 52V12q0-6 6-6h34v41H18q-6 0-6 5Z" fill={mint}/>
    <path d="M20 7v39M27 20h17m-17 7h11"/><path d="M37 47v13l5-3 5 3V47" fill={orange}/>
  </g>,
  music: <g fill={orange}><circle cx="32" cy="32" r="27" fill="#315956"/><circle cx="32" cy="32" r="18" fill={lime}/><circle cx="32" cy="32" r="4" fill={paper}/><path d="M8 25q3-9 12-13m27 38 6-7" stroke={paper}/></g>,
  ticket: <g transform="rotate(-19 32 32)">
    <path d="M5 15h54v11a6 6 0 0 0 0 12v11H5V38a6 6 0 0 0 0-12Z" fill={orange}/>
    <path d="M43 16v32" strokeDasharray="3 5"/><path d="M16 31l7 7 11-13" fill="none" stroke={paper} strokeWidth="4"/>
  </g>,
  calendar: <g><rect x="7" y="10" width="50" height="46" rx="7" fill={paper}/><path d="M8 23V12h48v11Z" fill={mint}/><path d="M19 6v11m26-11v11M23 38l7 7 12-14" strokeWidth="4" fill="none"/></g>,
  box: <g><path d="M6 18 32 6l26 12v28L32 59 6 46Z" fill="#ecaf69"/><path d="M6 18l26 12 26-12M32 30v29" fill="none"/><path d="M15 14l25 12v11l8-4V22L23 10Z" fill={paper}/></g>,
};

export function ItemArt({ item }: { item: Pick<WorthItem, 'name' | 'category'> }) {
  return <svg className="item-art" viewBox="0 0 64 64" aria-hidden="true"
    stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
    {art[productArt(item)]}
  </svg>;
}
