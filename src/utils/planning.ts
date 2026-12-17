import type { ItemStats, UsageRecord, UsageUnit } from '../types';
import { calculateRequiredUsage, getDaysOwned, getTodayDateString } from './calculator.ts';

export function forecastGoal(stats: ItemStats, records: UsageRecord[], today = getTodayDateString()) {
  const { item, remainingUsage } = stats;
  if (item.status !== 'active' || stats.isGoalAchieved || !(remainingUsage > 0)) return null;

  const days = Math.min(28, getDaysOwned(item.purchaseDate, today));
  let daysLeft = Math.ceil(remainingUsage);
  if (item.usageMethod === 'usage') {
    const recent = records.filter(r =>
      r.itemId === item.id && r.quantity > 0 && r.note !== '초기 누적 사용량' &&
      r.usedAt >= item.purchaseDate && r.usedAt <= today && getDaysOwned(r.usedAt, today) <= days
    );
    if (days < 7 || new Set(recent.map(r => r.usedAt)).size < 2) {
      return { kind: 'insufficient' } as const;
    }
    const quantity = recent.reduce((total, r) => total + r.quantity, 0);
    daysLeft = Math.ceil(remainingUsage * days / quantity);
  }
  if (!Number.isSafeInteger(daysLeft) || daysLeft > 36525) return { kind: 'distant' } as const;
  const date = new Date(today + 'T12:00:00');
  date.setDate(date.getDate() + daysLeft);
  const target = getTodayDateString(date);
  return {
    kind: 'estimate', target, days, daysLeft,
    afterExpiry: item.expirationDate && target > item.expirationDate,
  } as const;
}

interface Plan { price: string; usage: string }

export function comparePlans(a: Plan, b: Plan, unit: UsageUnit) {
  const costs = [a, b].map(({ price, usage }) => {
    const amount = Number(price);
    const count = Number(usage);
    if (!/^\d+$/.test(price) || !Number.isSafeInteger(amount) || amount <= 0 ||
        !/^\d+(\.\d+)?$/.test(usage) || count <= 0 ||
        !Number.isSafeInteger(count * (unit === '시간' ? 2 : 1))) return null;
    return amount / count;
  });
  const [left, right] = costs;
  if (left == null || right == null) return { costs, difference: null, match: null };
  const match = calculateRequiredUsage(Number(b.price), left, unit);
  return { costs, difference: left - right, match: match <= Number.MAX_SAFE_INTEGER ? match : null };
}
