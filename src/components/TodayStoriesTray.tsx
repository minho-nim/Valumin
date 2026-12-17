import React from 'react';
import { Check, Plus, Headphones, Dumbbell, MonitorPlay, Package, CreditCard, Ticket } from 'lucide-react';
import { ItemStats, UsageRecord, WorthItem } from '../types';
import { formatKRW, getTodayDateString } from '../utils/calculator';

interface TodayStoriesTrayProps {
  stats: ItemStats[];
  records: UsageRecord[];
  onToggleToday: (item: WorthItem, e: React.MouseEvent) => void;
}

function itemIcon(item: WorthItem) {
  if (/헤드폰|이어폰|버즈|에어팟/.test(item.name)) return Headphones;
  if (/헬스|운동|피트니스/.test(item.name)) return Dumbbell;
  if (/OTT|넷플릭스|유튜브/i.test(item.name)) return MonitorPlay;
  if (item.category === 'subscription') return CreditCard;
  return item.category === 'membership' ? Ticket : Package;
}

export function TodayStoriesTray({ stats, records, onToggleToday }: TodayStoriesTrayProps) {
  const today = getTodayDateString();
  const checked = new Set(records.filter(r =>
    r.usedAt === today && r.quantity > 0 && r.source === 'daily-check'
  ).map(r => r.itemId));
  const active = stats.filter(({item}) => item.usageMethod === 'usage' && item.status === 'active');
  if (!active.length) return null;

  return (
    <section className="daily">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">오늘 사용 기록</h2>
        <span className="text-sm font-semibold text-emerald-700" aria-live="polite">
          {active.filter(({item}) => checked.has(item.id)).length} / {active.length} 완료
        </span>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {active.map(({item, currentUnitCost}) => {
          const Icon = itemIcon(item);
          const done = checked.has(item.id);
          return (
            <div key={item.id} className="daily-row">
              <span className="daily-icon"><Icon size={21} /></span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-sm wrap-anywhere">{item.name}</h3>
                <p className="text-sm text-slate-500">
                  {currentUnitCost == null ? '첫 기록을 남겨보세요' :
                    <><strong className="text-slate-900">{formatKRW(currentUnitCost)}</strong> / {item.usageUnit}</>}
                </p>
              </div>
              <button aria-pressed={done} aria-label={item.name + (done ? ' 오늘 기록 취소' : ' 오늘 사용 기록')}
                onClick={e => onToggleToday(item, e)}>
                {done ? <Check size={16}/> : <Plus size={16}/>}
                {done ? '완료' : '1' + item.usageUnit}
              </button>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500">완료를 다시 누르면 오늘 체크한 기록만 취소돼요.</p>
    </section>
  );
}
