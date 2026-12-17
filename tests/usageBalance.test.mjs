import test from 'node:test';
import assert from 'node:assert/strict';
import { adjustUsage, usageBalance } from '../src/utils/usageBalance.ts';

const day = '2026-12-17';
const check = { id:'a', itemId:'it', quantity:1, source:'daily-check', usedAt:day };
const other = { id:'b', itemId:'another', quantity:22, usedAt:day };
const add = (list, total) => adjustUsage(list, 'it', total, day, day + 'T12:00:00Z');

test('누적량을 올리고 다시 낮춰도 오늘 체크와 다른 항목은 보존', () => {
  const five = add([check,other],5);
  assert.equal(usageBalance(five,'it').total,5);
  assert.equal(five[0].quantity,4);
  assert.deepEqual(add(five,1),[check,other]);
  assert.throws(() => add(five,0),RangeError);
});
test('시간 단위 수정과 재저장이 중복 기록을 만들지 않음', () => {
  const list = add(add(add([], 4), 2.5), 2.5);
  assert.equal(list.length,1);
  assert.equal(list[0].quantity,2.5);
  assert.deepEqual(add(list,0),[]);
});
test('일반 기록에 초기 누적량과 같은 메모가 있어도 변경하지 않음', () => {
  const user = {id:'user',itemId:'it',quantity:3,note:'초기 누적 사용량'};
  assert.deepEqual(add([user],4)[1], user);
  assert.throws(()=>add([user],1),RangeError);
});
test('이전 버전에서 항목 생성 시 저장한 초기 누적 사용량도 수정', () => {
  const created = '2026-12-17T12:00:00Z';
  const old = {id:'rec-legacy',itemId:'it',quantity:5,note:'초기 누적 사용량',createdAt:created};
  const updated = adjustUsage([old,check],'it',3,day,created,created);
  assert.equal(updated[0].quantity,2);
  assert.equal(updated[1],check);
});
