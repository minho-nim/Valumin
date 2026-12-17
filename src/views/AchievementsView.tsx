import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Achievement, UsageRecord } from '../types';
import { AwardArt } from '../components/AwardArt';

interface Props {
  achievements: Achievement[];
  entries: UsageRecord[];
  today: string;
  consecutiveStreak: number;
  best: number;
  onStart: () => void;
}

function RecentDays({ entries, today }: Pick<Props, 'entries' | 'today'>) {
  const used = new Set(entries.map(entry => entry.usedAt));
  const dates = Array.from({length:14}, (_, i) => {
    const date = new Date(today);
    date.setUTCDate(date.getUTCDate() + i - 13);
    return date.toISOString().slice(0,10);
  });
  return <div className="recent-days">
    {dates.map(day => <time key={day} dateTime={day} aria-current={day === today ? 'date' : undefined}
      className={used.has(day) ? 'used' : ''} aria-label={day + (used.has(day) ? ' 사용 기록 있음' : ' 기록 없음')}>
      {day === today ? '오늘' : Number(day.slice(-2))}
    </time>)}
  </div>;
}

export function AchievementsView({ achievements, entries, today, consecutiveStreak, best, onStart }: Props) {
  const [filter, setFilter] = useState<'전체' | '진행 중' | '달성'>('전체');
  const earned = achievements.filter(a => a.isUnlocked);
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
      <RecentDays entries={entries} today={today}/>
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
        <h2><span className="sr-only">{badge.title} </span>{badge.description}</h2>
        {badge.isUnlocked ? <span><Check size={18}/><span className="sr-only">달성</span></span> : <span>{badge.progressText}</span>}
      </li>)}
    </ul>
    {!visible.length && <p className="py-5">{!earned.length ? '아직 달성한 업적이 없어요' : '모든 업적을 달성했어요'}</p>}
    <p className="album-note">초기 누적량은 사용·연속 기록에서 제외돼요. 연속 업적은 최장 기록을 기준으로 하며, 기록을 수정하거나 삭제하면 업적도 다시 계산돼요.</p>
  </div>;
}
