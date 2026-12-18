import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAchievements, streaks } from '../src/utils/achievements.ts';
import { datedUsage } from '../src/utils/report.ts';
import { productArt } from '../src/utils/productArt.ts';

const today = '2026-03-04';
const items = [{id:'gym',usageUnit:'회'}, {id:'music',usageUnit:'시간'}];
const stats = items.map(item => ({item}));
const record = (itemId, quantity, usedAt = today, id = 'manual') => ({id, itemId, quantity, usedAt});
function awards(records, list = stats) {
  const entries = datedUsage(items, records, today);
  return Object.fromEntries(calculateAchievements(list, entries, streaks(entries,today)).map(a => [a.id,a]));
}

test('초기 누적량과 미래 기록을 빼고 사용 횟수와 시간을 분리한다', () => {
  const ignored = [record('gym',100,today,'rec-initial-1'),record('gym',100,'2026-03-05')];
  assert.equal(awards(ignored).first_record.isUnlocked,false);
  const a = awards([...ignored,record('gym',9),record('music',9.5)]);
  assert.equal(a.usage_10.progressText,'9 / 10회');
  assert.equal(a.hours_10.progressText,'9.5 / 10시간');
  assert.equal(a.hours_10.isUnlocked,false);
  assert.equal(awards([record('music',9.5),record('music',0.5)]).hours_10.isUnlocked,true);
});

test('월 경계와 중복 날짜를 처리하고 연속 기록이 끊겨도 최장 기록은 유지한다', () => {
  const rows = ['03-01','02-28','03-01','03-02'].map(day => record('gym',1,'2026-'+day));
  assert.deepEqual(streaks(rows,'2026-03-03'),{current:3,best:3,days:3});
  assert.deepEqual(streaks(rows,today),{current:0,best:3,days:3});
  assert.equal(awards(rows).streak_3_days.isUnlocked,true);
  assert.equal(awards(rows.slice(0,-1)).streak_3_days.isUnlocked,false);
});

test('배지 12개가 서로 다른 식별자를 쓰고 목표 달성 개수를 반영한다', () => {
  const goals = [...stats,{item:{id:'book'}}].map(s => ({...s,isGoalAchieved:true}));
  const a = awards([],goals);
  assert.equal(Object.keys(a).length,12);
  assert.ok(a.first_goal.isUnlocked && a.three_goals.isUnlocked);
  assert.equal(awards([],goals.slice(1)).three_goals.isUnlocked,false);
});

test('제품명에서 구체적인 종류를 우선하고 모르는 이름은 분류별 그림을 쓴다', () => {
  for (const [name,kind] of Object.entries({'갤럭시 워치':'watch','갤럭시 탭':'tablet','운동화':'shoes','AirPods Max':'headphones','에어팟 프로':'buds','커피 텀블러':'cup','유튜브 뮤직':'music'})) {
    assert.equal(productArt({name}),kind);
  }
  assert.equal(productArt({name:'정기권',category:'membership'}),'ticket');
});

test('사용·연속 업적은 가장 이른 달성일을 표시하고 기록 삭제 시 다시 계산한다', () => {
  const rows = [record('gym',1,'2026-03-04'),record('gym',2,'2026-03-02'),
    record('gym',8,'2026-03-01'), record('music',10,'2026-03-03')];
  const a = awards(rows);
  assert.equal(a.first_record.earnedOn,'2026-03-01');
  assert.equal(a.usage_10.earnedOn,'2026-03-02');
  assert.equal(a.hours_10.earnedOn,'2026-03-03');
  assert.equal(a.streak_3_days.earnedOn,'2026-03-03');
  assert.equal(awards(rows.filter(r=>r.usedAt!=='2026-03-01')).streak_3_days.earnedOn,'2026-03-04');
  assert.equal(awards(rows.slice(0,2)).usage_10.earnedOn,undefined);
  assert.equal(a.first_item.earnedOn,undefined);
});
