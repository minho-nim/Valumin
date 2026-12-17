import { Check } from 'lucide-react';
import type { UsageRecord } from '../types';
import { getTodayDateString } from '../utils/calculator';

export function WeekStrip({ records, today }: { records: UsageRecord[]; today: Date }) {
  const days = Array.from({length: 7}, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 6 + i);
    const key = getTodayDateString(date);
    return { date, key, logged: records.some(r => r.usedAt === key && r.quantity > 0) };
  });
  return (
    <ol className="week-strip" aria-label="최근 7일 사용 기록">
      {days.map(({ date, key, logged }, i) => (
        <li key={key} aria-label={key + (logged ? ' 기록 있음' : ' 기록 없음')} aria-current={i === 6 ? 'date' : undefined}>
          <span>{'일월화수목금토'[date.getDay()]}</span>
          <b>{date.getDate()}</b>
          {logged ? <Check size={13} strokeWidth={3}/> : <i/>}
        </li>
      ))}
    </ol>
  );
}
