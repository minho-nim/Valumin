import React, { useState } from 'react';
import { Plus, Sparkles, ArrowRight, Flame } from 'lucide-react';
import { CostExample } from '../components/CostExample';
import { WorthItem, UsageRecord, ItemStats } from '../types';
import { ItemCard } from '../components/ItemCard';
import { TodayStoriesTray } from '../components/TodayStoriesTray';
import {
  calculateOverallWorthScore,
  calculateCategoryWorthStats,
  isDormantItem,
} from '../utils/calculator';

interface HomeViewProps {
  items: WorthItem[];
  itemStats: ItemStats[];
  records: UsageRecord[];
  consecutiveStreak: number;
  onOpenAddItem: () => void;
  onSelectItem: (item: WorthItem) => void;
  onQuickAddOne: (item: WorthItem, e: React.MouseEvent) => void;
  onToggleToday: (item: WorthItem, e: React.MouseEvent) => void;
  onOpenLogModal: (item: WorthItem) => void;
  onNavigateToItems: () => void;
  onNavigateToAnalytics?: () => void;
  onLoadDemoData?: () => void;
  onOpenReceipt?: (stats: ItemStats) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  items,
  itemStats,
  records,
  consecutiveStreak,
  onOpenAddItem,
  onSelectItem,
  onQuickAddOne,
  onToggleToday,
  onOpenLogModal,
  onNavigateToItems,
  onNavigateToAnalytics,
  onLoadDemoData,
  onOpenReceipt,
}) => {
  const [feedFilter, setFeedFilter] = useState<'all' | 'close' | 'inactive'>('all');

  // Empty state if no items registered
  if (items.length === 0) {
    return (
      <section className="welcome">
        <div>
          <h1>이거, 얼마나<br/>잘 쓰고 있을까?</h1>
          <p>물건이나 구독을 등록하고 사용한 만큼 기록해 보세요. 한 번 쓸 때 얼마인지 바로 보여드려요.</p>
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

  // Summary counts
  const totalItemsCount = items.length;
  const completedGoalsCount = itemStats.filter((s) => s.isGoalAchieved).length;

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);
  const thisWeekRecordsCount = records.filter(
    (r) => new Date(r.usedAt) >= weekAgo
  ).length;

  // Overall Worth Break-Even Calculations
  const overallScore = calculateOverallWorthScore(itemStats);
  const categoryWorth = calculateCategoryWorthStats(itemStats);

  // Highlights filters
  const closeToGoalStats = itemStats
    .filter((s) => !s.isGoalAchieved && s.progress >= 40)
    .sort((a, b) => b.progress - a.progress);

  const inactiveStats = itemStats.filter((stats) => isDormantItem(stats));

  // Filtered Cards to display in the main feed
  const displayedStats =
    feedFilter === 'close'
      ? closeToGoalStats
      : feedFilter === 'inactive'
      ? inactiveStats
      : itemStats;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <h1 className="page-title">오늘의 소비</h1>
        {consecutiveStreak > 0 && <span className="flex items-center gap-1 text-sm font-semibold"><Flame size={18} className="text-orange-600"/>{consecutiveStreak}일 연속 기록</span>}
      </div>
      <div className="overview">
        <TodayStoriesTray stats={itemStats} records={records} onToggleToday={onToggleToday}/>
        <section className="summary">
          <div className="flex justify-between items-center">
            <h2 className="font-bold">평균 목표 진행률</h2>
            {onNavigateToAnalytics && <button className="flex gap-2 items-center text-sm py-3" onClick={onNavigateToAnalytics}>분석 보기 <ArrowRight size={16}/></button>}
          </div>
          <div className="flex gap-5 items-center my-3">
            <div className="progress-ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#ffffff26" strokeWidth="8"/>
                <circle cx="50" cy="50" r="45" fill="none" stroke="#a5edc4" strokeWidth="8" pathLength="100"
                  strokeDasharray={Math.min(100,overallScore.averageProgress) + ' 100'} transform="rotate(-90 50 50)"/>
              </svg>
              {overallScore.averageProgress}%
            </div>
            <div className="text-sm space-y-1">
              <p className="font-bold text-base">{overallScore.grade}</p>
              <p>목표 달성 {completedGoalsCount} / {totalItemsCount}개</p>
              <p>최근 7일 기록 {thisWeekRecordsCount}건</p>
            </div>
          </div>
          <p className="text-sm text-emerald-100">{overallScore.comment}</p>
          <div className="flex gap-4 flex-wrap text-sm border-t border-white/20 pt-4 mt-4">
            {categoryWorth.map(cat => <span key={cat.category}>{cat.label} <b>{cat.averageProgress}%</b></span>)}
          </div>
        </section>
      </div>

      <section className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <button onClick={onNavigateToItems} className="flex items-center gap-2 font-bold text-xl py-2">내 소비 <ArrowRight size={18}/></button>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setFeedFilter('all')}
              className={`px-2.5 min-h-11 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                feedFilter === 'all'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900'
              }`}
            >
              전체 ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFeedFilter('close')}
              className={`px-2.5 min-h-11 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1 ${
                feedFilter === 'close'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>목표 임박</span>
              <span>({closeToGoalStats.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setFeedFilter('inactive')}
              className={`px-2.5 min-h-11 text-xs font-bold rounded-xl transition-all whitespace-nowrap flex items-center gap-1 ${
                feedFilter === 'inactive'
                  ? 'bg-amber-600 text-white shadow-2xs'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>잠자는 소비</span>
              <span>({inactiveStats.length})</span>
            </button>
          </div>
        </div>

        {feedFilter === 'inactive' && (
          <p className="text-xs text-slate-500 leading-relaxed px-1">
            사용 중인 횟수·시간 기록 항목 중, 사용 기록이 없거나 마지막 기록일부터 7일 이상 지난 소비예요.
            새로 등록한 항목도 기록이 없으면 포함되며, 일수 자동 계산 항목은 제외돼요. 실제 사용 여부가 아닌 기록 기준이에요.
          </p>
        )}

        {/* Card Grid */}
        {displayedStats.length === 0 ? (
          <div className="py-12 text-center rounded-3xl border border-dashed border-slate-200 bg-white p-6">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">해당하는 소비 항목이 없습니다</p>
            <p className="text-xs text-slate-400 mt-1">
              상단 필터에서 '전체'를 선택해 보세요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayedStats.map((stats) => (
              <ItemCard
                key={stats.item.id}
                stats={stats}
                onClick={() => onSelectItem(stats.item)}
                onQuickAddOne={(e) => onQuickAddOne(stats.item, e)}
                onOpenLogModal={(e) => {
                  e.stopPropagation();
                  onOpenLogModal(stats.item);
                }}
                onOpenReceipt={
                  onOpenReceipt
                    ? (e) => {
                        e.stopPropagation();
                        onOpenReceipt(stats);
                      }
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
