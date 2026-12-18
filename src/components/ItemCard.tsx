import { endLabels } from '../utils/lifecycle';
import React from 'react';
import { Pin, Star, Clock, Plus, Receipt, Ellipsis, ChevronRight } from 'lucide-react';
import { ItemStats } from '../types';
import { formatKRW } from '../utils/calculator';
import { ItemArt } from './ItemArt';

interface ItemCardProps {
  stats: ItemStats;
  onClick: () => void;
  featured?: boolean;
  recent?: { today: number; last: { quantity: number } };
  sortDetail?: string;
  feedback?: string;
  pinned?: boolean;
  onLog?: (quantity: number, showAbove: boolean) => void;
  onQuickAddOne?: (e: React.MouseEvent) => void;
  onOpenLogModal?: (e: React.MouseEvent) => void;
  onOpenReceipt?: (e: React.MouseEvent) => void;
}

export function ItemCard({ featured, recent, sortDetail, feedback, stats, onClick, pinned, onLog, onQuickAddOne, onOpenLogModal, onOpenReceipt }: ItemCardProps) {
  const { item, currentUnitCost, daysOwned, totalUsage, progress } = stats;
  const descriptionId = React.useId();
  const days = item.usageMethod === 'days';
  const unit = days ? '일' : item.usageUnit;
  const active = item.status === 'active';
  const caption = active ? (days ? '자동 계산' : '사용 중') : item.status === 'archived' ? '보관' : item.settlement ? endLabels[item.settlement.reason] : '사용 종료';
  const [expanded, setExpanded] = React.useState(false);
  const last = recent?.last.quantity;
  const durations = [0.5, 1, 2];
  if (last && last <= 24 && !durations.includes(last)) durations.push(last);
  function log(button: HTMLButtonElement, quantity: number) {
    // Leave room for the undo message and navigation below the tapped row.
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const bounds = button.getBoundingClientRect();
    onLog?.(quantity, bounds.bottom > viewportHeight - 190 && bounds.top > 160);
  }
  return (
    <article className={featured ? 'daily-row featured' : 'daily-row'}>
      <button className="item-info" title={item.name} onClick={onClick} aria-label={item.name + ' 상세보기'} aria-describedby={descriptionId}>
        <ItemArt item={item}/>
        <span className="item-name">
          <strong>
            {pinned && <Pin className="inline mr-1" size={14} aria-label="홈 고정"/>}
            {item.favorite && <Star size={14} className="inline mr-1" fill="currentColor" aria-label="즐겨찾기"/>}
            {item.name}
          </strong>
          <small>{days ? daysOwned : totalUsage}{unit} · {onLog ? <>목표 {formatKRW(item.targetUnitCost)}/{unit}</> :
              !active || days ? caption : stats.isGoalAchieved ? '목표 달성' : `목표까지 ${stats.remainingUsage}${unit}`}</small>
        </span>
        <span id={descriptionId} className="item-price">
          <b key={currentUnitCost} className="price-change">{currentUnitCost == null ? '첫 기록 전' : formatKRW(currentUnitCost)}</b>
          <small>{currentUnitCost == null ? '' : ' / ' + unit}</small>
          {onLog && !!recent?.today && <span className="logged-today">오늘 {Number(recent.today.toFixed(4))}{unit}</span>}
        </span>
        {featured && <span className="usage-total">
          {feedback ? <span className="cost-feedback" key={totalUsage}>{feedback}</span> :
            <>총 {days ? daysOwned : totalUsage}{unit} · {stats.isGoalAchieved ? '목표 달성' : `목표까지 ${stats.remainingUsage}${unit}`}</>}
        </span>}
        {!featured && feedback && <span className="cost-feedback" key={totalUsage}>{feedback}</span>}
        {!onLog && <span className="item-progress" data-sorted={!!sortDetail}>{sortDetail ?? `달성률 ${progress}%`}</span>}
      </button>
      {onLog ? (
        !days && active ? unit === '시간' ? (
          <>
            {!featured && <button className="log-button" aria-expanded={expanded} aria-label={item.name + ' 시간 선택'} onClick={() => setExpanded(!expanded)}>
              <Clock size={15}/> 시간
            </button>}
            {(featured || expanded) && <div className="time-options">
              {durations.map(q => {
                const label = q === 0.5 ? '30분' : q + '시간';
                return <button key={q} className="log-button" data-last={last === q} aria-label={item.name + ' ' + label + ' 기록'} onClick={e => log(e.currentTarget, q)}>{last === q && <small>직전</small>}+{label}</button>;
              })}
            </div>}
          </>
        ) : <button className="log-button" aria-label={item.name + ' 1' + unit + ' 기록'} onClick={e => log(e.currentTarget, 1)}>
          <Plus size={16}/>1{unit}{featured ? ' 기록하기' : ''}
        </button> :
          <button className="row-status" onClick={onClick}>{caption}<ChevronRight size={14}/></button>
      ) : (
        <>
          <div className="row-tools">
            {active && !days && <button className="log-button" onClick={onQuickAddOne} aria-label={item.name + ' 1' + unit + ' 추가'}><Plus size={16}/>1{unit}</button>}
            {active && !days ? <button aria-label={item.name + ' 더보기'} aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}><Ellipsis size={19}/></button> :
              onOpenReceipt && <button onClick={onOpenReceipt} aria-label={item.name + ' 영수증'}><Receipt size={18}/></button>}
          </div>
          {active && !days && expanded && <div className="row-more">
            <button onClick={onOpenLogModal}><Clock size={16}/>상세 기록</button>
            {onOpenReceipt && <button onClick={onOpenReceipt}><Receipt size={16}/>영수증</button>}
          </div>}
        </>
      )}
    </article>
  );
}
