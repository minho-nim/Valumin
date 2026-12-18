import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAndParseBackup, sameRecords } from '../src/utils/backup.ts';

const day = '2025-05-12';
const item = {id:'abc', name:'헤드폰', category:'item', purchasePrice:350000,
  purchaseDate:day, usageMethod:'usage', usageUnit:'회', targetUnitCost:2000,
  createdAt:day, updatedAt:day, status:'active'};
const use = {id:'r1', itemId:item.id, usedAt:day, createdAt:day, quantity:1};
const backup = {items:[item], usageRecords:[use]};
const parse = obj => validateAndParseBackup(JSON.stringify(obj));

test('이전 파일의 생략된 결제 기간과 설정을 채우되 백업 시각은 추정하지 않는다', () => {
  const {data} = parse(backup);
  assert.deepEqual(data.billingPeriods, []);
  assert.equal(data.exportedAt,'');
  assert.equal(data.settings.hasCompletedOnboarding,false);
});

test('판매 정산, 메모와 홈 고정은 복원해도 유지된다', () => {
  const saved = {...backup, version:'1.0.0', exportedAt:day,
    items:[{...item,status:'completed',settlement:{reason:'sold',date:day,sale:210000}},
      {...item,id:'pinned'}], billingPeriods:[], usageRecords:[{...use,note:'퇴근길'}],
    settings:{hasCompletedOnboarding:true,version:'1.0.0',pinnedItemId:'pinned'}};
  assert.deepEqual(parse(saved).data,saved);
});

test('빈 파일, 깨진 JSON, 중복 기록과 연결되지 않은 항목을 거부한다', () => {
  assert.equal(validateAndParseBackup('{').success,false);
  for (const invalid of [{items:[],usageRecords:[]},{usageRecords:[use,use]},
    {usageRecords:[{...use,itemId:'missing'}]},{items:[item,item]},
    {items:[{...item,status:'completed',settlement:{reason:'sold',date:day,sale:-1}}]}]) {
    assert.equal(parse({...backup,...invalid}).success,false);
  }
});

test('개수가 같아도 다른 탭에서 내용이 바뀌면 복원을 막는다', () => {
  const {data} = parse(backup);
  assert.ok(sameRecords(data,structuredClone(data)));
  assert.equal(sameRecords(data,{...data,usageRecords:[{...use,quantity:2}]}),false);
  assert.equal(sameRecords(data,{...data,items:[{...item,name:'변경'}]}),false);
});
