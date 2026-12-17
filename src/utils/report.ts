import type { WorthItem, UsageRecord, BillingPeriod } from '../types';
import { calculateRequiredUsage, getDaysOwned } from './calculator.ts';
import { isInitialUsage } from './usageBalance.ts';

export function monthOffset(month: string, offset: number) {
  const [year, number] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

export function datedUsage(items: WorthItem[], records: UsageRecord[], today: string) {
  const created = new Map(items.map(item => [item.id, item.createdAt]));
  return records.filter(r => r.quantity > 0 && r.usedAt <= today && created.has(r.itemId) &&
    !isInitialUsage(r, created.get(r.itemId)));
}

export function monthlyReport(items: WorthItem[], entries: UsageRecord[], periods: BillingPeriod[], month: string, today: string) {
  const inMonth = (day: string) => day.startsWith(month + '-') && day <= today;
  const byItem = new Map<string, number>();
  const dates = new Set<string>();
  let count = 0;
  for (const r of entries) {
    if (!inMonth(r.usedAt)) continue;
    byItem.set(r.itemId, (byItem.get(r.itemId) ?? 0) + r.quantity);
    dates.add(r.usedAt);
    count++;
  }
  const rows = items.map(item => {
    const bills = periods.filter(b => b.itemId === item.id);
    // A subscription's initial paid period already covers the purchase.
    const paid = item.category === 'subscription' && bills.length
      ? bills.reduce((sum, b) => sum + (b.status === 'paid' && inMonth(b.periodStart) ? b.amount : 0), 0)
      : inMonth(item.purchaseDate) ? item.purchasePrice : 0;
    return { item, paid, usage: byItem.get(item.id) ?? 0 };
  }).filter(row => row.paid || row.usage).sort((a,b) => b.paid - a.paid);
  return { rows, count, days: dates.size, total: rows.reduce((sum, row) => sum + row.paid, 0) };
}

export function reviewItems(items: WorthItem[], entries: UsageRecord[], periods: BillingPeriod[], today: string) {
  const active = items.filter(item => item.status === 'active' && item.purchaseDate <= today);
  const dormant = active.filter(item => item.usageMethod === 'usage').map(item => {
    const last = entries.reduce((date, r) => r.itemId === item.id && r.usedAt > date ? r.usedAt : date, '');
    return { item, last, gap: getDaysOwned(last || item.purchaseDate, today) - 1 };
  }).filter(row => row.gap >= 7).sort((a,b) => b.gap - a.gap);

  const subscriptions = active.filter(item => item.category === 'subscription').map(item => {
    const current = periods.filter(b => b.itemId === item.id && b.status === 'paid' &&
      b.periodStart <= today && b.periodEnd >= today);
    if (current.length !== 1) return { item, reason: current.length ? '결제 기간이 겹쳐요' : '현재 결제 기간을 입력해 주세요' };
    const period = current[0];
    if (item.usageMethod === 'days') return { item, reason: '자동 계산 항목은 실제 사용량을 알 수 없어요' };
    const usage = entries.reduce((sum, r) => sum + (r.itemId === item.id && r.usedAt >= period.periodStart && r.usedAt <= today ? r.quantity : 0), 0);
    const left = getDaysOwned(today, period.periodEnd) - 1;
    const remaining = Math.max(0, calculateRequiredUsage(period.amount, item.targetUnitCost, item.usageUnit) - usage);
    const verdict = period.amount === 0 ? '무료' : !remaining ? '유지 검토' :
      left <= 3 && getDaysOwned(period.periodStart, today) >= 7 ? '해지·변경 검토' : '사용량 확인';
    return { item, period, usage, remaining, left, verdict };
  });
  return { dormant, subscriptions };
}
