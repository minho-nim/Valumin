import { useRef, useState } from 'react';
import type { UsageRecord, WorthItem } from '../types';

interface Props {
  days: {date:string; count:number}[];
  entries: UsageRecord[];
  items: WorthItem[];
  today: string;
  select: (item:WorthItem) => void;
}

export function UsageCalendar({days, entries, items, today, select}: Props) {
  const [day,setDay] = useState(() => days.filter(d => d.count).at(-1)?.date ??
    (days.some(d => d.date === today) ? today : days[0].date));
  const result = useRef<HTMLDivElement>(null);
  const start = new Date(days[0].date + 'T12:00:00').getDay();
  const labels = ['일','월','화','수','목','금','토'];
  const counts = labels.map(() => 0);
  days.forEach((d,i) => { counts[(start + i) % 7] += d.count; });
  const peak = Math.max(...counts);
  const rows = entries.filter(r => r.usedAt === day);
  return <div className="usage-calendar">
    <div className="date-grid">
      {labels.map(label => <span key={label}>{label}</span>)}
      {days.map(({date,count},i) => <button key={date} disabled={date > today}
        style={i === 0 ? {gridColumnStart:start+1} : undefined}
        aria-label={date + ' 기록 ' + count + '건'} aria-current={date === today ? 'date' : undefined}
        aria-pressed={date === day} onClick={e => {
          setDay(date);
          if (e.detail) requestAnimationFrame(() => result.current?.scrollIntoView({block:'nearest'}));
        }}>
        {i+1}<small>{count || ''}</small>
      </button>)}
    </div>
    {peak > 0 && <p>기록이 가장 많은 요일 · {labels.filter((_,i) => counts[i] === peak).join('·')}요일 ({peak}건)</p>}
    <div ref={result} className="day-result">
    <h3 aria-live="polite">{Number(day.slice(5,7))}월 {Number(day.slice(-2))}일 · {rows.length}건</h3>
    {!rows.length && <p>이날 직접 남긴 사용 기록이 없어요.</p>}
    {rows.map(r => {
      const item = items.find(i => i.id === r.itemId);
      return item && <button className="review-row" key={r.id} onClick={() => select(item)}>
        <span>{item.name}{r.note && <small>{r.note}</small>}</span><strong>{r.quantity}{item.usageUnit}</strong>
      </button>;
    })}
    </div>
  </div>;
}
