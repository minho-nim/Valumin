import React, { useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { CostExample } from '../components/CostExample';
import { WorthItem, UsageRecord, ItemStats } from '../types';
import { ItemCard } from '../components/ItemCard';
import { WeekStrip } from '../components/WeekStrip';
import { CostCurve } from '../components/CostCurve';
import {
  calculateOverallWorthScore,
  isDormantItem,
} from '../utils/calculator';

interface HomeViewProps {
  items: WorthItem[];
  itemStats: ItemStats[];
  records: UsageRecord[];
  consecutiveStreak: number;
  onOpenAddItem: () => void;
  onSelectItem: (item: WorthItem) => void;
  pinnedItemId?: string;
  onLog: (item: WorthItem, quantity: number) => void;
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
  pinnedItemId, onLog,
  onNavigateToItems,
  onNavigateToAnalytics,
  onLoadDemoData,
}) => {
  const [feedFilter, setFeedFilter] = useState<'all' | 'favorites' | 'close' | 'inactive'>('all');

  // Keep the same buttons under the user's finger during repeated logs.
  const [autoId, setAutoId] = useState<string>();
  const eligible = itemStats.filter(s => s.item.status === 'active' && s.item.usageMethod !== 'days');
  const automatic = eligible.find(s => s.item.id === autoId)
    ?? eligible.sort((a, b) => b.totalUsage - a.totalUsage)[0];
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
  const close = itemStats.filter(s => !s.isGoalAchieved && s.progress >= 40).sort((a, b) => b.progress - a.progress);
  const inactive = itemStats.filter(s => isDormantItem(s));
  const groups = { all: itemStats, favorites: itemStats.filter(s => s.item.favorite), close, inactive };
  const labels = { all: '전체', favorites: '즐겨찾기', close: '목표 임박', inactive: '기록 뜸함' };
  const pinned = itemStats.find(s => s.item.id === pinnedItemId && s.item.status === 'active');
  const featured = feedFilter === 'all' ? pinned ?? automatic : undefined;
  const visible = groups[feedFilter].filter(s => s !== featured);

  return (
    <div className="journal">
      <div className="journal-heading">
        <div>
          <h1 className="page-title">오늘의 사용 일지</h1>
          <p>{now.toLocaleDateString('ko-KR', {month:'long', day:'numeric', weekday:'long'})}
            {consecutiveStreak > 0 && <span> · {consecutiveStreak}일 연속 기록</span>}
          </p>
        </div>
        <WeekStrip records={records} today={now}/>
      </div>
      <div className="spread">
        <section className="daily">
          {featured && <ItemCard key={featured.item.id} featured stats={featured} pinned={!!pinned}
            onLog={q => onLog(featured.item, q)} onClick={() => onSelectItem(featured.item)}/>}
          <div className="filter-line">
            {(Object.keys(groups) as Array<keyof typeof groups>).map(key => (
              <button key={key} aria-pressed={key === feedFilter} onClick={() => setFeedFilter(key)}>
                {labels[key]} <small>{groups[key].length}</small>
              </button>
            ))}
          </div>
          {feedFilter === 'close' && <p className="py-3 text-sm text-slate-500">목표의 40% 이상을 채운 항목을 진행률 순으로 보여줘요.</p>}
          {feedFilter === 'inactive' && <p className="py-3 text-sm text-slate-500">기록이 없거나 마지막 기록이 7일 이상 지난 항목이에요. 자동 계산은 제외해요.</p>}
          {visible.map(stats => (
            <ItemCard key={stats.item.id} stats={stats}
              onLog={q => onLog(stats.item, q)} onClick={() => onSelectItem(stats.item)}/>
          ))}
          {!visible.length && !featured && <p className="py-10">{feedFilter === 'favorites' ? '항목 이름을 누르고 즐겨찾기를 선택해 보세요.' : '이 조건에 맞는 항목이 없어요.'}</p>}
          <div className="journal-note">
            <span>이름을 누르면 홈 상단에 고정할 수 있어요.</span>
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
