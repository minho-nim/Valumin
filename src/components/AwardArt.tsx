import type { Achievement } from '../types';

const gold = '#ffc557';
const cream = '#fff9df';
const green = '#b8e96f';
const icons = {
  box: <><path d="M23 36l17-9 17 9v20l-17 9-17-9Z" fill={gold}/><path d="M23 36l17 9 17-9M40 45v20"/><path d="M32 31l16 9v9l4-2v-9L36 29Z" fill={cream}/></>,
  stack: <><path d="M20 52l20-10 20 10-20 10Z" fill={cream}/><path d="M20 44l20-10 20 10-20 10Z" fill={gold}/><path d="M20 36l20-10 20 10-20 10Z" fill={green}/></>,
  pen: <g transform="rotate(34 40 44)"><path d="M34 28h12v27l-6 10-6-10Z" fill={gold}/><path d="M34 55h12l-6 10Z" fill={cream}/><path d="M34 32v-5q0-5 6-5t6 5v5Z" fill="#fb8d70"/><path d="M40 33v20"/></g>,
  sprout: <><path d="M40 56V40M40 47Q21 48 20 31Q37 29 40 47ZM40 41Q41 24 60 25Q59 42 40 41Z" fill={green}/><path d="M24 59q15-14 32 0Z" fill={gold}/></>,
  tree: <><path d="M37 44h6v18h-6Z" fill={gold}/><path d="M27 36C28 16 53 16 54 36 71 52 52 59 40 52 23 60 11 47 27 36Z" fill={green}/><path d="M40 55V34m0 12 8-7m-8 4-6-5"/></>,
  clock: <><circle cx="40" cy="44" r="19" fill={gold}/><circle cx="40" cy="44" r="14" fill={cream}/><path d="M40 34v11l8 4"/></>,
  sun: <>{Array.from({length:8},(_,i)=><path key={i} transform={`rotate(${45*i} 40 43)`} d="M40 21v5" strokeWidth="3"/>)}<circle cx="40" cy="43" r="13" fill={gold}/><path d="M34 43v1m12-1v1m-9 4q3 3 6 0"/></>,
  fire: <><path d="M40 64Q15 58 28 35L32 42Q40 33 37 21Q53 27 51 42L56 36Q65 57 40 64Z" fill="#ff8259"/><path d="M40 62Q28 59 40 43Q53 58 40 62Z" fill={gold}/></>,
  calendar: <><rect x="22" y="28" width="36" height="32" rx="4" fill={cream}/><path d="M22 38v-8h36v8Z" fill="#ff9168"/><path d="M31 25v8m18-8v8M33 48l5 5 10-10" strokeWidth="3"/></>,
  moon: <><path d="M43 24a19 19 0 1 0 16 26Q35 53 43 24Z" fill={gold}/><path d="M54 24l3 7 7 2-7 3-3 7-3-7-7-3 7-2Z" fill={cream}/></>,
  coin: <g transform="rotate(-14 40 44)"><circle cx="40" cy="44" r="20" fill={gold}/><circle cx="40" cy="44" r="15" fill={green}/><path d="M31 37l8 16 10-17" strokeWidth="4"/></g>,
  cup: <><path d="M30 32H19q0 14 14 14m17-14h11q0 14-14 14M40 49v9" strokeWidth="4"/><path d="M27 27h26q0 25-13 25T27 27ZM29 62l4-6h14l4 6Z" fill={gold}/><path d="M33 32q0 8 3 10" stroke={cream}/></>,
};

const colors = { 시작: '#a6d5c2', 사용: '#fbb688', 꾸준함: '#aecfee', 목표: '#efcd69' };
export function AwardArt({ badge }: { badge: Achievement }) {
  const color = colors[badge.group];
  return <svg className="award-art" viewBox="0 0 80 80" fill="none" stroke="#183e34" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <circle cx="40" cy="42" r="36" fill="#254d40"/>
    <circle cx="40" cy="39" r="36" fill={color}/>
    <circle cx="40" cy="39" r="30.5" fill={cream} strokeWidth="1.5"/>
    <path d="M15 38a25 25 0 0 1 50 0v3a25 25 0 0 1-50 0Z" fill={color} opacity=".42" stroke="none"/>
    <path d="M33 17h-6m20 0h6" strokeWidth="1.6"/>
    <path d="M40 11l2 5 4 1-4 2-2 4-2-4-4-2 4-1Z" fill={gold} strokeWidth="1.5"/>
    {icons[badge.iconName]}
  </svg>;
}
