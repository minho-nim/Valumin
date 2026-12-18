import type { ItemStats } from '../types';
import { formatKRW } from './calculator.ts';

export function nearGoal(stats: ItemStats) {
  return stats.item.status === 'active' && !stats.isGoalAchieved && stats.progress >= 80;
}

// Compare the displayed prices so the decrease agrees with the two rounded amounts.
export function costFeedback(before: number | null, after: number | null) {
  if (after == null) return undefined;
  if (before == null) return '첫 단가가 나왔어요';
  const drop = Math.round(before) - Math.round(after);
  if (drop > 0) return formatKRW(drop) + ' 내려갔어요';
  return undefined;
}
