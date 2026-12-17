import React from 'react';
import { Undo2, Clock, Plus, Receipt, ChevronRight } from 'lucide-react';
import { ItemStats } from '../types';
import { formatKRW } from '../utils/calculator';
import { ItemArt } from './ItemArt';

interface ItemCardProps {
  stats: ItemStats;
  onClick: () => void;
  featured?: boolean;
  checked?: boolean;
  onToggle?: (e: React.MouseEvent) => void;
  onQuickAddOne?: (e: React.MouseEvent) => void;
  onOpenLogModal?: (e: React.MouseEvent) => void;
  onOpenReceipt?: (e: React.MouseEvent) => void;
}

export function ItemCard({ featured, stats, onClick, checked, onToggle, onQuickAddOne, onOpenLogModal, onOpenReceipt }: ItemCardProps) {
  const { item, currentUnitCost, daysOwned, totalUsage, progress } = stats;
  const days = item.usageMethod === 'days';
  const unit = days ? '일' : item.usageUnit;
  const active = item.status === 'active';
  const caption = active ? (days ? '자동 계산' : '사용 중') : item.status === 'archived' ? '보관' : '사용 종료';
  return (
    <article className={featured ? 'daily-row featured' : 'daily-row'}>
      <button className="item-info" onClick={onClick} aria-label={item.name + ' 상세보기'}>
        <ItemArt item={item}/>
        <span className="item-name">
          <strong>{item.name}</strong>
          <small>{days ? daysOwned : totalUsage}{unit} · 목표 {formatKRW(item.targetUnitCost)}/{unit}</small>
        </span>
        <span className="item-price">
          <b>{currentUnitCost == null ? '첫 기록 전' : formatKRW(currentUnitCost)}</b>
          <small>{currentUnitCost == null ? '' : ' / ' + unit}</small>
        </span>
        {featured && <span className="usage-total">총 {totalUsage}{unit} 사용</span>}
        {!onToggle && <span className="item-progress">{caption} · {progress}%</span>}
      </button>
      {onToggle ? (
        !days && active ?
          <button className="log-button" aria-pressed={checked} aria-label={item.name + (checked ? ' 오늘 기록 취소' : ' 오늘 사용 기록')} onClick={onToggle}>
            {checked ? <Undo2 size={15}/> : <Plus size={16}/>}
            {checked ? '취소' : '1' + unit + (featured ? ' 기록하기' : '')}
          </button> :
          <button className="row-status" onClick={onClick}>{caption}<ChevronRight size={14}/></button>
      ) : (
        <div className="row-tools">
          {onOpenReceipt && <button onClick={onOpenReceipt} aria-label={item.name + ' 영수증'} title="영수증"><Receipt size={17}/></button>}
          {!days && <>
            <button onClick={onOpenLogModal} aria-label={item.name + ' 상세 기록'} title="날짜와 사용량 입력"><Clock size={17}/></button>
            <button className="log-button" onClick={onQuickAddOne} aria-label={item.name + ' 1' + unit + ' 추가'}><Plus size={16}/>1{unit}</button>
          </>}
        </div>
      )}
    </article>
  );
}
