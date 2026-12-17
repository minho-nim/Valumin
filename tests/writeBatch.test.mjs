import test from 'node:test';
import assert from 'node:assert/strict';
import { writeBatch } from '../src/utils/writeBatch.ts';

function fixture(failures = []) {
  const data = new Map([['items','old items'],['records','[]'],['settings','{}']]);
  let calls = 0;
  const write = (key, value) => {
    if (failures.includes(++calls)) throw new DOMException('full','QuotaExceededError');
    if (value === null) data.delete(key);
    else data.set(key, value);
  };
  return { data, store: {getItem:key=>data.get(key) ?? null, setItem:write, removeItem:key=>write(key,null)} };
}
const changes = {items:'[]', periods:'[]', records:'new records', settings:'new settings'};

test('백업 네 항목을 모두 저장', () => {
  const {store,data} = fixture();
  writeBatch(store,changes);
  assert.deepEqual(Object.fromEntries(data), changes);
});
for (const step of [1,2,3,4]) {
  test('복원 ' + step + '번째 쓰기 실패 시 원래 값과 키 유무 보존', () => {
    const {store,data} = fixture([step]);
    const original = new Map(data);
    assert.throws(()=>writeBatch(store,changes),{name:'QuotaExceededError'});
    assert.deepEqual(data,original);
  });
}
test('롤백 자체가 실패해도 나머지 복구를 계속하고 별도 오류 반환', () => {
  const {store,data} = fixture([3,4]);
  assert.throws(()=>writeBatch(store, changes),AggregateError);
  assert.equal(data.get('items'),'old items');
});
test('초기화 도중 삭제가 실패하면 원래 값 유지', () => {
  const {store,data} = fixture([2]);
  const original = new Map(data);
  assert.throws(()=>writeBatch(store,{items:null, records:null}));
  assert.deepEqual(data,original);
});
