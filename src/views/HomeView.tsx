import React, { useState } from 'react';
import { Plus, ArrowRight, ChevronDown } from 'lucide-react';
import { CostExample } from '../components/CostExample';
import { WorthItem, UsageRecord, ItemStats, ToastMessage } from '../types';
import { ItemCard } from '../components/ItemCard';
import { WeekStrip } from '../components/WeekStrip';
import { CostCurve } from '../components/CostCurve';
import {
  calculateOverallWorthScore, getTodayDateString,
  isDormantItem,
} from '../utils/calculator';
import { nearGoal, recentUsage, frequentItem } from '../utils/home';

interface HomeViewProps {
  costUpdate?: ToastMessage['costUpdate'];
  items: WorthItem[];
  itemStats: ItemStats[];
  records: UsageRecord[];
  consecutiveStreak: number;
  onOpenAddItem: () => void;
  onSelectItem: (item: WorthItem) => void;
  pinnedItemId?: string;
  onLog: (item: WorthItem, quantity: number, showAbove: boolean) => void;
  onNavigateToItems: () => void;
  onNavigateToAnalytics?: () => void;
  onLoadDemoData?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  items,
  itemStats,
  records,
  consecutiveStreak,
  onOpenAddItem,
  onSelectItem,
  pinnedItemId, onLog, costUpdate,
  onNavigateToItems,
  onNavigateToAnalytics,
  onLoadDemoData,
}) => {
  const [feedFilter, setFeedFilter] = useState<'all' | 'logged' | 'favorites' | 'close' | 'inactive'>('all');

  // Keep the same buttons under the user's finger during repeated logs.
  const [autoId, setAutoId] = useState<string>();
  const today = getTodayDateString();
  const recent = React.useMemo(() => recentUsage(records, today), [records, today]);
  const eligible = itemStats.filter(s => s.item.status === 'active' && s.item.usageMethod !== 'days');
  const automatic = eligible.find(s => s.item.id === autoId)
    ?? frequentItem(eligible, recent);
  React.useEffect(() => setAutoId(automatic?.item.id), [automatic?.item.id]);

  // Empty state if no items registered
  if (items.length === 0) {
    return (
      <section className="welcome">
        <div>
          <h1>한 번 쓸 때<br/>얼마일까?</h1>
          <p>12만 원짜리 헤드폰을 100번 쓰면 한 번에 1,200원. 내 물건도 얼마나 쓰는지 기록해 보세요.</p>
        </div>
        <CostExample />
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onOpenAddItem} className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl px-5 py-3">
            <Plus size={18}/>첫 소비 등록하기
          </button>
          {onLoadDemoData && <button onClick={onLoadDemoData} className="flex justify-center items-center gap-2 font-semibold text-emerald-800 px-3 py-3">
            샘플 둘러보기 <ArrowRight size={16}/>
          </button>}
        </div>
      </section>
    );
  }

  const now = new Date();
  const overall = calculateOverallWorthScore(itemStats);
  const close = itemStats.filter(nearGoal).sort((a, b) => b.progress - a.progress);
  const inactive = itemStats.filter(s => isDormantItem(s));
  const active = itemStats.filter(s => s.item.status === 'active');
  const logged = active.filter(s => recent.get(s.item.id)?.today);
  const groups = { all: active, logged, favorites: active.filter(s => s.item.favorite), close, inactive };
  const labels = { all: '사용 중', logged: '오늘 기록', favorites: '즐겨찾기', close: '목표 임박', inactive: '기록 뜸함' };
  const pinned = itemStats.find(s => s.item.id === pinnedItemId && s.item.status === 'active');
  const featured = feedFilter === 'all' ? pinned ?? automatic : undefined;
  const visible = groups[feedFilter].filter(s => s !== featured);

  return (
    <div className="journal">
      <h1 className="sr-only">오늘의 사용 일지</h1>
      <div className="journal-heading">
        <details className="week-history">
          <summary>
            {now.toLocaleDateString('ko-KR', {month:'long', day:'numeric', weekday:'short'})}
            <span>{consecutiveStreak ? consecutiveStreak + '일 연속' : '최근 7일'}</span>
            <ChevronDown size={14} aria-hidden="true"/>
          </summary>
          <WeekStrip records={records} today={now}/>
        </details>
        <select aria-label="사용 일지 필터" value={feedFilter}
          onChange={e => setFeedFilter(e.target.value as keyof typeof groups)}>
          {(Object.keys(groups) as Array<keyof typeof groups>).map(key =>
            <option key={key} value={key}>{labels[key]} {groups[key].length}</option>)}
        </select>
      </div>
      <div className="spread">
        <section className="daily">
          {featured && <ItemCard key={featured.item.id} featured stats={featured} recent={recent.get(featured.item.id)} feedback={costUpdate?.itemId === featured.item.id ? costUpdate.message : undefined} pinned={!!pinned}
            onLog={(q, above) => onLog(featured.item, q, above)} onClick={() => onSelectItem(featured.item)}/>}
          {feedFilter === 'close' && <p className="py-3 text-sm text-slate-500">목표를 80% 이상 채운 항목을 달성에 가까운 순으로 보여줘요.</p>}
          {feedFilter === 'inactive' && <p className="py-3 text-sm text-slate-500">기록이 없거나 마지막 기록이 7일 이상 지난 항목이에요. 자동 계산은 제외해요.</p>}
          {visible.map(stats => (
            <ItemCard key={stats.item.id} stats={stats} recent={recent.get(stats.item.id)} feedback={costUpdate?.itemId === stats.item.id ? costUpdate.message : undefined}
              onLog={(q, above) => onLog(stats.item, q, above)} onClick={() => onSelectItem(stats.item)}/>
          ))}
          {!visible.length && !featured && <p className="py-10">{!active.length ? '사용 중인 항목이 없어요. 종료·보관한 항목은 내 소비에서 확인하세요.' : feedFilter === 'logged' ? '오늘 기록한 항목이 없어요.' : feedFilter === 'favorites' ? '항목 이름을 누르고 즐겨찾기를 선택해 보세요.' : '이 조건에 맞는 항목이 없어요.'}</p>}
          <div className="journal-note">
            <span>{pinned ? '' : '자주 쓰는 항목은 상세에서 고정해요.'}</span>
            <button onClick={onNavigateToItems}>내 소비 관리 <ArrowRight size={15}/></button>
          </div>
        </section>
        <div className="margin-notes">
          <CostCurve stats={itemStats}/>
          <button className="report-link" onClick={onNavigateToAnalytics}>
            <span>평균 진행률 <b>{overall.averageProgress}%</b></span>
            <span>목표 달성 <b>{overall.achievedCount}/{items.length}</b></span>
            <ArrowRight size={17}/>
          </button>
        </div>
      </div>
    </div>
  );
};
