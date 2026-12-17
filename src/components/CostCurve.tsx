import { ArrowDownRight } from 'lucide-react';
import { useState } from 'react';
import type { ItemStats } from '../types';
import { formatKRW } from '../utils/calculator';

export function CostCurve({ stats }: { stats: ItemStats[] }) {
  const [choice, setChoice] = useState('');
  const eligible = stats.filter(s => s.item.status === 'active' && s.totalSpent > 0 && s.currentUnitCost != null);
  const current = eligible.find(s => s.item.id === choice) ??
    eligible.find(s => s.item.usageMethod === 'usage') ?? eligible[0];
  if (!current) return null;
  const { item, totalSpent, totalUsage, daysOwned } = current;
  const days = item.usageMethod === 'days';
  const used = days ? daysOwned : totalUsage;
  const unit = days ? '일' : item.usageUnit;
  const future = days ? 30 : 5;
  const start = Math.max(used - future, Math.min(used, 1));
  const price = (n: number) => totalSpent / n;
  const x = (n: number) => 6 + (n - start) / (used + future - start) * 288;
  const y = (n: number) => 10 + 82 * (price(start) - price(n)) / (price(start) - price(used + future));
  const points = (from: number, to: number) => Array.from({length: 65}, (_, i) => {
    const n = from + (to - from) * i / 64;
    return x(n) + ',' + y(n);
  }).join(' ');
  return (
    <section className="curve">
      <h2>단가 변화</h2>
      <select aria-label="단가 변화 항목" value={item.id} onChange={e => setChoice(e.target.value)}>
        {eligible.map(s => <option key={s.item.id} value={s.item.id}>{s.item.name}</option>)}
      </select>
      <svg viewBox="0 0 300 106" aria-hidden="true">
        <path d="M6 10H294M6 51H294M6 92H294" stroke="#dedfd6" strokeDasharray="2 4"/>
        <path d={'M' + x(used) + ' ' + y(used) + 'V100'} stroke="#8c9b8a"/>
        <polyline points={points(start,used)} stroke="currentColor" fill="none" strokeWidth="2.5"/>
        <polyline points={points(used,used+future)} stroke="currentColor" fill="none" strokeWidth="2.5" strokeDasharray="4 4"/>
        <circle cx={x(used)} cy={y(used)} r="5" fill="currentColor"/>
        <circle cx="294" cy="92" r="4" stroke="currentColor" strokeWidth="2" fill="white"/>
      </svg>
      <div className="curve-values">
        <span>현재 {used}{unit}<b>{formatKRW(price(used))}</b></span>
        <ArrowDownRight size={20}/>
        <span>{future}{unit} 더 쓰면<b>{formatKRW(price(used + future))}</b></span>
      </div>
      {item.category === 'subscription' && <small>추가 결제 없이 계산한 단가예요.</small>}
    </section>
  );
}
