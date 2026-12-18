import test from 'node:test';
import assert from 'node:assert/strict';
import { readRecords, unchanged, DATA_KEYS } from '../src/utils/storedRecords.ts';

const mock = values => ({ getItem: key => values[key] ?? null });
test('신규 브라우저와 삭제 후 비어 있는 목록은 정상으로 읽는다', () => {
  for (const values of [{}, {[DATA_KEYS.items]:'[]'}]) {
    const result = readRecords(mock(values));
    assert.equal(result.kind,'ready');
    assert.deepEqual(result.data.items,[]);
  }
});
test('깨진 JSON, 잘못된 자료형과 연결이 끊긴 기록을 빈 목록으로 취급하지 않는다', () => {
  for (const key of Object.values(DATA_KEYS)) {
    for (const value of ['[{','null','{}','', '[1]']) {
      const result = readRecords(mock({[key]:value}));
      assert.equal(result.kind,'damaged');
      assert.equal(result.snapshot[key],value);
    }
  }
  const orphan = {id:'r',itemId:'missing',usedAt:'2026-01-01',createdAt:'2026-01-01',quantity:1};
  assert.equal(readRecords(mock({[DATA_KEYS.usageRecords]:JSON.stringify([orphan])})).kind,'damaged');
});
test('저장소 접근 실패 시 신규 등록으로 이동하지 않는다', () => {
  assert.equal(readRecords({getItem(){throw Error('blocked')}}).kind,'unavailable');
});
test('다른 탭에서 내용을 추가하거나 지우면 이전 화면에서 덮어쓰지 않는다', () => {
  const values = {[DATA_KEYS.items]:'[]'};
  const store = mock(values);
  const {snapshot} = readRecords(store);
  assert.ok(unchanged(store,snapshot));
  values[DATA_KEYS.usageRecords]='[]';
  assert.ok(!unchanged(store,snapshot));
  delete values[DATA_KEYS.usageRecords];
  delete values[DATA_KEYS.items];
  assert.ok(!unchanged(store,snapshot));
});
