import type { Achievement, ItemStats, UsageRecord } from '../types';
import { getDaysOwned } from './calculator.ts';

// Entries are datedUsage records, without imported starting balances.
export function streaks(entries: UsageRecord[], today: string) {
  const days = [...new Set(entries.map(r => r.usedAt))].sort();
  let best = 0;
  let current = 0;
  days.forEach((day, i) => {
    current = i > 0 && getDaysOwned(days[i - 1], day) === 2 ? current + 1 : 1;
    best = Math.max(best, current);
  });
  if (days.length && getDaysOwned(days[days.length - 1], today) > 2) current = 0;
  return { current, best, days: days.length };
}

export function calculateAchievements(stats: ItemStats[], entries: UsageRecord[], streak: ReturnType<typeof streaks>): Achievement[] {
  const units = new Map(stats.map(({ item }) => [item.id, item.usageUnit]));
  const sum = (unit: string) => entries.reduce((total, r) => units.get(r.itemId) === unit ? total + r.quantity : total, 0);
  const uses = sum('회');
  const hours = Number(sum('시간').toFixed(8));
  const goals = stats.filter(s => s.isGoalAchieved).length;
  const badge = (id: string, group: Achievement['group'], iconName: Achievement['iconName'],
    title: string, description: string, value: number, target: number, unit: string): Achievement => ({
    id, group, title, iconName, description,
    isUnlocked: value >= target,
    progressText: `${Math.min(value, target)} / ${target}${unit}`,
    progressPercent: Math.min(100, Math.floor(value * 100 / target)),
  });
  return [
    badge('first_item', '시작', 'box', '첫 소비', '소비 항목 1개 등록하기', stats.length, 1, '개'),
    badge('first_record', '시작', 'pen', '첫 기록', '사용 기록 1건 남기기', entries.length, 1, '건'),
    badge('five_items', '시작', 'stack', '나의 수집함', '소비 항목 5개 등록하기', stats.length, 5, '개'),
    badge('usage_10', '사용', 'sprout', '본전 새싹', '횟수로 기록한 사용량 10회 모으기', uses, 10, '회'),
    badge('usage_100', '사용', 'tree', '백 번의 쓰임', '횟수로 기록한 사용량 100회 모으기', uses, 100, '회'),
    badge('hours_10', '사용', 'clock', '몰입의 시간', '시간으로 기록한 사용량 10시간 모으기', hours, 10, '시간'),
    badge('streak_3_days', '꾸준함', 'sun', '사흘의 리듬', '3일 연속 사용 기록 남기기', streak.best, 3, '일'),
    badge('streak_7_days', '꾸준함', 'fire', '꼬박 일주일', '7일 연속 사용 기록 남기기', streak.best, 7, '일'),
    badge('days_30', '꾸준함', 'calendar', '서른 번의 하루', '날짜가 다른 30일에 기록 남기기', streak.days, 30, '일'),
    badge('streak_30_days', '꾸준함', 'moon', '한 달의 습관', '30일 연속 사용 기록 남기기', streak.best, 30, '일'),
    badge('first_goal', '목표', 'coin', '첫 본전', '소비 1개에서 목표 단가 달성하기', goals, 1, '개'),
    badge('three_goals', '목표', 'cup', '가치의 달인', '소비 3개에서 목표 단가 달성하기', goals, 3, '개'),
  ];
}
