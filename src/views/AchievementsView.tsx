import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Achievement } from '../types';
import { AwardArt } from '../components/AwardArt';

interface Props {
  achievements: Achievement[];
  consecutiveStreak: number;
  best: number;
  onStart: () => void;
}

export function AchievementsView({ achievements, consecutiveStreak, best, onStart }: Props) {
  const [filter, setFilter] = useState<'전체' | '진행 중' | '달성'>('전체');
  const [selected, setSelected] = useState('');
  const earned = achievements.filter(a => a.isUnlocked);
  const pending = achievements.filter(a => !a.isUnlocked).sort((a,b) => b.progressPercent - a.progressPercent);
  const groups = { 전체: achievements, '진행 중': pending, 달성: earned };
  const visible = groups[filter];
  const next = pending.find(a => a.id === 'first_record' && earned.length > 0) ?? pending[0];
  const focus = visible.find(a => a.id === selected) ?? (filter === '전체' ? next ?? earned[0] : visible[0]);
  const first = !earned.length;
  return <div className="awards">
    <div className="award-heading">
      <h1 className="page-title">나의 업적</h1>
      <span>현재 <b>{consecutiveStreak}일</b> · 최장 <b>{best}일</b> 연속</span>
    </div>
    {focus && <div className="album-summary" aria-live="polite">
        <AwardArt key={focus.id} badge={focus}/>
        <div>
          <small>{focus.group} · {focus.isUnlocked ? '달성 완료' : selected === focus.id ? '진행 중' : '다음 업적'}</small>
          <h2>{focus.title}</h2>
          <p>{focus.description}</p>
          {first && focus.id === 'first_item' ? <button onClick={onStart}>첫 소비 등록하기 <ArrowRight size={16}/></button> :
            <div className="badge-progress">
              <progress max="100" value={focus.progressPercent} aria-label={focus.title + ' 진행률'}/>
              <b>{focus.progressText}</b>
            </div>}
        </div>
    </div>}
    <div className="filter-line">
      {(Object.keys(groups) as (keyof typeof groups)[]).map(key =>
        <button key={key} aria-pressed={filter === key} onClick={() => {setFilter(key); setSelected('');}}>
          {key} <small>{groups[key].length}</small>
        </button>)}
    </div>
    <div className="album-grid">
      {visible.map(badge => <button key={badge.id} className={badge.isUnlocked ? 'earned' : ''}
        aria-pressed={focus?.id === badge.id} aria-label={badge.title + ' ' + (badge.isUnlocked ? '달성' : badge.progressText)}
        onClick={e => {
          setSelected(badge.id);
          const panel = e.currentTarget.closest('.awards')?.querySelector('.album-summary');
          if (panel && panel.getBoundingClientRect().top < 64) panel.scrollIntoView({block:'start'});
        }}>
        <AwardArt badge={badge}/>
        <b>{badge.title}</b>
        <span>{badge.isUnlocked ? <><Check size={13}/> 달성</> : badge.progressText}</span>
      </button>)}
    </div>
    {!visible.length && <p className="py-5 text-center">{first ? '첫 소비를 등록하면 첫 배지를 받아요.' : '모든 배지를 모았어요!'}</p>}
    <p className="album-note">사용·연속 기록에는 초기 누적량이 포함되지 않아요. 연속 업적은 최장 기록으로 계산하며, 기록을 수정하거나 삭제하면 배지도 다시 계산돼요.</p>
  </div>;
}
