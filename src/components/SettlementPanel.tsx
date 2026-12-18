import { useState } from 'react';
import type { ItemStats, Settlement, ItemStatus } from '../types';
import { formatKRW, getDaysOwned, getTodayDateString } from '../utils/calculator';
import { endLabels, settlementError } from '../utils/lifecycle';

interface Props {
  stats: ItemStats;
  latest: string;
  change: (status: ItemStatus, end?: Settlement) => boolean;
}

export function SettlementPanel({ stats, latest, change }: Props) {
  const { item, totalSpent, totalUsage } = stats;
  const saved = item.settlement;
  const today = getTodayDateString();
  const [date, setDate] = useState(saved?.date ?? today);
  const [sale, setSale] = useState(saved?.sale ? String(saved.sale) : '');
  const [mode, setMode] = useState<Settlement['reason'] | 'resume' | null>(null);
  const active = item.status === 'active';
  const reason = mode && mode !== 'resume' ? mode : null;
  const draft = reason ? { reason, date, sale: reason === 'sold' ? Number(sale) : 0 } : undefined;
  const error = reason === 'sold' && !/^\d+$/.test(sale) ? '판매 금액을 원 단위로 입력해 주세요.'
    : draft ? settlementError(item, draft, latest, today) : '';
  const end = draft ?? saved;
  const amount = totalSpent - (end?.sale ?? 0);
  const days = item.usageMethod === 'days';
  const quantity = days ? getDaysOwned(item.purchaseDate, date) : totalUsage;
  const unit = days ? '일' : item.usageUnit;

  function save(status: ItemStatus, settlement?: Settlement) {
    if (change(status, settlement)) setMode(null);
  }
  return <section className="settlement" aria-label="사용 관리">
    <h3>{reason ? endLabels[reason] : saved ? endLabels[saved.reason] + ' · ' + saved.date :
      active ? '사용 관리' : item.status === 'archived' ? '보관 중' : '사용 종료'}</h3>
    {draft && <>
      <label>종료일<input type="date" min={latest > item.purchaseDate ? latest : item.purchaseDate}
        max={today} value={date} onChange={e => setDate(e.target.value)}/></label>
      {reason === 'sold' && <label>판매 금액 (원)<input inputMode="numeric" placeholder="받은 금액" value={sale}
        onChange={e => setSale(e.target.value.replaceAll(',', ''))}/></label>}
      {reason === 'cancelled' && <p>Valumin에 해지 내역만 기록해요. 실제 자동 결제는 구독한 서비스에서 직접 해지해 주세요. 이미 결제한 금액은 전액 포함해요.</p>}
      {error && <p role="alert">{error}</p>}
    </>}
    {end && !error && <dl aria-live="polite">
      <div><dt>{item.category === 'subscription' ? '누적 결제액' : '구매가'}</dt><dd>{formatKRW(totalSpent)}</dd></div>
      {end.reason === 'sold' && <>
        <div><dt>판매 금액</dt><dd>−{formatKRW(end.sale)}</dd></div>
        <div><dt>실제 부담액</dt><dd>{formatKRW(Math.max(0, amount))}</dd></div>
        {amount < 0 && <div><dt>판매 차익</dt><dd>{formatKRW(-amount)}</dd></div>}
      </>}
      {end.sale > 0 && quantity > 0 && <div><dt>판매 전 단가</dt><dd>{formatKRW(totalSpent / quantity)} / {unit}</dd></div>}
      <div><dt>총 {quantity}{unit}</dt><dd>{quantity || amount <= 0 ? formatKRW(Math.max(0, amount) / (quantity || 1)) + ' / ' + unit : '사용 기록 없음'}</dd></div>
    </dl>}
    {mode === 'resume' && <p>종료일과 판매 금액을 지우고 기존 사용 기록을 이어가요. 구독 결제에는 영향이 없어요.</p>}
    <div className="end-actions">
      {mode ? <>
        <button onClick={() => {setMode(null); setDate(saved?.date ?? today); setSale(saved?.sale ? String(saved.sale) : '');}}>취소</button>
        <button disabled={!!error} onClick={() => draft ? save('completed', draft) : save('active')}>
          {draft ? '정산 확정' : '다시 사용하기'}
        </button>
      </> : active ? <>
        {item.category === 'item' && <button onClick={() => setMode('sold')}>중고 판매</button>}
        {item.category === 'subscription' && <button onClick={() => setMode('cancelled')}>해지 기록</button>}
        <button onClick={() => setMode('ended')}>사용 종료</button>
        <button onClick={() => save('archived')}>보관</button>
      </> : <>
        {saved && <button onClick={() => setMode(saved.reason)}>정산 수정</button>}
        <button onClick={() => saved ? setMode('resume') : save('active')}>{saved ? '정산 취소' : '다시 사용하기'}</button>
      </>}
    </div>
  </section>;
}
