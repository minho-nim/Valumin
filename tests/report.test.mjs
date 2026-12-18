import test from 'node:test';
import assert from 'node:assert/strict';
import { bestPurchases, datedUsage, monthlyReport, monthOffset, reviewItems } from '../src/utils/report.ts';
const today='2026-01-29';
const item={id:'s',category:'subscription',usageMethod:'usage',usageUnit:'시간',purchasePrice:7000,purchaseDate:'2026-01-01',targetUnitCost:2000,status:'active'};
const bill={itemId:'s',amount:7000,periodStart:'2026-01-01',periodEnd:'2026-01-31',status:'paid'};
const record={itemId:'s',usedAt:'2026-01-22',quantity:0.5,id:'r'};
test('연도 경계와 윤년에도 월 이동',()=>{
 assert.equal(monthOffset('2026-01',-1),'2025-12');
 assert.equal(monthOffset('2024-02',1),'2024-03');
});
test('초기 누적·미래 기록 제외 및 같은 날 여러 건 합산',()=>{
 const entries=datedUsage([item],[record,{...record,id:'rec-initial-1',note:'초기 누적 사용량'}, {...record,id:'later',usedAt:'2026-02-01'},{...record,id:'r2'}],today);
 const report=monthlyReport([item],entries,[bill,{...bill,status:'pending'}],'2026-01',today);
 assert.deepEqual([report.count,report.days,report.total,report.rows[0].usage],[2,1,7000,1]);
});
test('구독 이중 집계 방지 및 월 경계 구분',()=>{
 assert.equal(monthlyReport([item],[],[{...bill,status:'pending'}],'2026-01',today).total,0);
 assert.equal(monthlyReport([item],[],[],'2026-01',today).total,7000);
 assert.equal(monthlyReport([item],[record],[bill],'2025-12',today).rows.length,0);
});
test('결제 기간에 해당하는 사용량만 비교하고 목표 및 만료일 반영',()=>{
 const review=(records,periods=[bill])=>reviewItems([item],records,periods,today).subscriptions[0];
 const check=review([record,{...record,usedAt:'2025-12-20',quantity:10}]);
 assert.deepEqual([check.remaining,check.left,check.verdict],[3,2,'해지·변경 검토']);
 assert.equal(review([{...record,quantity:3.5}]).verdict,'유지 검토');
 assert.equal(review([],[]).verdict,undefined);
 assert.equal(review([],[bill,bill]).verdict,undefined);
 assert.equal(review([],[{...bill,periodStart:'2026-01-27'}]).verdict,'사용량 확인');
});
test('7일 경계와 신규·보관·기간 자동 계산 항목 구분',()=>{
 const check=(it,entries)=>reviewItems([it],entries,[],today).dormant.length;
 assert.equal(check(item,[record]),1);
 assert.equal(check(item,[{...record,usedAt:'2026-01-23'}]),0);
 assert.equal(check({...item,purchaseDate:today},[]),0);
 assert.equal(check({...item,status:'archived'},[]),0);
 assert.equal(check({...item,usageMethod:'days'},[]),0);
});
test('기록이 없는 구독과 기간 자동 계산 구독은 사용량을 추정하지 않음',()=>{
 const row=reviewItems([item],[],[bill],today).subscriptions[0];
 assert.equal(row.usage,0);
 assert.equal(row.remaining,3.5);
 assert.equal(reviewItems([{...item,usageMethod:'days'}],[],[bill],today).subscriptions[0].verdict,undefined);
});

test('판매금은 판매한 달에만 잡고 지출보다 많으면 순수입으로 계산한다', () => {
  const sold = {...item,category:'item',purchaseDate:'2025-12-10',settlement:{reason:'sold',sale:5000,date:'2026-01-17'}};
  const check = month => monthlyReport([sold],[],[],month,today);
  assert.equal(check('2025-12').net,7000);
  assert.equal(check('2026-01').net,-5000);
  assert.equal(check('2026-01').rows[0].sale,5000);
});
test('같은 날 여러 번 써도 하루이며 동률과 윤년 일수를 보존한다', () => {
  const products = ['a','b','c'].map(id => ({...item,id,category:'item'}));
  const entries = ['a','a','b','c','a','b'].map((itemId,i) => ({...record,itemId,usedAt:i<4?'2024-02-01':'2024-02-29'}));
  const report = monthlyReport(products,entries,[],'2024-02','2024-02-29');
  assert.deepEqual(report.best.map(r=>r.item.id),['a','b']);
  assert.equal(report.best[0].days,2);
  assert.equal(report.daily.length,29);
  assert.equal(report.daily[0].count,4);
  assert.equal(report.daily[28].count,2);
});
test('직전 완료된 유료 구독 기간의 사용 기록만 비교한다', () => {
  const prior = {...bill,periodStart:'2025-12-01',periodEnd:'2025-12-31'};
  const check = entries => reviewItems([item],entries,[prior,bill],today).subscriptions[0];
  assert.equal(check([record]).previousCost,undefined);
  assert.equal(check([record,{...record,usedAt:'2025-12-31',quantity:2}]).previousCost,3500);
});

test('목표 달성 물건을 단가 비율로 비교하고 무료·종료·자동 계산을 제외한다', () => {
  const row = {item:{...item,category:'item'},totalUsage:10,currentUnitCost:1500};
  const rows = [row,{...row,currentUnitCost:2000},{...row,currentUnitCost:2001},
    {...row,item:{...row.item,targetUnitCost:5000},currentUnitCost:1750},
    ...[{status:'completed'},{purchasePrice:0},{usageMethod:'days'}].map(extra=>({...row,item:{...row.item,...extra}}))];
  assert.deepEqual(bestPurchases(rows).map(r=>r.currentUnitCost),[1750,1500,2000]);
});
test('직전 결제 기간이 중복될 때 단가 비교를 생략한다', () => {
  const prior = {...bill,periodStart:'2025-12-01',periodEnd:'2025-12-31'};
  const entries = [{...record,usedAt:'2025-12-20'}];
  assert.equal(reviewItems([item],entries,[prior,{...prior},bill],today).subscriptions[0].previousCost,undefined);
});
