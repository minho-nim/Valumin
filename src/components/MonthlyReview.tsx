import { UsageCalendar } from './UsageCalendar';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ItemStats, WorthItem, UsageRecord, BillingPeriod } from '../types';
import { formatKRW } from '../utils/calculator';
import { monthOffset, monthlyReport, reviewItems } from '../utils/report';
import { ItemArt } from './ItemArt';

interface Props {
  items: WorthItem[];
  stats: ItemStats[];
  entries: UsageRecord[];
  periods: BillingPeriod[];
  today: string;
  onSelectItem: (item: WorthItem) => void;
}

export function MonthlyReview({ items, stats, entries, periods, today, onSelectItem }: Props) {
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const [calendar, setCalendar] = useState(false);
  const [threshold, setThreshold] = useState(7);
  const first = [...items.map(i => i.purchaseDate), ...entries.map(r => r.usedAt), ...periods.map(b => b.periodStart)]
    .reduce((min, day) => day < min ? day.slice(0, 7) : min, current);
  const report = monthlyReport(items, entries, periods, month, today);
  const { subscriptions, dormant } = reviewItems(items, entries, periods, today);
  const quiet = dormant.filter(row => row.gap >= threshold);
  const [year, number] = month.split('-');
  const peak = Math.max(1, ...report.daily.map(d => d.count));
  return <div className="month-review">
    <div className="month-select">
      <button aria-label="이전 달" disabled={month <= first} onClick={() => setMonth(monthOffset(month,-1))}><ChevronLeft/></button>
      <h2 aria-live="polite">{year}년 {Number(number)}월</h2>
      <button aria-label="다음 달" disabled={month >= current} onClick={() => setMonth(monthOffset(month,1))}><ChevronRight/></button>
    </div>
    <div className="month-totals">
      <div>{report.net < 0 ? '순수입' : report.sold ? '순지출' : '등록한 지출'}<strong>{formatKRW(Math.abs(report.net))}</strong></div>
      <div>기록한 날<strong>{report.days}일</strong></div>
      <div>사용 기록<strong>{report.count}건</strong></div>
    </div>
    {!!report.sold && <p>지출 {formatKRW(report.total)} · 판매 수입 {formatKRW(report.sold)}</p>}
    <button className="calendar-toggle" aria-expanded={calendar} onClick={() => setCalendar(!calendar)}>
      기록 캘린더 {calendar ? '닫기' : '열기'}
    </button>
    {calendar ? <UsageCalendar key={month} days={report.daily} entries={entries} today={today} items={items} select={onSelectItem}/> :
      report.count > 0 && <>
      <div className="record-bars" role="img" aria-label={'날짜별 기록 수. ' + report.daily.filter(d => d.count).map(d => Number(d.date.slice(-2))+'일 '+d.count+'건').join(', ')}>
        {report.daily.map(({date,count}) => <i key={date} title={date+' · '+ count+'건'} data-future={date > today}
          data-used={count > 0} style={{height: count ? 16 + 84 * count / peak + '%' : 3}}/>)}
      </div>
      <div className="record-axis"><span>1일</span><span>일별 기록 수</span><span>{report.daily.length}일</span></div>
    </>}
    {!!report.best.length && <div className="month-best">
      <h2>가장 자주 쓴 물건</h2>
      {report.best.map(({item,days,usage}) => {
        const currentStats = stats.find(s => s.item.id === item.id);
        return <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
          <ItemArt item={item}/>
          <span><b>{item.name}</b>
            <small>이달 {days}일 기록 · {usage}{item.usageUnit} 사용</small>
            {month === current && currentStats && <small>{item.settlement ? '최종' : '누적'} {currentStats.unitCostFormatted} · 목표 {currentStats.targetCostFormatted}</small>}
          </span><ChevronRight size={16}/>
        </button>;
      })}
    </div>}
    {!report.rows.length ? <p className="py-6">이달에 등록한 지출과 판매, 사용 기록이 없어요.</p> :
      <details className="ledger" key={month}>
        <summary>이달의 소비 내역 · {report.rows.length}개</summary>
        {report.rows.map(({item, usage, paid, sale}) => <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
          <span><b>{item.name}</b><small>{usage ? usage + item.usageUnit + ' 사용' : item.usageMethod === 'days' ? '기간 자동 계산' : '사용 기록 없음'}</small></span>
          <div>{!!paid && <b>{formatKRW(paid)}</b>}{!!sale && <small>판매 {formatKRW(sale)}</small>}{!sale && !paid && '지출 없음'}</div><ChevronRight size={16}/>
        </button>)}
        <p>구독료는 결제 기간 시작일, 구매는 구매일, 판매는 종료일에 반영해요. 초기 누적량은 월간 기록에서 제외해요.</p>
      </details>}
    {month !== current ? <button className="back-to-now" onClick={() => setMonth(current)}>이번 달로 돌아가기</button> :
      <div className="review-columns">
        <div>
          <h2>구독 점검</h2>
          {!subscriptions.length && <p>사용 중인 구독이 없어요.</p>}
          {subscriptions.map(({item, period, usage, remaining, left, verdict, reason, previousCost}) =>
            <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
              <span><b>{item.name}</b>
                {period ? <>
                  <small>{period.periodStart.slice(5).replace('-','/')} ~ {period.periodEnd.slice(5).replace('-','/')} · {formatKRW(period.amount)} · {usage}{item.usageUnit} 사용</small>
                  <small>이번 기간 {usage ? formatKRW(period.amount / usage) + '/' + item.usageUnit : '기록 없음'} · 목표 {formatKRW(item.targetUnitCost)}/{item.usageUnit}</small>
                  {previousCost != null && <small>지난 결제 기간 {formatKRW(previousCost)}/{item.usageUnit}</small>}
                  <strong>{usage || !period.amount ? verdict : '빠진 기록 확인'} · {left ? left + '일 남음' : '오늘 종료'}</strong>
                  {!!remaining && <small>목표까지 {remaining}{item.usageUnit} 더 사용해야 해요.</small>}
                </> : <small>{reason}</small>}
              </span><ChevronRight size={16}/>
            </button>)}
          {!!subscriptions.length && <details className="review-help"><summary>구독 판단 기준</summary>
            <p>기록이 있는 유료 구독이 목표를 달성하면 유지 검토로 표시해요. 결제 기간 7일째부터 종료까지 3일 이내에 목표를 못 채우면 해지·변경을 제안해요. 지난 기간은 결제가 끝난 전체 기간 기준이에요.</p>
          </details>}
        </div>
        <div>
          <div className="quiet-heading"><h2>기록이 뜸한 소비</h2>
            <select aria-label="미기록 기간" value={threshold} onChange={e => setThreshold(Number(e.target.value))}>
              {[7,14,30].map(n => <option key={n} value={n}>{n}일 이상</option>)}
            </select>
          </div>
          {!quiet.length && <p>{threshold}일 이상 기록이 뜸한 항목이 없어요.</p>}
          {quiet.map(({item, last, gap}) => <button className="review-row" key={item.id} onClick={() => onSelectItem(item)}>
            <span><b>{item.name}</b><small>{last ? '최근 기록 ' + last : '구매 후 기록 없음'}</small></span>
            <strong>{gap}일째</strong><ChevronRight size={16}/>
          </button>)}
        </div>
      </div>}
  </div>;
}
