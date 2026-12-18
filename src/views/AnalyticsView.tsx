import { ValueReview } from '../components/ValueReview';
import { MonthlyReview } from '../components/MonthlyReview';
import { ItemArt } from '../components/ItemArt';
import { bestPurchases, datedUsage } from '../utils/report';
import React, { useMemo } from 'react';
import {
  PieChart,
  TrendingUp,
  Award,
} from 'lucide-react';
import { WorthItem, UsageRecord, BillingPeriod, ItemStats } from '../types';
import {
  formatKRW,
  getTodayDateString,
  calculateOverallWorthScore,
  calculateCategoryWorthStats,
} from '../utils/calculator';

interface AnalyticsViewProps {
  items: WorthItem[];
  itemStats: ItemStats[];
  records: UsageRecord[];
  billingPeriods: BillingPeriod[];
  onSelectItem: (item: WorthItem) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  items,
  itemStats,
  records: allRecords, billingPeriods,
  onSelectItem,
}) => {
  const best = useMemo(() => bestPurchases(itemStats), [itemStats]);
  const [tab, setTab] = React.useState('monthly');
  const today = getTodayDateString();
  const records = useMemo(() => datedUsage(items, allRecords, today), [items, allRecords, today]);
  // 1. Total Registered Purchase Price (non-duplicated)
  const totalPurchasePrice = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.purchasePrice || 0), 0);
  }, [items]);

  // 2. Category spending breakdown
  const categorySpending = useMemo(() => {
    const cats: Record<string, { label: string; amount: number; count: number; color: string }> = {
      item: { label: '물건', amount: 0, count: 0, color: 'bg-emerald-500' },
      subscription: { label: '구독', amount: 0, count: 0, color: 'bg-blue-500' },
      membership: { label: '회원권', amount: 0, count: 0, color: 'bg-amber-500' },
      other: { label: '기타', amount: 0, count: 0, color: 'bg-purple-500' },
    };

    items.forEach((it) => {
      if (cats[it.category]) {
        cats[it.category].amount += it.purchasePrice;
        cats[it.category].count += 1;
      }
    });

    return Object.entries(cats).map(([key, val]) => ({
      key,
      ...val,
      percentage: totalPurchasePrice > 0 ? Math.round((val.amount / totalPurchasePrice) * 100) : 0,
    }));
  }, [items, totalPurchasePrice]);

  // 3. Goal Progress Distribution
  const progressBuckets = useMemo(() => {
    const buckets = [
      { label: '0~24%', desc: '시작 단계', count: 0, color: 'bg-slate-300' },
      { label: '25~49%', desc: '사용 중', count: 0, color: 'bg-amber-400' },
      { label: '50~74%', desc: '절반 돌파', count: 0, color: 'bg-teal-400' },
      { label: '75~99%', desc: '거의 달성', count: 0, color: 'bg-emerald-400' },
      { label: '100%', desc: '목표 달성', count: 0, color: 'bg-emerald-600' },
    ];

    itemStats.forEach((s) => {
      if (s.isGoalAchieved || s.progress >= 100) buckets[4].count += 1;
      else if (s.progress >= 75) buckets[3].count += 1;
      else if (s.progress >= 50) buckets[2].count += 1;
      else if (s.progress >= 25) buckets[1].count += 1;
      else buckets[0].count += 1;
    });

    return buckets;
  }, [itemStats]);

  // 4. TOP 5 Goal Completion Ranking (comparing standardized achievement rate %)
  const topRankings = useMemo(() => {
    return [...itemStats].sort((a, b) => b.progress - a.progress).slice(0, 5);
  }, [itemStats]);

  // 5. Closest to Goal
  const closestToGoal = useMemo(() => {
    return [...itemStats]
      .filter((s) => s.item.status === 'active' && !s.isGoalAchieved)
      .sort((a, b) => b.progress - a.progress)
      .slice(0, 3);
  }, [itemStats]);

  // 7. Last 7 Days Activity chart data
  const last7DaysChart = useMemo(() => {
    const days: { dateStr: string; label: string; count: number }[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = getTodayDateString(d);
      const dayName = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
      const label = `${d.getMonth() + 1}/${d.getDate()} (${dayName})`;

      const count = records.filter((r) => r.usedAt === dateStr).length;
      days.push({ dateStr, label, count });
    }

    const maxCount = Math.max(1, ...days.map((d) => d.count));
    return { days, maxCount };
  }, [records]);

  // 8. Last 30 Days Activity Summary
  const last30DaysCount = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    const cutoffDate = getTodayDateString(thirtyDaysAgo);
    return records.filter((r) => r.usedAt >= cutoffDate).length;
  }, [records]);

  // Overall & Category Worth Break-Even Calculations
  const overallScore = useMemo(() => calculateOverallWorthScore(itemStats), [itemStats]);
  const categoryWorth = useMemo(() => calculateCategoryWorthStats(itemStats), [itemStats]);

  const bestCategory = useMemo(() => {
    if (categoryWorth.length === 0) return null;
    return [...categoryWorth].sort((a, b) => b.averageProgress - a.averageProgress)[0];
  }, [categoryWorth]);

  const needsAttentionCategory = useMemo(() => {
    if (categoryWorth.length < 2) return null;
    const sorted = [...categoryWorth].sort((a, b) => a.averageProgress - b.averageProgress);
    return sorted[0].averageProgress < 50 ? sorted[0] : null;
  }, [categoryWorth]);

  // If no items, show friendly guidance
  if (items.length === 0) {
    return (
      <div className="py-16 text-center rounded-2xl border border-dashed border-slate-200 bg-white p-6">
        <PieChart className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">분석할 소비 데이터가 없습니다</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
          소비를 등록하고 사용을 기록하면 카테고리별 지출, 달성률 랭킹, 주간 활동 추이를 확인할 수 있습니다.
        </p>
      </div>
    );
  }

  return (
    <div className="report space-y-5">
      <div>
        <h1 className="page-title">소비 가치 분석</h1>
        <div className="filter-line mt-3">
          <button aria-pressed={tab === "monthly"} onClick={() => setTab("monthly")}>월간 리포트</button>
          <button aria-pressed={tab === 'value'} onClick={() => setTab('value')}>예측·만족도</button>
          <button aria-pressed={tab === 'all'} onClick={() => setTab('all')}>전체 분석</button>
        </div>
      </div>
      {tab === 'value' ? <ValueReview stats={itemStats} records={records} today={today} select={onSelectItem}/> :
        tab === 'monthly' ? <MonthlyReview items={items} stats={itemStats} entries={records} periods={billingPeriods} today={today} onSelectItem={onSelectItem}/> : <>
      <div className="best-purchases">
        <h2 className="text-lg font-bold">목표 단가를 달성한 물건</h2>
        <p className="text-sm text-slate-500 mt-1">{best.length
          ? '사용 중인 물건을 목표 대비 실제 단가가 낮은 순으로 정렬했어요.'
          : '직접 기록한 유료 물건이 목표 단가에 도달하면 여기에 보여요.'}</p>
        {best.map(({item, currentUnitCost, totalUsage, ratio}) =>
          <button key={item.id} className="review-row" onClick={() => onSelectItem(item)}>
            <ItemArt item={item}/>
            <span><b>{item.name}</b><small>총 {totalUsage}{item.usageUnit} · 목표 {formatKRW(item.targetUnitCost)}/{item.usageUnit}</small></span>
            <div className="text-right"><b>{formatKRW(currentUnitCost)}/{item.usageUnit}</b>
              <small>{ratio > 0.99 ? '목표 달성' : '목표보다 ' + Math.floor((1-ratio)*100 + 1e-8) + '% 낮음'}</small>
            </div>
          </button>)}
      </div>
      <div className="grid md:grid-cols-2 gap-8">
        <section className="report-score space-y-3">
          <h2 className="font-bold">평균 목표 진행률</h2>
          <div className="flex flex-wrap items-baseline gap-3">
            <strong className="text-5xl">{overallScore.averageProgress}%</strong>
            <span className="text-sm">{overallScore.grade}</span>
          </div>
          <div className="meter"><div style={{width: Math.min(100, overallScore.averageProgress) + '%'}}/></div>
          <p className="text-sm">{overallScore.comment}</p>
          <p className="text-sm border-t border-white/20 pt-3">구매 금액에 비례해 계산하면 <b>{overallScore.weightedProgress}%</b></p>
        </section>
      {/* Recent 7 Days Activity Chart (Interactive Clean SVG) */}
      <section className="min-w-0 p-3 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900">최근 7일 기록</h3>
          <span className="text-xs text-slate-400">
            총 {last7DaysChart.days.reduce((s, d) => s + d.count, 0)}건
          </span>
        </div>

        <div className="flex items-end justify-between gap-1 h-40 pt-4 pb-2">
          {last7DaysChart.days.map((day) => {
            const heightPercent =
              day.count > 0 ? (day.count / last7DaysChart.maxCount) * 100 : 0;
            return (
              <div key={day.dateStr} className="flex-1 flex flex-col items-center gap-2 group">
                <span className="text-xs font-bold text-slate-600 ">
                  {day.count}
                </span>
                <div className="w-full max-w-[26px] flex items-end h-24 overflow-hidden p-0.5">
                  <div
                    className={`w-full rounded-t-sm transition-all duration-300 ${
                      day.count > 0
                        ? 'bg-emerald-600'
                        : 'bg-slate-200'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap">
                  {day.label.split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      </div>
      <dl className="metrics">
        <div><dt>등록한 구매 금액</dt><dd>{formatKRW(totalPurchasePrice)}</dd><small>총 {items.length}개 항목</small></div>
        <div><dt>목표 달성</dt><dd>{overallScore.achievedCount} / {overallScore.totalCount}개</dd><small>전체의 {Math.round(overallScore.achievedCount / items.length * 100)}%</small></div>
        <div><dt>최근 30일 기록</dt><dd>{last30DaysCount}건</dd><small>누적 {records.length}건</small></div>
      </dl>

      {/* 3. Category Average Break-Even Section ("카테고리별 목표 진행률 & 활용도") */}
      {categoryWorth.length > 0 && (
        <section className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h3 className="font-bold text-lg">분야별 평균 진행률</h3>
            </div>

            {bestCategory && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/70 text-xs font-semibold text-emerald-800 shrink-0">
                <span>진행률 1위</span>
                <strong className="text-emerald-900">{bestCategory.label} ({bestCategory.averageProgress}%)</strong>
              </div>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {categoryWorth.map(cat => (
              <div key={cat.category} className="py-3 grid sm:grid-cols-[1fr_2fr] items-center gap-2">
                <div>
                  <h4 className="font-bold">{cat.label} · {formatKRW(cat.totalSpend)}</h4>
                  <p className="text-sm text-slate-500">{cat.itemCount}개 중 {cat.achievedCount}개 달성</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 rounded-full flex-1 bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-600" style={{width: Math.min(100, cat.averageProgress) + '%'}}/>
                  </div>
                  <strong className="w-14 text-right">{cat.averageProgress}%</strong>
                </div>
              </div>
            ))}
          </div>
          {/* Helpful Coaching Insight */}
          {needsAttentionCategory && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs text-amber-900 flex items-start gap-2">
              <span className="text-base shrink-0"></span>
              <p>
                <strong>{needsAttentionCategory.label}</strong> 카테고리의 평균 달성률이{' '}
                <strong>{needsAttentionCategory.averageProgress}%</strong>로 상대적으로 낮아요.
                사용 기록을 쌓으면 설정한 목표 단가에 얼마나 가까워졌는지 확인할 수 있어요.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Category Spending Breakdown */}
      <section className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900">카테고리별 구매 금액</h3>

        {/* Multi-segment stacked bar */}
        <div className="w-full h-3 rounded-full bg-slate-100 flex overflow-hidden">
          {categorySpending.map((cat) => (
            <div
              key={cat.key}
              className={`${cat.color} transition-all duration-300`}
              style={{ width: `${cat.percentage}%` }}
              title={`${cat.label}: ${cat.percentage}%`}
            />
          ))}
        </div>

        {/* Legend Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {categorySpending.map((cat) => (
            <div key={cat.key} className="py-2">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className={`w-2 h-2 rounded-full ${cat.color}`} />
                <span className="font-medium">{cat.label}</span>
              </div>
              <p className="font-bold text-sm text-slate-900 mt-1">{formatKRW(cat.amount)}</p>
              <div className="flex items-center justify-between text-xs text-slate-400 mt-0.5">
                <span>{cat.count}개 항목</span>
                <span>{cat.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Goal Completion Rate Distribution */}
      <section className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900">목표 달성률 구간별 분포</h3>
        <div className="space-y-3">
          {progressBuckets.map((b) => {
            const pct = items.length > 0 ? Math.round((b.count / items.length) * 100) : 0;
            return (
              <div key={b.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {b.label} ({b.desc})
                  </span>
                  <span className="text-slate-500">
                    {b.count}개 ({pct}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`${b.color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rankings Section: TOP 5 + Closest to Goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top 5 Goal Progress */}
        <section className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-base text-slate-900">진행률 상위 5개</h3>
          </div>

          <div className="space-y-2">
            {topRankings.map((st, idx) => (
              <div
                key={st.item.id}
                onClick={() => onSelectItem(st.item)}
                className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 cursor-pointer transition-colors flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                      idx === 0
                        ? 'bg-amber-100 text-amber-800'
                        : idx === 1
                        ? 'bg-slate-200 text-slate-700'
                        : idx === 2
                        ? 'bg-amber-50 text-amber-900'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="font-bold text-slate-800 truncate">{st.item.name}</p>
                    <p className="text-slate-400 text-xs">
                      {formatKRW(st.item.purchasePrice)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-bold text-emerald-600 text-sm">{st.progress}%</span>
                  <p className="text-xs text-slate-400">
                    {st.isGoalAchieved ? '달성' : st.item.status === 'completed' ? '사용 종료' : st.item.status === 'archived' ? '보관' : '진행 중'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Closest & Inactive summary */}
        <section className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-base text-slate-900">목표 달성까지 가장 가까운 소비</h3>
          </div>

          {closestToGoal.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              현재 진행 중인 목표가 없어요.
            </p>
          ) : (
            <div className="space-y-2">
              {closestToGoal.map((st) => (
                <div
                  key={st.item.id}
                  onClick={() => onSelectItem(st.item)}
                  className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 cursor-pointer transition-colors flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-bold text-slate-800 truncate">{st.item.name}</p>
                    <p className="text-slate-500 text-xs mt-0.5">
                      남은 {st.remainingUsage}
                      {st.item.usageMethod === 'days' ? '일' : st.item.usageUnit} 사용 시 내 목표 달성!
                    </p>
                  </div>
                  <span className="font-bold text-slate-700">{st.progress}%</span>
                </div>
              ))}
            </div>
          )}

        </section>
      </div>
      </>}
    </div>
  );
};
