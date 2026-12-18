import { useState } from 'react';
import type { WorthItem } from '../types';
import { productArt } from '../utils/productArt';

const ink = 'var(--art-ink, #183f38)';
const paper = '#f8f3df';
const steel = '#a8bab3';
const pine = 'var(--art-pine, #317462)';
const clay = '#d35a31';
const gold = '#ebba60';
const orange = '#ea8050';
const blue = '#98c2c1';

const art = {
  gym: <g stroke="none" transform="rotate(-32 32 32)">
    <path fill={steel} d="M2 27H62V37H2Z"/><path fill={ink} d="M2 33H62V37H2Z"/>
    {[false,true].map(flip => <g key={String(flip)} transform={flip ? 'translate(64 0) scale(-1 1)' : ''}>
      <rect x="10" y="11" width="15" height="42" rx="5" fill={ink}/>
      <rect x="10" y="11" width="9" height="40" rx="4" fill={pine}/>
      <rect x="5" y="17" width="7" height="30" rx="3" fill={ink}/>
      <path d="M8 21v16" stroke={steel} strokeWidth="2"/><path d="M15 15v31" stroke={orange} strokeWidth="2"/>
    </g>)}
  </g>,
  headphones: <g stroke="none" transform="rotate(-18 32 32)">
    <path d="M7 41V28C7-3 56-4 56 28V42" fill="none" stroke={ink} strokeWidth="6"/>
    <path d="M7 33C3-6 58-6 56 31" fill="none" stroke={steel} strokeWidth="2"/>
    <path d="M14 14Q30-4 49 13" stroke={pine} strokeWidth="8" fill="none"/>
    {[false,true].map(flip => <g key={String(flip)} transform={flip ? 'translate(64 0) scale(-1 1)' : ''}>
      <rect x="7" y="30" width="18" height="28" rx="8" fill={ink}/>
      <rect x="3" y="31" width="14" height="25" rx="7" fill={steel}/>
      <ellipse cx="8" cy="43" rx="6" ry="11" fill={pine}/>
      <path d="M9 24L8 42" stroke={ink} strokeWidth="4"/>
      <circle cx="8" cy="42" r="2" fill={orange}/>
      <path d="M20 35v16" stroke={pine} strokeWidth="1.4"/>
    </g>)}
  </g>,
  buds: <g transform="rotate(-10 32 32)" fill={paper}>
    <rect x="8" y="11" width="48" height="42" rx="14" fill={steel}/>
    {[18,37].map(x => <g key={x}><rect x={x} y="19" width="9" height="27" rx="4"/><circle cx={x+4} cy="21" r="8"/><path d={`M${x+2} 20h4`}/></g>)}
    <path d="M7 32h50v10q0 14-14 14H21Q7 56 7 42Z"/><path d="M29 44h6"/>
  </g>,
  phone: <g transform="rotate(-13 32 32)" stroke="none">
    <rect x="14" y="3" width="36" height="58" rx="7" fill={ink}/>
    <rect x="17" y="6" width="30" height="52" rx="5" fill={blue}/>
    <circle cx="35" cy="24" r="8" fill={paper}/>
    <path d="M17 42L29 20 39 34 47 29V52H17Z" fill={pine}/>
    <path d="M17 39L26 44 47 32V53Q47 58 42 58H22Q17 58 17 53Z" fill={ink}/>
    <path d="M28 9h8" stroke={ink}/><path d="M28 54h8" stroke={paper} strokeWidth="1.5"/>
  </g>,
  coffee: <g stroke="none">
    <path fill={ink} d="M7 8H49L55 12V58H7Z"/>
    <path fill={pine} d="M7 10H15V54H7ZM43 10H49V54H43Z"/>
    <rect x="5" y="8" width="45" height="18" rx="3" fill={clay}/>
    <path d="M9 11H45" stroke={orange} strokeWidth="2"/>
    <circle cx="17" cy="18" r="6" fill={paper}/><path d="M17 19l3-4" stroke={ink} strokeWidth="1.7"/>
    <path d="M32 17h2m5 0h2" stroke={paper} strokeWidth="3"/>
    <path fill={steel} d="M19 26H37V32H30V35H26V32H19Z"/>
    <path d="M37 29H60" stroke={ink} strokeWidth="5"/><path d="M36 29H46" stroke={steel}/>
    <path d="M33 41h6q5 6-5 7" stroke={paper} fill="none"/>
    <path d="M18 39H36Q36 52 27 52T18 39Z" fill={paper}/>
    <rect x="5" y="52" width="46" height="5" fill={steel}/><path d="M8 55H45" stroke={paper} strokeWidth="1"/>
  </g>,
  cup: <g transform="rotate(10 32 32)" stroke="none">
    <path d="M32 23V8l10-5" fill="none" stroke={ink} strokeWidth="4"/>
    <path d="M15 21H49L44 56Q43 60 39 60H25Q21 60 20 56Z" fill={pine}/>
    <path d="M39 22H49L44 56Q43 60 39 60H35Z" fill={ink}/>
    <path d="M16 29H48L45 46H19Z" fill={paper}/>
    <path d="M24 33L32 43 41 33 32 38Z" fill={clay}/>
    <rect x="12" y="15" width="40" height="8" rx="2" fill={ink}/><path d="M16 17H41" stroke={steel} strokeWidth="1.5"/>
  </g>,
  video: <g stroke="none">
    <path d="M17 43L11 54H16L23 43M46 43L53 54H48L41 43" fill={ink}/>
    <rect x="2" y="10" width="60" height="38" rx="4" fill={ink}/>
    <rect x="5" y="13" width="54" height="31" rx="2" fill={clay}/>
    <path d="M5 35L35 13H55L13 44H5Z" fill={orange}/>
    <path d="M27 19v17l14-8Z" fill={paper}/><path d="M10 40h43" stroke={ink} strokeWidth="1.5"/><path d="M10 40h15" stroke={paper} strokeWidth="1.5"/>
  </g>,
  shoes: <g stroke="none" transform="rotate(-10 32 32)">
    <path fill={ink} d="M2 41L61 39Q60 51 38 51H7L3 49Z"/>
    <path fill="#dacfb3" d="M3 34L60 37 62 41Q54 49 35 48L5 47Q2 46 2 42Z"/>
    <path fill={paper} d="M3 36L60 37 61 41Q44 46 31 43T3 43Z"/>
    <path fill={pine} d="M5 38L6 19 10 18Q19 29 23 22L28 12 36 23Q42 31 56 33L61 39Q45 44 29 39T5 38Z"/>
    <path fill={ink} d="M6 19L9 20 9 11 6 12ZM9 20Q20 25 24 17L32 26Q15 30 9 20ZM5 28L18 31 23 37 4 38Z"/>
    <path fill={clay} d="M4 33L15 34 19 38H4ZM39 40L48 32Q59 32 61 39Q52 42 39 40Z"/>
    <path fill={paper} d="M13 25L24 36 43 29 25 31Z"/>
    <path d="M25 21l5-3m-1 6 5-3m-1 6 5-3" stroke={paper} strokeWidth="2"/>
    <path d="M9 46h6m4 0h4m21 0 5-1" stroke={pine} strokeWidth="1.5"/>
  </g>,
  laptop: <g stroke="none">
    <rect x="7" y="9" width="50" height="36" rx="3" fill={ink}/>
    <path d="M10 12H54V41H10Z" fill={blue}/>
    <circle cx="40" cy="23" r="7" fill={paper}/>
    <path d="M10 37L23 19 41 41H10Z" fill={pine}/>
    <path d="M23 41L48 24 54 33V41Z" fill={ink}/>
    <path d="M7 44H57L63 53H1Z" fill={steel}/><path d="M1 53H63L60 56H4Z" fill={ink}/>
    <path d="M11 46H53L55 49H9Z" fill={pine}/><path d="M27 51H37" stroke={paper} strokeWidth="1.5"/>
  </g>,
  tablet: <g transform="rotate(11 32 32)">
    <rect x="8" y="6" width="42" height="52" rx="5" fill={blue}/>
    <path d="M17 33q7-23 10-3t13-7" fill="none" stroke={paper} strokeWidth="4"/>
    <path d="M55 12h5v34l-3 7-2-7Z" fill={orange}/><path d="M26 52h5"/>
  </g>,
  watch: <g transform="rotate(16 32 32)">
    <rect x="21" y="3" width="22" height="58" rx="5" fill={orange}/>
    <rect x="13" y="14" width="38" height="36" rx="10" fill={ink}/>
    <circle cx="32" cy="32" r="14" fill={gold}/><path d="M32 23v10l7 3M54 26v5"/>
  </g>,
  camera: <g transform="rotate(-9 32 32)">
    <path d="M7 18h12l5-8h15l5 8h13q4 0 4 5v25q0 5-5 5H8q-5 0-5-5V23q0-5 4-5Z" fill={paper}/>
    <path d="M4 27h56v18H4Z" fill={steel}/>
    <circle cx="32" cy="35" r="14" fill={blue}/><circle cx="32" cy="35" r="8" fill={ink}/><circle cx="29" cy="32" r="3" fill={paper} stroke="none"/><path d="M10 13h5"/>
  </g>,
  book: <g transform="rotate(-12 32 32)">
    <rect x="12" y="8" width="40" height="49" rx="5" fill={paper}/>
    <path d="M12 52V12q0-6 6-6h34v41H18q-6 0-6 5Z" fill={steel}/>
    <path d="M20 7v39M27 20h17m-17 7h11"/><path d="M37 47v13l5-3 5 3V47" fill={orange}/>
  </g>,
  music: <g fill={orange}><circle cx="32" cy="32" r="27" fill={ink}/><circle cx="32" cy="32" r="18" fill={gold}/><circle cx="32" cy="32" r="4" fill={paper}/><path d="M8 25q3-9 12-13m27 38 6-7" stroke={paper}/></g>,
  ticket: <g transform="rotate(-19 32 32)">
    <path d="M5 15h54v11a6 6 0 0 0 0 12v11H5V38a6 6 0 0 0 0-12Z" fill={orange}/>
    <path d="M43 16v32" strokeDasharray="3 5"/><path d="M16 31l7 7 11-13" fill="none" stroke={paper} strokeWidth="4"/>
  </g>,
  calendar: <g><rect x="7" y="10" width="50" height="46" rx="7" fill={paper}/><path d="M8 23V12h48v11Z" fill={steel}/><path d="M19 6v11m26-11v11M23 38l7 7 12-14" strokeWidth="4" fill="none"/></g>,
  box: <g><path d="M6 18 32 6l26 12v28L32 59 6 46Z" fill={gold}/><path d="M6 18l26 12 26-12M32 30v29" fill="none"/><path d="M15 14l25 12v11l8-4V22L23 10Z" fill={paper}/></g>,
};

export function ItemArt({ item }: { item: Pick<WorthItem, 'name' | 'category' | 'photo'> }) {
  const [broken, setBroken] = useState('');
  if (item.photo && broken !== item.photo) {
    return <img className="item-art product-photo" alt="" src={item.photo} onError={() => setBroken(item.photo!)}/>;
  }
  return <svg className="item-art" viewBox="0 0 64 64" aria-hidden="true"
    stroke={ink} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
    {art[productArt(item)]}
  </svg>;
}
