import test from 'node:test';
import assert from 'node:assert/strict';
import { forecastGoal, comparePlans } from '../src/utils/planning.ts';

const item = { id: 'a', purchaseDate: '2024-01-01', usageMethod: 'usage', status: 'active' };
const stats = { item, remainingUsage: 3 };
const record = (usedAt, quantity = 1) => ({ usedAt, itemId: 'a', quantity });
const today = '2024-02-28';
const records = [record('2024-02-01'), record(today, 2)];
test('최근 28일의 실제 사용량만 반영', () => {
  const extra = [record('2024-01-31', 7), record('2024-02-29', 9),
    { ...record(today, 99), note: '초기 누적 사용량' }, { ...record(today, 7), itemId: 'b' }];
  assert.equal(forecastGoal(stats, [...records, ...extra], today).target, '2024-03-27');
});
test('이틀 미만 또는 구매 후 7일 미만이면 보류', () => {
  assert.equal(forecastGoal(stats, [record(today), record(today)], today).kind, 'insufficient');
  assert.equal(forecastGoal({...stats, item: {...item, purchaseDate:'2024-02-23'}},
    [record('2024-02-23'), record(today)], today).kind, 'insufficient');
});
test('보유 기간은 윤일과 만료일을 반영', () => {
  const result = forecastGoal({...stats, item:{...item, usageMethod:'days', expirationDate:'2024-03-01'}}, [], today);
  assert.equal(result.target, '2024-03-02');
  assert.equal(result.afterExpiry, true);
});
test('종료 및 달성한 항목은 추정 생략', () => {
  assert.equal(forecastGoal({...stats, isGoalAchieved:true}, [], today), null);
  assert.equal(forecastGoal({...stats, item:{...item, status:'archived'}}, [], today), null);
});
test('단가와 같은 수준에 도달할 최소 사용량은 반올림 전 값으로 계산', () => {
  const result = comparePlans({price:'120000', usage:'80'}, {price:'180000', usage:'150'}, '회');
  assert.deepEqual(result, {costs:[1500,1200], difference:300, match:120});
  assert.equal(comparePlans({price:'100',usage:'3'}, {price:'101',usage:'2'}, '시간').match, 3.5);
});
test('잘못된 가격, 0회, 소수 횟수는 계산하지 않음', () => {
  const a = {price:'100', usage:'1'};
  for (const b of [{price:'-1',usage:'1'}, {price:'2',usage:'0'}, {price:'2',usage:'0.5'}]) {
    assert.equal(comparePlans(a,b,'회').difference,null);
  }
});
