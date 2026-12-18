import type { ItemStats, UsageRecord, WorthItem } from '../types';
import { forecastGoal, projectedCost } from '../utils/planning';
import { formatKRW, getDaysOwned } from '../utils/calculator';
import { ItemArt } from './ItemArt';

export function ValueReview({stats, records, today, select}: {
  stats: ItemStats[]; records: UsageRecord[]; today: string; select: (item:WorthItem)=>void;
}) {
  const rated = stats.filter(s => s.item.satisfaction);
  const active = stats.filter(s => s.item.status === 'active');
  return <div className="month-review value-review">
    <h2>30일 뒤 사용 단가</h2>
    <p>최근 최대 28일의 사용 속도가 계속된다고 가정해요. 자동 계산은 30일 더 보유한 값이에요. 추가 결제는 포함하지 않아요.</p>
    {!active.length && <p>사용 중인 항목이 없어요.</p>}
    {active.map(s => {
      const {item} = s;
      const cost = projectedCost(s,records,today);
      const goal = forecastGoal(s,records,today);
      const unit = item.usageMethod === 'days' ? '일' : item.usageUnit;
      return <button key={item.id} className="review-row" onClick={() => select(item)}>
        <ItemArt item={item}/>
        <span><b>{item.name}</b>
          <small>{s.isGoalAchieved ? '목표 달성' : goal?.kind === 'estimate'
            ? (goal.afterExpiry ? '만료 후 예상 ' : '목표 예상일 ') + goal.target : '목표 ' + formatKRW(item.targetUnitCost) + '/' + unit}</small>
        </span>
        <span className="text-right">
          <b>{cost == null ? (item.expirationDate && getDaysOwned(today, item.expirationDate) <= 30 ? '만료 예정' : '기록 부족') : formatKRW(cost)+'/'+unit}</b>
          <small>{s.currentUnitCost == null ? '첫 기록 전' : '현재 ' + formatKRW(s.currentUnitCost)}</small>
        </span>
      </button>;
    })}
    <p>직접 기록한 항목은 구매 후 7일째부터 서로 다른 이틀 이상 기록하면 예측해요. 초기 누적량은 사용 속도에서 제외해요.</p>
    <h2>구매 만족도</h2>
    <p>만족도를 남긴 {rated.length}개 중 {rated.filter(s=>s.item.satisfaction==='만족').length}개에 만족했어요. 항목을 눌러 평가를 바꿀 수 있어요.</p>
    {stats.map(({item,isGoalAchieved}) => <button className="review-row" key={item.id} onClick={()=>select(item)}>
      <span>{item.name}<small>{isGoalAchieved ? '목표 달성' : '목표 미달성'}</small></span>
      <b>{item.satisfaction || '평가하기'}</b>
    </button>)}
  </div>;
}
