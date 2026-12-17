import { useState } from 'react';
import type { UsageUnit } from '../types';
import { formatKRW } from '../utils/calculator';
import { comparePlans } from '../utils/planning';

interface PlannerProps {
  price: string;
  usage: string;
  unit: UsageUnit;
  onApply: (price: string, usage: string, unit: UsageUnit) => void;
}

export function PurchasePlanner({ price, usage, unit, onApply }: PlannerProps) {
  const [measure, setMeasure] = useState(unit);
  const [plans, setPlans] = useState([{ price, usage }, { price: '', usage: '' }]);
  const [a, b] = plans;
  const result = comparePlans(a, b, measure);

  return (
    <section className="overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
      <p className="text-sm text-slate-600">두 후보의 가격과 예상 사용량을 입력하세요. 구독이라면 같은 기간의 금액과 사용량으로 비교하세요.</p>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {(['회', '시간', '일'] as const).map((u, i) =>
          <button key={u} type="button" aria-pressed={measure === u}
            className="text-sm rounded-lg font-semibold aria-pressed:bg-white aria-pressed:text-emerald-700 aria-pressed:shadow-sm"
            onClick={() => setMeasure(u)}>{['사용 횟수', '사용 시간', '보유 일수'][i]}</button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {plans.map((plan, i) => {
          const key = i ? 'B' : 'A';
          const cost = result.costs[i];
          return (
            <fieldset key={key} className="min-w-0 space-y-3">
              <legend className="font-bold mb-2">후보 {key}</legend>
              {(['price', 'usage'] as const).map(field => {
                const isPrice = field === 'price';
                const label = isPrice ? '가격 (원)' : '예상 사용량 (' + measure + ')';
                return (
                  <label key={field} className="block text-slate-600">{label}
                    <input type="text" inputMode={!isPrice && measure === '시간' ? 'decimal' : 'numeric'}
                      className="mt-1 w-full px-3 border border-slate-200 rounded-xl text-slate-900"
                      placeholder={isPrice ? (i ? '180000' : '120000') : (i ? '150' : '80')}
                      aria-label={key + ' ' + label} value={plan[field]}
                      onChange={e => {
                        const value = e.target.value.replaceAll(',', '');
                        setPlans(plans.map((p, j) => i === j ? { ...p, [field]: value } : p));
                      }}/>
                  </label>
                );
              })}
              <p className="font-bold text-lg">{cost == null ? '—' : formatKRW(cost)} <small>/ {measure}</small></p>
              <button type="button" disabled={cost == null}
                className="w-full rounded-xl text-sm font-bold bg-emerald-50 text-emerald-800 disabled:bg-slate-100 disabled:text-slate-500"
                onClick={() => onApply(plan.price, plan.usage, measure)}>{key}로 등록 준비</button>
            </fieldset>
          );
        })}
      </div>
      <div className="rounded-2xl bg-[#104b3c] text-white p-4 space-y-2" aria-live="polite">
        {result.difference == null ? <p className="text-sm">가격은 1원 이상, 사용량은 {measure === '시간' ? '0.5시간' : '1' + measure} 단위로 입력하세요.</p> :
          <>
            <p className="font-bold">{result.difference === 0 ? '두 후보의 단가가 같아요.' :
              (result.difference > 0 ? 'B' : 'A') + '의 단가가 ' +
              (Math.abs(result.difference) < 1 ? '1원 미만' : formatKRW(Math.abs(result.difference))) + ' 더 낮아요.'}</p>
            {result.match != null && <p className="text-sm text-emerald-100">B를 총 {result.match.toLocaleString('ko-KR')}{measure} 이상 쓰면 A의 예상 단가 이하가 돼요.</p>}
          </>}
      </div>
      <p className="text-xs text-slate-500">금액은 원 단위로 반올림해요. 선택한 후보의 가격과 목표를 등록 화면에 옮기고, 등록을 완료할 때만 저장해요.</p>
    </section>
  );
}
