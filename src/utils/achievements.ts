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
  // Only milestones supported by dated entries have a reconstructible first date.
  const dates = new Map<string, string>();
  let uses = 0;
  let hours = 0;
  let run = 0;
  let distinct = 0;
  let last = '';
  for (const entry of [...entries].sort((a, b) => a.usedAt.localeCompare(b.usedAt))) {
    const day = entry.usedAt;
    if (day !== last) {
      if (!last) dates.set('first_record', day);
      run = last && getDaysOwned(last, day) === 2 ? run + 1 : 1;
      last = day;
      if (++distinct === 30) dates.set('days_30', day);
      if ([3, 7, 30].includes(run)) {
        const id = 'streak_' + run + '_days';
        if (!dates.has(id)) dates.set(id, day);
      }
    }
    if (units.get(entry.itemId) === '회') {
      uses += entry.quantity;
      if (uses >= 10 && !dates.has('usage_10')) dates.set('usage_10', day);
      if (uses >= 100 && !dates.has('usage_100')) dates.set('usage_100', day);
    } else if (units.get(entry.itemId) === '시간') {
      hours += entry.quantity;
      if (Number(hours.toFixed(8)) >= 10 && !dates.has('hours_10')) dates.set('hours_10', day);
    }
  }
  hours = Number(hours.toFixed(8));
  const goals = stats.filter(s => s.isGoalAchieved).length;
  const badge = (id: string, group: Achievement['group'], iconName: Achievement['iconName'],
    title: string, description: string, value: number, target: number, unit: string): Achievement => ({
    id, group, title, iconName, description, earnedOn: dates.get(id),
    isUnlocked: value >= target,
    progressText: `${Math.min(value, target)} / ${target}${unit}`,
    progressPercent: Math.min(100, Math.floor(value * 100 / target)),
  });
  return [
    badge('first_item', '시작', 'box', '첫 소비', '첫 항목 등록', stats.length, 1, '개'),
    badge('first_record', '시작', 'pen', '첫 기록', '첫 사용 기록', entries.length, 1, '건'),
    badge('five_items', '시작', 'stack', '다섯 가지 소비', '항목 5개 등록', stats.length, 5, '개'),
    badge('usage_10', '사용', 'sprout', '열 번째 사용', '누적 사용 10회', uses, 10, '회'),
    badge('usage_100', '사용', 'tree', '백 번의 쓰임', '누적 사용 100회', uses, 100, '회'),
    badge('hours_10', '사용', 'clock', '몰입의 시간', '누적 사용 10시간', hours, 10, '시간'),
    badge('streak_3_days', '꾸준함', 'sun', '사흘의 리듬', '3일 연속 기록', streak.best, 3, '일'),
    badge('streak_7_days', '꾸준함', 'fire', '꼬박 일주일', '7일 연속 기록', streak.best, 7, '일'),
    badge('days_30', '꾸준함', 'calendar', '기록한 날 30일', '서로 다른 30일에 기록', streak.days, 30, '일'),
    badge('streak_30_days', '꾸준함', 'moon', '한 달의 습관', '30일 연속 기록', streak.best, 30, '일'),
    badge('first_goal', '목표', 'coin', '첫 본전', '첫 목표 단가 달성', goals, 1, '개'),
    badge('three_goals', '목표', 'cup', '세 번의 본전', '항목 3개의 목표 단가 달성', goals, 3, '개'),
  ];
}
