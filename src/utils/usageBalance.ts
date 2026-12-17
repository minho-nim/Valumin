import type { UsageRecord } from '../types';

export function isInitialUsage(r: UsageRecord, createdAt?: string) {
  return !r.source && (r.id.startsWith('rec-initial-') ||
    (!!createdAt && r.createdAt === createdAt && r.note === '초기 누적 사용량') ||
    (r.id === 'rec-hp-base' && r.itemId === 'sample-item-headphone'));
}

export function usageBalance(records: UsageRecord[], itemId: string, createdAt?: string) {
  const entries = records.filter(r => r.itemId === itemId);
  const initial = entries.find(r => isInitialUsage(r, createdAt));
  const recorded = entries.reduce((sum, r) => r === initial ? sum : sum + r.quantity, 0);
  return { initial, recorded, total: recorded + (initial?.quantity ?? 0) };
}

export function adjustUsage(records: UsageRecord[], itemId: string, total: number, purchaseDate: string, now: string, createdAt?: string) {
  const balance = usageBalance(records, itemId, createdAt);
  const quantity = total - balance.recorded;
  if (!Number.isFinite(quantity) || quantity < 0) throw new RangeError('날짜별 기록보다 적은 사용량입니다.');
  if (balance.initial) {
    if (!quantity) return records.filter(r => r !== balance.initial);
    return records.map(r => r === balance.initial ? { ...r, quantity, usedAt: purchaseDate } : r);
  }
  if (!quantity) return records;
  return [{
    id: 'rec-initial-' + itemId + '-' + now,
    itemId, quantity, usedAt: purchaseDate, note: '초기 누적 사용량', createdAt: now,
  }, ...records];
}
