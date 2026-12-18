import test from 'node:test';
import assert from 'node:assert/strict';
import { recordDiff, validateAndParseBackup } from '../src/utils/backup.ts';
import { projectedCost, forecastGoal } from '../src/utils/planning.ts';
import { homeReminders, monthlyReport, datedUsage } from '../src/utils/report.ts';

const today = '2026-04-28';
const item = {id:'a', name:'러닝화', purchaseDate:'2026-04-01', purchasePrice:100000,
  targetUnitCost:1000, status:'active', usageMethod:'usage',usageUnit:'회', category:'item',
  createdAt:'2026-04-01',updatedAt:today};
const data = {items:[item],usageRecords:[],billingPeriods:[]};
const usage = (id,usedAt,quantity=1) => ({id,itemId:'a',usedAt,quantity,createdAt:usedAt});
const rows = [usage('1','2026-04-02',2),usage('2',today,5),usage('rec-initial-a','2026-04-01',3)];
const stats = {item,totalSpent:100000,totalUsage:10,remainingUsage:90};

test('건수가 같은 교체도 방향에 맞게 표시한다',()=>{
  const other = {...data,items:[{...item,id:'b',name:'등산화'}]};
  assert.deepEqual(recordDiff(data,other),[{title:'사라짐',names:['러닝화']},{title:'추가됨',names:['등산화']}]);
  assert.equal(recordDiff(other,data)[0].names[0],'등산화');
});
test('메모 수정과 가격 변경을 표시하고 정렬은 무시한다',()=>{
  const from = {...data,usageRecords:rows};
  assert.deepEqual(recordDiff(from,{...from,usageRecords:[...rows].reverse()}),[]);
  const next = {...from,items:[{...item,purchasePrice:99000}],usageRecords:rows.map(r=>({...r,note:'연습'}))};
  assert.match(recordDiff(from,next)[0].names[0],/구매 금액, 사용·결제 내역/);
});
test('만족도는 정해진 값만 복원한다',()=>{
  const parse = satisfaction => validateAndParseBackup(JSON.stringify({...data,items:[{...item,satisfaction}]}));
  assert.equal(parse('만족').data.items[0].satisfaction,'만족');
  assert.equal(parse('invalid').success,false);
});
test('30일 단가와 목표일은 초기 누적량을 속도에서 제외한다',()=>{
  assert.equal(projectedCost(stats,rows,today),100000/17.5);
  assert.equal(forecastGoal(stats,rows,today).daysLeft,360);
  assert.equal(projectedCost(stats,rows.slice(1),today),null);
  assert.equal(projectedCost({...stats,item:{...item,expirationDate:'2026-05-01'}},rows,today),null);
});
test('자동 보유일은 30일 추가하고 종료 물건은 제외한다',()=>{
  assert.equal(projectedCost({...stats,daysOwned:20,item:{...item,usageMethod:'days'}},[],today),2000);
  assert.equal(projectedCost({...stats,item:{...item,status:'completed'}},rows,today),null);
});
test('갱신은 일주일 전부터 표시하고 이미 결제한 다음 기간은 제외한다',()=>{
  const sub = {...item,category:'subscription',usageMethod:'days'};
  const period = {itemId:'a',amount:10000,status:'paid',periodStart:'2026-04-06',periodEnd:'2026-05-05'};
  const check = periods=>homeReminders([sub],[],periods,today).renewals;
  assert.equal(check([period])[0].left,7);
  assert.equal(check([{...period,periodEnd:'2026-05-06'}]).length,0);
  assert.equal(check([period,{...period,periodStart:'2026-05-06',periodEnd:'2026-06-05'}]).length,0);
});
test('홈에서 구매 후 14일 이상 미기록인 물건만 안내한다',()=>{
  assert.equal(homeReminders([item],[],[],today).quiet[0].gap,27);
  assert.equal(homeReminders([item],[usage('r','2026-04-15')],[],today).quiet.length,0);
  assert.equal(homeReminders([item],[usage('r','2026-04-14')],[],today).quiet.length,1);
});
test('캘린더의 날짜별 건수는 초기 누적과 미래 사용을 제외한다',()=>{
  const entries = datedUsage([item],[...rows,usage('3',today),usage('4','2026-04-30')],today);
  const report = monthlyReport([item],entries,[],'2026-04',today);
  assert.equal(report.daily[27].count,2);
  assert.equal(report.count,3);
  assert.equal(report.days,2);
});
