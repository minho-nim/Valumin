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
