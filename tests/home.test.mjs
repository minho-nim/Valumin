import test from 'node:test';
import assert from 'node:assert/strict';
import { nearGoal, costFeedback } from '../src/utils/home.ts';

test('목표 임박은 사용 중이고 미달성인 80% 이상 항목만 표시한다', () => {
  const row = { item:{status:'active'}, progress:80, isGoalAchieved:false };
  assert.equal(nearGoal(row),true);
  assert.equal(nearGoal({...row,progress:79.9}),false);
  assert.equal(nearGoal({...row,isGoalAchieved:true}),false);
  assert.equal(nearGoal({...row,item:{status:'archived'}}),false);
});

test('표시된 원 단위로 비교하며 첫 기록이나 같은 가격을 하락으로 알리지 않는다', () => {
  assert.equal(costFeedback(2500,350000/141),'18원 내려갔어요');
  assert.equal(costFeedback(100.6,99.4),'2원 내려갔어요');
  assert.equal(costFeedback(100.3,99.8),undefined);
  assert.equal(costFeedback(null,12000),'첫 단가가 나왔어요');
  assert.equal(costFeedback(null,null),undefined);
});

import { frequentItem, recentUsage } from '../src/utils/home.ts';
const day = '2026-01-10';
const row = (itemId,usedAt,quantity=1,createdAt=usedAt) => ({itemId,usedAt,quantity,createdAt});
const product = (id,extra={}) => ({item:{id,createdAt:day,status:'active',usageMethod:'usage',...extra}});
test('최근 14일의 서로 다른 기록일로 추천하며 같은 날의 양은 합산한다',()=>{
  const recent = recentUsage([row('a',day,100),row('a',day,5),row('b','2025-12-28'),row('b',day),
    row('c','2025-12-27'),row('d','2026-01-11')],day);
  assert.equal(recent.get('a').today,105);
  assert.equal(recent.size,2);
  assert.equal(frequentItem([product('a'),product('b')],recent).item.id,'b');
});
test('진행 중인 직접 기록만 추천하며 동률이면 즐겨찾기가 우선한다',()=>{
  const recent = recentUsage([row('a',day),row('b',day)],day);
  assert.equal(frequentItem([product('a'),product('b',{favorite:true})],recent).item.id,'b');
  assert.equal(frequentItem([product('a',{status:'completed'}),product('b',{usageMethod:'days'})],recent),undefined);
});
test('직전 사용량은 입력 순서와 무관하게 사용일과 등록 시각으로 찾는다',()=>{
  const recent=recentUsage([row('a',day,2.5,'12:00'),row('a',day,1,'11:00'),row('a','2026-01-09',3)],day);
  assert.equal(recent.get('a').last.quantity,2.5);
  assert.equal(recent.get('a').today,3.5);
});
