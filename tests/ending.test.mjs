import test from 'node:test';
import assert from 'node:assert/strict';
import { endingSubscriptions } from '../src/utils/report.ts';

const item = {id:'sub',status:'active',category:'subscription',purchaseDate:'2026-01-01',usageMethod:'usage',usageUnit:'시간',targetUnitCost:2000};
const bill = {itemId:'sub',status:'paid',amount:7000,periodStart:'2026-12-03',periodEnd:'2027-01-02'};
const lookup = (today, periods=[bill], product=item, entries=[]) =>
  endingSubscriptions([product],entries,periods,today).get('sub');

test('연말을 지나도 결제 기간 종료 3일 전부터 당일까지만 표시',()=>{
  assert.equal(lookup('2026-12-29'),undefined);
  assert.equal(lookup('2026-12-30').left,3);
  assert.equal(lookup('2027-01-02').left,0);
  assert.equal(lookup('2027-01-03'),undefined);
});
test('기간이 겹치거나 무료, 미결제, 자동 계산, 보관 항목은 안내 제외',()=>{
  for(const bills of [[],[bill,bill],[{...bill,amount:0}],[{...bill,status:'pending'}]])
    assert.equal(lookup('2027-01-01',bills),undefined);
  for(const changes of [{usageMethod:'days'},{status:'archived'},{category:'item'}])
    assert.equal(lookup('2027-01-01',[bill],{...item,...changes}),undefined);
});
test('이번 결제 기간 기록만으로 남은 시간과 달성 여부 계산',()=>{
  const entry={itemId:'sub',quantity:3,usedAt:'2026-12-31'};
  const records=[{...entry,usedAt:'2026-12-02'},entry];
  assert.equal(lookup('2027-01-01',[bill],item,records).remaining,0.5);
  assert.equal(lookup('2027-01-01',[bill],item,[...records,{...entry,quantity:0.5}]).remaining,0);
});
