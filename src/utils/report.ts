import type { ItemStats, WorthItem, UsageRecord, BillingPeriod } from '../types';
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
  const dates = new Map<string, number>();
  const usedDays = new Map<string, Set<string>>();
  let count = 0;
  for (const r of entries) {
    if (!inMonth(r.usedAt)) continue;
    byItem.set(r.itemId, (byItem.get(r.itemId) ?? 0) + r.quantity);
    dates.set(r.usedAt, (dates.get(r.usedAt) ?? 0) + 1);
    if (!usedDays.has(r.itemId)) usedDays.set(r.itemId, new Set());
    usedDays.get(r.itemId)!.add(r.usedAt);
    count++;
  }
  const rows = items.map(item => {
    const bills = periods.filter(b => b.itemId === item.id);
    // A subscription's initial paid period already covers the purchase.
    const paid = item.category === 'subscription' && bills.length
      ? bills.reduce((sum, b) => sum + (b.status === 'paid' && inMonth(b.periodStart) ? b.amount : 0), 0)
      : inMonth(item.purchaseDate) ? item.purchasePrice : 0;
    const sale = item.settlement && inMonth(item.settlement.date) ? item.settlement.sale : 0;
    return { item, paid, sale, days: usedDays.get(item.id)?.size ?? 0, usage: byItem.get(item.id) ?? 0 };
  }).filter(row => row.paid || row.sale || row.usage).sort((a,b) => b.paid - a.paid);
  const total = rows.reduce((sum, row) => sum + row.paid, 0);
  const sold = rows.reduce((sum, row) => sum + row.sale, 0);
  const products = rows.filter(r => r.item.category === 'item' && r.item.usageMethod === 'usage' && r.days);
  const top = Math.max(0, ...products.map(r => r.days));
  const best = products.filter(r => r.days === top);
  const length = getDaysOwned(month + '-01', monthOffset(month, 1) + '-01') - 1;
  const daily = Array.from({length}, (_, i) => {
    const date = month + '-' + String(i + 1).padStart(2, '0');
    return { date, count: dates.get(date) ?? 0 };
  });
  return { rows, count, days: dates.size, total, sold, net: total - sold, best, daily };
}

export function bestPurchases(stats: ItemStats[]) {
  return stats.flatMap(({item, currentUnitCost, totalUsage}) => {
    if (item.status !== 'active' || item.category !== 'item' || item.usageMethod !== 'usage'
      || !totalUsage || item.purchasePrice <= 0 || currentUnitCost == null || item.targetUnitCost <= 0
      || currentUnitCost > item.targetUnitCost) return [];
    return [{item, currentUnitCost, totalUsage, ratio: currentUnitCost / item.targetUnitCost}];
  }).sort((a,b) => a.ratio - b.ratio);
}

export function reviewItems(items: WorthItem[], entries: UsageRecord[], periods: BillingPeriod[], today: string) {
  const active = items.filter(item => item.status === 'active' && item.purchaseDate <= today);
  const dormant = active.filter(item => item.usageMethod === 'usage').map(item => {
    const last = entries.reduce((date, r) => r.itemId === item.id && r.usedAt > date ? r.usedAt : date, '');
    return { item, last, gap: getDaysOwned(last || item.purchaseDate, today) - 1 };
  }).filter(row => row.gap >= 7).sort((a,b) => b.gap - a.gap);

  return { dormant, subscriptions: reviewSubscriptions(active, entries, periods, today) };
}

function reviewSubscriptions(active: WorthItem[], entries: UsageRecord[], periods: BillingPeriod[], today: string) {
  return active.filter(item => item.category === 'subscription').map(item => {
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
    const previous = periods.filter(b => b.itemId === item.id && b.status === 'paid' &&
      b.periodEnd < period.periodStart).sort((a,b) => b.periodEnd.localeCompare(a.periodEnd))[0];
    const overlaps = previous && periods.some(b => b !== previous && b.itemId === item.id &&
      b.status === 'paid' && b.periodStart <= previous.periodEnd && b.periodEnd >= previous.periodStart);
    const priorUsage = previous && !overlaps && entries.reduce((sum,r) => sum + (r.itemId === item.id &&
      r.usedAt >= previous.periodStart && r.usedAt <= previous.periodEnd ? r.quantity : 0), 0);
    const previousCost = priorUsage && previous ? previous.amount / priorUsage : undefined;
    return { item, period, usage, remaining, left, verdict, previousCost };
  });
}

export function endingSubscriptions(items: WorthItem[], entries: UsageRecord[], periods: BillingPeriod[], today: string) {
  const active = items.filter(item => item.status === 'active' && item.purchaseDate <= today);
  const ending = reviewSubscriptions(active, entries, periods, today)
    .filter(row => row.period !== undefined && row.period.amount > 0 && row.left <= 3);
  return new Map(ending.map(row => [row.item.id, row]));
}

export function homeReminders(items: WorthItem[], entries: UsageRecord[], periods: BillingPeriod[], today: string) {
  const renewals = items.flatMap(item => {
    if (item.category !== 'subscription' || item.status !== 'active' || item.purchaseDate > today) return [];
    const paid = periods.filter(p => p.itemId === item.id && p.status === 'paid');
    const current = paid.filter(p => p.periodStart <= today && today <= p.periodEnd);
    if (current.length !== 1 || !current[0].amount || paid.some(p => p.periodStart > today)) return [];
    const left = getDaysOwned(today, current[0].periodEnd) - 1;
    return left <= 7 ? [{item, left, period:current[0]}] : [];
  }).sort((a,b) => a.left - b.left);
  const {dormant} = reviewItems(items, entries, periods, today);
  const quiet = dormant.filter(row => row.gap >= 14 && !renewals.some(r => r.item.id === row.item.id));
  return {renewals, quiet};
}
