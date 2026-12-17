import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { WorthItem, UsageRecord, BillingPeriod } from '../types';
import { formatKRW } from '../utils/calculator';
import { monthOffset, monthlyReport, reviewItems } from '../utils/report';

interface Props {
  items: WorthItem[];
  entries: UsageRecord[];
  periods: BillingPeriod[];
  today: string;
  onSelectItem: (item: WorthItem) => void;
}

export function MonthlyReview({ items, entries, periods, today, onSelectItem }: Props) {
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const first = [...items.map(i => i.purchaseDate), ...entries.map(r => r.usedAt), ...periods.map(b => b.periodStart)]
    .reduce((min, day) => day < min ? day.slice(0, 7) : min, current);
  const report = monthlyReport(items, entries, periods, month, today);
  const { subscriptions, dormant } = reviewItems(items, entries, periods, today);
  const [year, number] = month.split('-');
  return <div className="month-review">
    <div className="month-select">
      <button aria-label="이전 달" disabled={month <= first} onClick={() => setMonth(monthOffset(month,-1))}><ChevronLeft/></button>
      <h2 aria-live="polite">{year}년 {Number(number)}월</h2>
      <button aria-label="다음 달" disabled={month >= current} onClick={() => setMonth(monthOffset(month,1))}><ChevronRight/></button>
    </div>
    <div className="month-totals">
      <div>등록한 지출<strong>{formatKRW(report.total)}</strong></div>
      <div>기록한 날<strong>{report.days}일</strong></div>
      <div>사용 기록<strong>{report.count}건</strong></div>
    </div>
    <p>구독료는 결제 기간 시작일에, 그 외 지출은 구매일에 집계해요. 초기 누적량은 사용 기록에서 제외해요.</p>
    {report.rows.length === 0 && <p className="py-6">이달에 등록한 지출과 사용 기록이 없어요.</p>}
    {report.rows.map(({item, usage, paid}) => <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
      <span><b>{item.name}</b><small>{usage ? usage + item.usageUnit + ' 사용' : item.usageMethod === 'days' ? '기간 자동 계산' : '사용 기록 없음'}</small></span>
      <b>{paid ? formatKRW(paid) : '지출 없음'}</b><ChevronRight size={16}/>
    </button>)}
    {month !== current ? <button className="back-to-now" onClick={() => setMonth(current)}>이번 달 구독과 미사용 항목 보기</button> :
      <div className="review-columns">
        <div>
          <h2>구독 점검</h2>
          {!subscriptions.length && <p>사용 중인 구독이 없어요.</p>}
          {subscriptions.map(row => {
            const {item, period, usage, remaining, left, verdict, reason} = row;
            return <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
              <span><b>{item.name}</b>
                {period ? <>
                  <small>{period.periodStart.slice(5).replace('-','/')} ~ {period.periodEnd.slice(5).replace('-','/')} · {formatKRW(period.amount)} · {usage}{item.usageUnit} 사용</small>
                  <small>{usage ? formatKRW(period.amount / usage) + '/' + item.usageUnit : '사용 기록 없음'} · 목표 {formatKRW(item.targetUnitCost)}/{item.usageUnit}</small>
                  <strong>{verdict} · {remaining ? '목표까지 ' + remaining + item.usageUnit : '목표 달성'} · {left ? left + '일 남음' : '오늘 종료'}</strong>
                </> : <small>{reason}</small>}
              </span><ChevronRight size={16}/>
            </button>;
          })}
          {!!subscriptions.length && <p>결제 기간 7일째부터 종료까지 3일 이내에 목표를 못 채우면 해지·변경을 제안해요. 빠진 기록도 확인하세요.</p>}
        </div>
        <div>
          <h2>7일 이상 기록이 없는 소비</h2>
          {!dormant.length && <p>기록이 뜸한 항목이 없어요.</p>}
          {dormant.map(({item, last, gap}) => <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
            <span><b>{item.name}</b><small>{last ? '최근 기록 ' + last : '구매 후 기록 없음'}</small></span>
            <strong>{gap}일째</strong><ChevronRight size={16}/>
          </button>)}
        </div>
      </div>}
  </div>;
}
