import type { ItemStats, UsageRecord } from '../types';
import { formatKRW, getDaysOwned } from './calculator.ts';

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

// Entries come from datedUsage, so imported totals never count as recent use.
export function recentUsage(entries: UsageRecord[], today: string) {
  const recent = new Map<string, { days: Set<string>; last: UsageRecord; today: number }>();
  for (const entry of entries) {
    if (entry.usedAt > today || getDaysOwned(entry.usedAt, today) > 14) continue;
    const row = recent.get(entry.itemId) ?? { days: new Set<string>(), last: entry, today: 0 };
    row.days.add(entry.usedAt);
    if (entry.usedAt > row.last.usedAt ||
      (entry.usedAt === row.last.usedAt && entry.createdAt > row.last.createdAt)) row.last = entry;
    if (entry.usedAt === today) row.today += entry.quantity;
    recent.set(entry.itemId, row);
  }
  return recent;
}

export function frequentItem(stats: ItemStats[], recent: ReturnType<typeof recentUsage>) {
  return stats.filter(s => s.item.status === 'active' && s.item.usageMethod === 'usage')
    .sort((a,b) => {
      const x = recent.get(a.item.id);
      const y = recent.get(b.item.id);
      return (y?.days.size ?? 0) - (x?.days.size ?? 0)
        || Number(!!b.item.favorite) - Number(!!a.item.favorite)
        || (y?.last.usedAt ?? '').localeCompare(x?.last.usedAt ?? '')
        || b.item.createdAt.localeCompare(a.item.createdAt);
    })[0];
}
