import React, { useState } from 'react';
import { Plus, ArrowRight, ChevronDown } from 'lucide-react';
import { CostExample } from '../components/CostExample';
import { WorthItem, UsageRecord, ItemStats, ToastMessage, BillingPeriod } from '../types';
import { ItemCard } from '../components/ItemCard';
import { WeekStrip } from '../components/WeekStrip';
import { CostCurve } from '../components/CostCurve';
import {
  calculateOverallWorthScore, formatKRW,
  isDormantItem,
} from '../utils/calculator';
import { nearGoal, recentUsage, frequentItem } from '../utils/home';
import { endingSubscriptions, homeReminders } from '../utils/report';

interface HomeViewProps {
  costUpdate?: ToastMessage['costUpdate'];
  items: WorthItem[];
  periods: BillingPeriod[];
  today: string;
  itemStats: ItemStats[];
  records: UsageRecord[];
  consecutiveStreak: number;
  onOpenAddItem: () => void;
  onRestore: (file: File) => void;
  onSelectItem: (item: WorthItem) => void;
  pinnedItemId?: string;
  onLog: (item: WorthItem, quantity: number, showAbove: boolean) => void;
  onNavigateToItems: () => void;
  onNavigateToAnalytics?: () => void;
  onLoadDemoData?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  items, periods, today,
  itemStats,
  records,
  consecutiveStreak,
  onOpenAddItem, onRestore,
  onSelectItem,
  pinnedItemId, onLog, costUpdate,
  onNavigateToItems,
  onNavigateToAnalytics,
  onLoadDemoData,
}) => {
  const restoreInput = React.useRef<HTMLInputElement>(null);
  const [feedFilter, setFeedFilter] = useState<'all' | 'logged' | 'favorites' | 'close' | 'inactive'>('all');
  const {renewals, quiet} = React.useMemo(() => homeReminders(items, records, periods, today),
    [items, records, periods, today]);
  const ending = React.useMemo(() => endingSubscriptions(items, records, periods, today),
    [items, records, periods, today]);

  // Keep the same buttons under the user's finger during repeated logs.
  const [autoId, setAutoId] = useState<string>();
  const recent = React.useMemo(() => recentUsage(records, today), [records, today]);
  const eligible = itemStats.filter(s => s.item.status === 'active' && s.item.usageMethod !== 'days');
  const automatic = eligible.find(s => s.item.id === autoId)
    ?? frequentItem(eligible, recent);
  React.useEffect(() => setAutoId(automatic?.item.id), [automatic?.item.id]);

  // Empty state if no items registered
  if (items.length === 0) {
    return (
      <section className="welcome">
        <div className="welcome-copy">
          <h1>한 번 쓸 때 <br/>얼마일까?</h1>
          <p>물건이나 구독을 쓰고 한 번씩 기록하세요.<br/>구매 금액을 사용량으로 나눈 단가가 보여요.</p>
        </div>
        <CostExample />
        <div className="welcome-actions">
          <button onClick={onOpenAddItem} className="primary-entry"><Plus size={18}/>첫 소비 등록하기</button>
          {onLoadDemoData && <>
            <div className="welcome-links">
              <button onClick={onLoadDemoData}>샘플 둘러보기</button>
              <button onClick={() => restoreInput.current?.click()}>백업 파일로 복원</button>
            </div>
            <p>기록은 이 브라우저에만 저장돼요.</p>
            <input hidden ref={restoreInput} type="file" accept=".json,application/json" onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) onRestore(file);
            }}/>
          </>}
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

  function renderItem(stats: ItemStats) {
    const { item } = stats;
    const review = ending.get(item.id);
    return <React.Fragment key={item.id}>
      <ItemCard recent={recent.get(item.id)} stats={stats} featured={stats === featured} pinned={stats === featured && !!pinned}
        feedback={costUpdate?.itemId === item.id ? costUpdate.message : undefined}
        onLog={(q, above) => onLog(item, q, above)} onClick={() => onSelectItem(item)}/>
      {review?.period && <details className="period-note">
        <summary>
          <span className="sr-only">{item.name} </span>
          <span>이번 결제 기간 {review.left === 0 ? '오늘' : review.left === 1 ? '내일' : review.left + '일 후'} 종료</span>
          <strong>{review.remaining ? `목표까지 ${review.remaining}${item.usageUnit}` : '목표 달성'}</strong>
          <ChevronDown size={14} aria-hidden="true"/>
        </summary>
        <p>{review.period.periodStart.slice(5).replace('-', '/')} ~ {review.period.periodEnd.slice(5).replace('-', '/')} · {formatKRW(review.period.amount)} · {review.usage}{item.usageUnit} 사용</p>
        <p>이번 기간 단가 {review.usage ? formatKRW(review.period.amount / review.usage) + '/' + item.usageUnit : '기록 전'} · 목표 {formatKRW(item.targetUnitCost)}/{item.usageUnit}</p>
      </details>}
    </React.Fragment>;
  }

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
          {featured && renderItem(featured)}
          {feedFilter === 'close' && <p className="py-3 text-sm text-slate-500">목표를 80% 이상 채운 항목을 달성에 가까운 순으로 보여줘요.</p>}
          {feedFilter === 'inactive' && <p className="py-3 text-sm text-slate-500">기록이 없거나 마지막 기록이 7일 이상 지난 항목이에요. 자동 계산은 제외해요.</p>}
          {feedFilter === 'all' && (renewals.length + quiet.length > 0) &&
            <details className="home-review">
              <summary>
                {[renewals.length ? '구독 갱신 확인 ' + renewals.length : '',
                  quiet.length ? '2주 이상 미기록 ' + quiet.length : ''].filter(Boolean).join(' · ')}
                <ChevronDown size={16} aria-hidden="true"/>
              </summary>
              {renewals.map(({item,period,left}) => <button key={item.id} onClick={() => onSelectItem(item)}>
                <span>{item.name}<small>이번 결제 {formatKRW(period.amount)} · 갱신 여부를 확인하세요</small></span>
                <b>{left === 0 ? '오늘' : left === 1 ? '내일' : left + '일 후'} 종료</b>
              </button>)}
              {quiet.map(({item,gap,last}) => <button key={item.id} onClick={() => onSelectItem(item)}>
                <span>{item.name}<small>{last ? '마지막 기록 ' + last : '구매 이후 기록 없음'}</small></span>
                <b>{gap}일째</b>
              </button>)}
            </details>}
          {visible.map(renderItem)}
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
