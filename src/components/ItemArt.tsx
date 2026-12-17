import type { WorthItem } from '../types';
import { BookOpen, CupSoda, Laptop, Package, Ticket, TvMinimal } from 'lucide-react';

export function ItemArt({ item }: { item: Pick<WorthItem, 'name' | 'category'> }) {
  const name = item.name;
  const Fallback = /노트북|컴퓨터/.test(name) ? Laptop : /커피|텀블러/.test(name) ? CupSoda :
    /책|도서/.test(name) ? BookOpen : item.category === 'subscription' ? TvMinimal :
    item.category === 'membership' ? Ticket : Package;
  return (
    <svg className="item-art" viewBox="0 0 64 64" aria-hidden="true">
      {/헤드폰|헤드셋|이어폰|에어팟/.test(name) ?
        <g transform="rotate(18 32 32)">
          <path d="M9 38V29a23 23 0 0 1 46 0v9" fill="none" stroke="#253e39" strokeWidth="7"/>
          <path d="M7 29a25 25 0 0 1 50 0" stroke="#8eaba0" strokeWidth="2" fill="none"/>
          {[0,1].map(side => <g key={side} transform={side ? 'translate(64 0) scale(-1 1)' : ''}>
            <rect x="6" y="25" width="7" height="14" rx="2" fill="#a3b6aa"/>
            <rect x="4" y="34" width="16" height="20" rx="7" fill="#4b7c6b"/>
            <rect x="14" y="31" width="10" height="26" rx="5" fill="#183630"/>
            <path d="M9 39v9" stroke="#97c2af" strokeLinecap="round" strokeWidth="2"/>
          </g>)}
        </g> : /스마트폰|아이폰|갤럭시/.test(name) ?
        <g transform="rotate(-14 32 32)">
          <rect x="15" y="4" width="34" height="56" rx="7" fill="#273335"/>
          <rect x="17" y="6" width="30" height="51" rx="6" fill="#94b4bc"/>
          <path d="M17 30Q28 14 47 17V51Q47 57 41 57H23Q17 57 17 51Z" fill="#547682"/>
          <path d="M17 47Q24 33 47 31V51Q47 57 41 57H23Q17 57 17 51Z" fill="#30474f"/>
          <path d="M28 10h8" stroke="#273335" strokeWidth="3" strokeLinecap="round"/>
        </g> : /운동|헬스|피트니스/.test(name) ?
        <g transform="rotate(-35 32 32)">
          <rect x="1" y="28" width="62" height="8" rx="3" fill="#697078"/>
          <path d="M20 30h24" stroke="#c0c1b9" strokeWidth="2"/>
          {[0,1].map(side => <g key={side} transform={side ? 'translate(64 0) scale(-1 1)' : ''}>
            <rect x="5" y="19" width="8" height="26" rx="3" fill="#31363e"/>
            <rect x="12" y="12" width="11" height="40" rx="4" fill="#454e59"/>
            <path d="M16 16v32M8 22v18" stroke="#828b95" strokeLinecap="round" strokeWidth="2"/>
          </g>)}
        </g> : /OTT|넷플릭스|유튜브|영화/i.test(name) ?
        <g transform="rotate(8 32 32)">
          <path d="M21 52h22M32 43v9" stroke="#503e32" strokeWidth="4" strokeLinecap="round"/>
          <rect x="4" y="11" width="56" height="36" rx="6" fill="#603b2a"/>
          <rect x="7" y="14" width="50" height="29" rx="4" fill="#da7049"/>
          <path d="M27 21v15l13-7.5Z" fill="#fff4d4"/>
        </g> : <Fallback x="10" y="10" width="44" height="44" strokeWidth="1.4" color="#415c50" fill="#e1e8dc"/>}
    </svg>
  );
}
