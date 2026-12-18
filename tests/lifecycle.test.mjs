import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateItemStats } from '../src/utils/calculator.ts';
import { settlementError } from '../src/utils/lifecycle.ts';

const item = {id:'i', category:'item', purchaseDate:'2025-01-01', purchasePrice:350000,
  status:'completed', targetUnitCost:2000, usageMethod:'usage', usageUnit:'회'};
const sold = {reason:'sold', sale:210000, date:'2025-01-10'};
const uses = [{itemId:'i', quantity:140, usedAt:'2025-01-08'}];
test('판매금은 단가와 목표에 반영하되 원래 지출과 사용량을 보존한다', () => {
  const result = calculateItemStats({...item, settlement:sold}, uses);
  assert.equal(result.currentUnitCost,1000);
  assert.equal(result.totalSpent,350000);
  assert.equal(result.requiredUsage,70);
  assert.equal(result.totalUsage,140);
  assert.equal(calculateItemStats({...item,status:'active'},uses).currentUnitCost,2500);
});
test('자동 계산은 구매일과 종료일을 포함한다', () => {
  const result = calculateItemStats({...item,usageMethod:'days',settlement:sold},[]);
  assert.equal(result.daysOwned,10);
  assert.equal(result.currentUnitCost,14000);
});
test('손익 분기점 이상의 판매와 사용 기록이 없는 경우', () => {
  for (const sale of [350000,400000]) assert.equal(calculateItemStats({...item,settlement:{...sold,sale}},uses).currentUnitCost,0);
  assert.equal(calculateItemStats({...item,settlement:sold},[]).currentUnitCost,null);
});
test('구독 해지는 결제 완료한 기간만 합산한다', () => {
  const result = calculateItemStats({...item,category:'subscription',settlement:{reason:'cancelled',date:sold.date,sale:0}},uses,
    [14000,28000,56000].map((amount,i)=>({itemId:'i',amount,status:i===2?'pending':'paid'})));
  assert.equal(result.currentUnitCost,300);
});
test('잘못된 종료일과 금액, 유형을 거부한다', () => {
  const check = (end, owner=item)=>settlementError(owner,end,'2025-01-08','2025-03-01');
  assert.equal(check(sold),'');
  for(const date of ['2025-01-07','2025-02-30','2025-03-02','']) assert.ok(check({...sold,date}));
  for(const sale of [0,-1,0.1,'100',Infinity]) assert.ok(check({...sold,sale}));
  assert.ok(check(sold,{...item,category:'subscription'}));
  assert.ok(check({...sold,reason:'cancelled',sale:0}));
  assert.ok(check({...sold,reason:'ended'}));
});
