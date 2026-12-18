import { useState } from 'react';
import { ItemArt } from './ItemArt';
import { formatKRW } from '../utils/calculator';

const examples = [
  { name: '헤드폰', price: 120000 },
  { name: '러닝화', price: 180000 },
  { name: '커피머신', price: 350000 },
];

export function CostExample() {
  const [product, setProduct] = useState(examples[0]);
  const [uses, setUses] = useState(40);
  const perUse = formatKRW(product.price / uses);
  return <section className="try-cost" aria-label="사용 단가 미리 계산하기">
    <div className="try-products" role="group" aria-label="예시 제품 선택">
      {examples.map(example => <button key={example.name} type="button"
        aria-pressed={product === example} onClick={() => setProduct(example)}>{example.name}</button>)}
    </div>
    <div className="try-result">
      <div>
        <span>{formatKRW(product.price)} · {uses}회 사용</span>
        <output htmlFor="try-count" aria-live="polite">{perUse}<small> / 회</small></output>
      </div>
      <ItemArt item={{name:product.name,category:'item'}}/>
    </div>
    <input id="try-count" aria-label="예시 사용 횟수" aria-valuetext={uses + '회'}
      type="range" min="1" max="100" value={uses} onChange={e => setUses(e.target.valueAsNumber)}/>
    <div className="try-scale"><span>1회</span><span>횟수를 바꿔 보세요</span><span>100회</span></div>
  </section>;
}
