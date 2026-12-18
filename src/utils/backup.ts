import type { WorthItem, UsageRecord, BillingPeriod, AppSettings } from '../types';
import { settlementError } from './lifecycle.ts';
import { getTodayDateString } from './calculator.ts';

export interface BackupData {
  version: string;
  exportedAt: string;
  items: WorthItem[];
  usageRecords: UsageRecord[];
  billingPeriods: BillingPeriod[];
  settings: AppSettings;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const isAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

function isBackupItem(value: unknown): value is WorthItem {
  return isObject(value) && isText(value.id) && isText(value.name)
    && (value.satisfaction === undefined || ['만족','보통','아쉬움'].some(v => v === value.satisfaction))
    && (value.photo === undefined || (typeof value.photo === 'string' && value.photo.length <= 48000
      && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value.photo)))
    && (value.favorite === undefined || typeof value.favorite === 'boolean')
    && (typeof value.category === 'string' && ['item', 'subscription', 'membership', 'other'].includes(value.category))
    && isAmount(value.purchasePrice) && isDate(value.purchaseDate)
    && (typeof value.usageMethod === 'string' && ['days', 'usage'].includes(value.usageMethod))
    && (typeof value.usageUnit === 'string' && ['회', '시간', '개', '일'].includes(value.usageUnit))
    && isAmount(value.targetUnitCost) && (value.purchasePrice === 0 || value.targetUnitCost > 0)
    && (typeof value.status === 'string' && ['active', 'completed', 'archived'].includes(value.status))
    && isText(value.createdAt) && isText(value.updatedAt)
    && (value.billingCycle === undefined || (typeof value.billingCycle === 'string' && ['monthly', 'yearly'].includes(value.billingCycle)))
    && (value.expirationDate === undefined || isDate(value.expirationDate));
}

function isBackupRecord(value: unknown): value is UsageRecord {
  return isObject(value) && isText(value.id) && isText(value.itemId)
    && isDate(value.usedAt) && isAmount(value.quantity) && value.quantity > 0
    && isText(value.createdAt) && (value.note === undefined || typeof value.note === 'string')
    && (value.source === undefined || value.source === 'daily-check');
}

function isBackupPeriod(value: unknown): value is BillingPeriod {
  return isObject(value) && isText(value.id) && isText(value.itemId)
    && isDate(value.periodStart) && isDate(value.periodEnd) && value.periodStart <= value.periodEnd
    && isAmount(value.amount) && (typeof value.status === 'string' && ['paid', 'pending'].includes(value.status));
}

const hasUniqueIds = (entries: { id: string }[]) => new Set(entries.map(entry => entry.id)).size === entries.length;

export function validateAndParseBackup(jsonString: string, source: 'backup' | 'local' = 'backup'): {
  success: boolean;
  data?: BackupData;
  error?: string;
  summary?: { itemsCount: number; recordsCount: number; periodsCount: number };
} {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: '유효한 JSON 파일 형식이 아닙니다.' };
    }
    if (!Array.isArray(parsed.items) || !Array.isArray(parsed.usageRecords)) {
      return { success: false, error: 'Valumin 데이터 백업 형식이 올바르지 않습니다.' };
    }
    if (source === 'backup' && !parsed.items.length) return { success: false, error: '소비 항목이 없는 백업이에요. 다른 파일을 선택해 주세요.' };
    const periods = parsed.billingPeriods === undefined ? [] : parsed.billingPeriods;
    if (!parsed.items.every(isBackupItem) || !parsed.usageRecords.every(isBackupRecord)
      || !Array.isArray(periods) || !periods.every(isBackupPeriod)) {
      return { success: false, error: '백업 항목의 금액·날짜·사용량 또는 필수 정보가 올바르지 않습니다.' };
    }
    const itemIds = new Set(parsed.items.map((item: WorthItem) => item.id));
    if (!hasUniqueIds(parsed.items) || !hasUniqueIds(parsed.usageRecords) || !hasUniqueIds(periods)
      || parsed.usageRecords.some((record: UsageRecord) => !itemIds.has(record.itemId))
      || periods.some((period: BillingPeriod) => !itemIds.has(period.itemId))) {
      return { success: false, error: '백업에 중복 ID 또는 존재하지 않는 소비의 기록이 포함되어 있습니다.' };
    }
    const latest = new Map<string, string>();
    function track(id: string, date: string) {
      if (date > (latest.get(id) ?? '')) latest.set(id, date);
    }
    for (const record of parsed.usageRecords) track(record.itemId, record.usedAt);
    for (const period of periods) if (period.status === 'paid') track(period.itemId, period.periodStart);
    for (const item of parsed.items as WorthItem[]) {
      if (item.settlement !== undefined && (item.status !== 'completed' ||
          settlementError(item, item.settlement, latest.get(item.id) ?? '', getTodayDateString()))) {
        return { success: false, error: '종료일이나 판매 금액이 기록과 맞지 않아요.' };
      }
    }
    if (parsed.settings !== undefined && (!isObject(parsed.settings)
      || typeof parsed.settings.hasCompletedOnboarding !== 'boolean' || !isText(parsed.settings.version)
      || (parsed.settings.pinnedItemId !== undefined && !itemIds.has(parsed.settings.pinnedItemId))
      || (parsed.settings.hasStartedUsing !== undefined && typeof parsed.settings.hasStartedUsing !== 'boolean'))) {
      return { success: false, error: '백업의 앱 설정 형식이 올바르지 않습니다.' };
    }
    return {
      success: true,
      data: {
        version: parsed.version || '1.0.0',
        exportedAt: isText(parsed.exportedAt) && Number.isFinite(Date.parse(parsed.exportedAt)) ? parsed.exportedAt : '',
        items: parsed.items,
        usageRecords: parsed.usageRecords,
        billingPeriods: periods,
        settings: parsed.settings ?? {hasCompletedOnboarding:false, version:'1.0.0'},
      },
      summary: {
        itemsCount: parsed.items.length,
        recordsCount: parsed.usageRecords.length,
        periodsCount: Array.isArray(parsed.billingPeriods) ? parsed.billingPeriods.length : 0,
      },
    };
  } catch {
    return { success: false, error: '파일을 읽을 수 없어요. Valumin에서 저장한 JSON 백업을 선택해 주세요.' };
  }
}

export type CurrentData = Omit<BackupData, 'version' | 'exportedAt'>;

export function sameRecords(current: CurrentData, saved: CurrentData) {
  return JSON.stringify(current.items) === JSON.stringify(saved.items)
    && JSON.stringify(current.usageRecords) === JSON.stringify(saved.usageRecords)
    && JSON.stringify(current.billingPeriods) === JSON.stringify(saved.billingPeriods)
    && JSON.stringify(current.settings) === JSON.stringify(saved.settings);
}

export function recordDiff(from: CurrentData, to: CurrentData) {
  const before = new Map(from.items.map(item => [item.id, item]));
  const after = new Map(to.items.map(item => [item.id, item]));
  const removed = from.items.filter(item => !after.has(item.id)).map(item => item.name);
  const added = to.items.filter(item => !before.has(item.id)).map(item => item.name);
  const changed: string[] = [];
  const group = (data: CurrentData) => {
    const rows = new Map<string, string[]>();
    for (const row of [...data.usageRecords, ...data.billingPeriods]) {
      if (!rows.has(row.itemId)) rows.set(row.itemId, []);
      rows.get(row.itemId)!.push(JSON.stringify(row));
    }
    return rows;
  };
  const left = group(from), right = group(to);
  for (const [id, item] of after) {
    const old = before.get(id);
    if (!old) continue;
    const fields = [];
    if (item.purchasePrice !== old.purchasePrice) fields.push('구매 금액');
    if (item.photo !== old.photo) fields.push('사진');
    if (JSON.stringify(left.get(id)?.sort()) !== JSON.stringify(right.get(id)?.sort())) fields.push('사용·결제 내역');
    if (fields.length || JSON.stringify(item) !== JSON.stringify(old)) {
      const name = old.name === item.name ? item.name : old.name + ' → ' + item.name;
      changed.push(name + ' · ' + (fields.join(', ') || '소비 정보'));
    }
  }
  return [{title:'사라짐', names:removed}, {title:'변경됨', names:changed}, {title:'추가됨', names:added}]
    .filter(group => group.names.length);
}
