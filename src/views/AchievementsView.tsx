import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Achievement, UsageRecord, WorthItem } from '../types';
import { AwardArt } from '../components/AwardArt';

interface Props {
  items: WorthItem[];
  onSelectItem: (item: WorthItem) => void;
  onHome: () => void;
  achievements: Achievement[];
  entries: UsageRecord[];
  today: string;
  consecutiveStreak: number;
  best: number;
  onStart: () => void;
}

function RecentDays({ entries, today, items, onSelectItem, onHome }: Props) {
  const [selected, select] = useState(today);
  const used = new Set(entries.map(entry => entry.usedAt));
  const dates = Array.from({length:14}, (_, i) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + i - 13);
    return date.toISOString().slice(0,10);
  });
  const totals = new Map<string, number>();
  for (const r of entries) {
    if (r.usedAt === selected) totals.set(r.itemId, (totals.get(r.itemId) ?? 0) + r.quantity);
  }
  return <>
    <div className="recent-days" role="group" aria-label="날짜별 기록 보기">
      {dates.map(day => <button key={day} aria-pressed={day === selected} onClick={() => select(day)}
        className={used.has(day) ? 'used' : ''} aria-label={day + (used.has(day) ? ' 기록 있음' : ' 기록 없음')}>
        <time dateTime={day} aria-current={day === today ? 'date' : undefined}>
          {day === today ? '오늘' : Number(day.slice(-2))}
        </time>
      </button>)}
    </div>
    <div className="award-day" aria-live="polite">
      <h3>{Number(selected.slice(5,7))}월 {Number(selected.slice(-2))}일 · {totals.size ? totals.size + '개 항목' : '기록 없음'}</h3>
      {items.filter(item => totals.has(item.id)).map(item =>
        <button key={item.id} onClick={() => onSelectItem(item)}>
          <span>{item.name}</span><strong>{Number(totals.get(item.id)!.toFixed(4))}{item.usageUnit}</strong><ArrowRight size={15}/>
        </button>)}
      {!totals.size && selected === today && <button onClick={onHome}>홈에서 기록하기 <ArrowRight size={15}/></button>}
    </div>
  </>;
}

export function AchievementsView(props: Props) {
  const { achievements, entries, today, consecutiveStreak, best, onStart } = props;
  const [filter, setFilter] = useState<'전체' | '진행 중' | '달성'>('전체');
  const earned = achievements.filter(a => a.isUnlocked)
    .sort((a,b) => (b.earnedOn ?? '').localeCompare(a.earnedOn ?? ''));
  const pending = achievements.filter(a => !a.isUnlocked).sort((a,b) => b.progressPercent - a.progressPercent);
  const groups = { 전체: [...pending, ...earned], '진행 중': pending, 달성: earned };
  const visible = groups[filter];
  return <div className="awards">
    <h1 className="page-title">나의 업적</h1>
    {entries.length > 0 && <section aria-label="최근 14일 사용 기록">
      <div className="streak-line">
        <h2>{consecutiveStreak ? <><strong>{consecutiveStreak}</strong>일 연속 기록</> : '최근 2주 기록'}</h2>
        <span>최장 {best}일</span>
      </div>
      <RecentDays key={today} {...props}/>
    </section>}
    {!earned.length && <button className="start-award" onClick={onStart}>첫 소비 등록하기 <ArrowRight size={16}/></button>}
    <div className="filter-line">
      {(Object.keys(groups) as (keyof typeof groups)[]).map(key =>
        <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
          {key} <small>{groups[key].length}</small>
        </button>)}
    </div>
    <ul className="award-list">
      {visible.map(badge => <li key={badge.id} className={badge.isUnlocked ? 'earned' : ''}>
        <AwardArt badge={badge}/>
        <h2>{badge.title}<small>{badge.description}</small></h2>
        {badge.isUnlocked ? <span>{badge.earnedOn && <time dateTime={badge.earnedOn}>{badge.earnedOn.replaceAll('-', '.')}</time>}<Check size={16}/><span className="sr-only">달성</span></span> : <span>{badge.progressText}</span>}
      </li>)}
    </ul>
    {!visible.length && <p className="py-5">{!earned.length ? '아직 달성한 업적이 없어요' : '모든 업적을 달성했어요'}</p>}
    <p className="album-note">날짜는 사용 기록으로 확인할 수 있는 첫 달성일이에요. 초기 누적량은 사용·연속 기록에서 제외돼요. 연속 업적은 최장 기록을 기준으로 하며, 기록을 수정하거나 삭제하면 업적도 다시 계산돼요.</p>
  </div>;
}
