import { writeBatch } from './writeBatch';
import type { BackupData } from './backup';
import type { WorthItem, UsageRecord, BillingPeriod, AppSettings } from '../types';

const STORAGE_KEYS = {
  ITEMS: 'worthit:v1:items',
  RECORDS: 'worthit:v1:usageRecords',
  BILLING_PERIODS: 'worthit:v1:billingPeriods',
  SETTINGS: 'worthit:v1:settings',
  INSTALL_GUIDE: 'worthit:v1:installGuideDismissed',
};

const DEFAULT_SETTINGS: AppSettings = {
  hasCompletedOnboarding: false,
  version: '1.0.0',
};

function getLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Demo lives in a separate document and never reads or writes personal storage.
export const isDemoMode = new URLSearchParams(window.location.search).get('mode') === 'demo';
export const demoPageUrl = `${import.meta.env.BASE_URL}?mode=demo`;
export const personalPageUrl = `${import.meta.env.BASE_URL}?start=1`;

const demoMemory = new Map<string, string>();
if (isDemoMode) {
  const demo = getSampleDemoData();
  demoMemory.set(STORAGE_KEYS.ITEMS, JSON.stringify(demo.items));
  demoMemory.set(STORAGE_KEYS.RECORDS, JSON.stringify(demo.records));
  demoMemory.set(STORAGE_KEYS.BILLING_PERIODS, JSON.stringify(demo.billingPeriods));
  demoMemory.set(STORAGE_KEYS.SETTINGS, JSON.stringify({ ...DEFAULT_SETTINGS, hasCompletedOnboarding: true }));
}
const appStorage = {
  getItem: (key: string) => isDemoMode ? demoMemory.get(key) ?? null : localStorage.getItem(key),
  setItem: (key: string, value: string) => {
    if (isDemoMode) demoMemory.set(key, value);
    else localStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (isDemoMode) demoMemory.delete(key);
    else localStorage.removeItem(key);
  },
};

export function isInstallGuideDismissed(): boolean {
  try { return appStorage.getItem(STORAGE_KEYS.INSTALL_GUIDE) === 'true'; }
  catch { return false; }
}

export function dismissInstallGuide(): void {
  try { appStorage.setItem(STORAGE_KEYS.INSTALL_GUIDE, 'true'); }
  catch { /* The current page still hides the guide when storage is unavailable. */ }
}

export function loadItems(): WorthItem[] {
  try {
    const raw = appStorage.getItem(STORAGE_KEYS.ITEMS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load items from localStorage:', err);
    return [];
  }
}

export function loadRecords(): UsageRecord[] {
  try {
    const raw = appStorage.getItem(STORAGE_KEYS.RECORDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load usage records from localStorage:', err);
    return [];
  }
}

export function loadBillingPeriods(): BillingPeriod[] {
  try {
    const raw = appStorage.getItem(STORAGE_KEYS.BILLING_PERIODS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Failed to load billing periods from localStorage:', err);
    return [];
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = appStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch (err) {
    console.error('Failed to load settings:', err);
    return DEFAULT_SETTINGS;
  }
}

export type Changes = Partial<Pick<BackupData, 'items' | 'usageRecords' | 'billingPeriods' | 'settings'>>;

function persist(values: Record<string, string | null>) {
  try {
    writeBatch(appStorage, values);
    return true;
  } catch (error) {
    window.alert(error instanceof AggregateError
      ? '저장 중 일부 데이터를 되돌리지 못했어요. 더 입력하지 말고 새로고침한 뒤 백업을 확인해 주세요.'
      : '저장하지 못했어요. 브라우저의 저장 권한과 남은 공간을 확인한 뒤 다시 시도해 주세요.');
    return false;
  }
}

export function saveChanges(changes: Changes) {
  const values: Record<string, string> = {};
  if (changes.items) values[STORAGE_KEYS.ITEMS] = JSON.stringify(changes.items);
  if (changes.usageRecords) values[STORAGE_KEYS.RECORDS] = JSON.stringify(changes.usageRecords);
  if (changes.billingPeriods) values[STORAGE_KEYS.BILLING_PERIODS] = JSON.stringify(changes.billingPeriods);
  if (changes.settings) values[STORAGE_KEYS.SETTINGS] = JSON.stringify(changes.settings);
  return persist(values);
}

export function exportBackupData(): string {
  const data: BackupData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    items: loadItems(),
    usageRecords: loadRecords(),
    billingPeriods: loadBillingPeriods(),
    settings: loadSettings(),
  };
  return JSON.stringify(data, null, 2);
}

export function restoreBackupData(data: BackupData) {
  return saveChanges({
    items: data.items, usageRecords: data.usageRecords, billingPeriods: data.billingPeriods ?? [],
    settings: { ...data.settings, lastBackupDate: new Date().toISOString() },
  });
}

export function clearAllData() {
  return persist(Object.fromEntries(Object.values(STORAGE_KEYS).map(key => [key, null])));
}

export function getSampleDemoData(): {
  items: WorthItem[];
  records: UsageRecord[];
  billingPeriods: BillingPeriod[];
} {
  const now = new Date();
  const dateDaysAgo = (days: number) => {
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return getLocalDateString(date);
  };
  const createdAt = now.toISOString();

  const items: WorthItem[] = [
    {
      id: 'sample-item-phone', name: '스마트폰 (플래그십)', category: 'item', purchasePrice: 1200000,
      purchaseDate: dateDaysAgo(599), usageMethod: 'days', usageUnit: '일', targetUnitCost: 1000,
      status: 'active', createdAt, updatedAt: createdAt,
    },
    {
      id: 'sample-item-gym', name: '헬스장 6개월 회원권', category: 'membership', purchasePrice: 300000,
      purchaseDate: dateDaysAgo(60), usageMethod: 'usage', usageUnit: '회', targetUnitCost: 10000,
      status: 'active', expirationDate: getLocalDateString(new Date(now.getFullYear(), now.getMonth() + 4, 1)),
      createdAt, updatedAt: createdAt,
    },
    {
      id: 'sample-item-headphone', name: '노이즈 캔슬링 헤드폰', category: 'item', purchasePrice: 350000,
      purchaseDate: dateDaysAgo(180), usageMethod: 'usage', usageUnit: '회', targetUnitCost: 2000,
      status: 'active', createdAt, updatedAt: createdAt,
    },
    {
      id: 'sample-item-ott', name: 'OTT 프리미엄 구독', category: 'subscription', purchasePrice: 17000,
      purchaseDate: dateDaysAgo(90), usageMethod: 'usage', usageUnit: '시간', targetUnitCost: 500,
      billingCycle: 'monthly', status: 'active', createdAt, updatedAt: createdAt,
    },
  ];

  const gymNotes = ['상체 루틴', '유산소 40분', '하체 스쿼트', '등 & 이두', '스트레칭 및 러닝', '전신 서킷'];
  const records: UsageRecord[] = [
    ...[25, 20, 14, 8, 3, 1].map((daysAgo, index) => ({
      id: `rec-gym-${index + 1}`, itemId: 'sample-item-gym', usedAt: dateDaysAgo(daysAgo), quantity: 1,
      note: gymNotes[index], createdAt,
    })),
    {
      id: 'rec-hp-base', itemId: 'sample-item-headphone', usedAt: dateDaysAgo(30), quantity: 135,
      note: '초기 누적 사용량 (출퇴근 & 업무 음악 감상)', createdAt,
    },
    ...[4, 3, 2, 1, 0].map((daysAgo, index) => ({
      id: `rec-hp-${index + 1}`, itemId: 'sample-item-headphone', usedAt: dateDaysAgo(daysAgo), quantity: 1,
      note: ['카페 집중 작업', '출근길 팟캐스트', '온라인 화상 미팅', '야간 독서 및 로파이 음악', '퇴근길 감상'][index], createdAt,
    })),
    { id: 'rec-ott-1', itemId: 'sample-item-ott', usedAt: dateDaysAgo(2), quantity: 3, note: '주말 영화 관람', createdAt },
    { id: 'rec-ott-2', itemId: 'sample-item-ott', usedAt: dateDaysAgo(1), quantity: 2.5, note: '드라마 정주행', createdAt },
  ];

  const billingPeriods: BillingPeriod[] = [
    {
      id: 'bp-ott-1', itemId: 'sample-item-ott', periodStart: dateDaysAgo(60), periodEnd: dateDaysAgo(31),
      amount: 17000, status: 'paid',
    },
    {
      id: 'bp-ott-2', itemId: 'sample-item-ott', periodStart: dateDaysAgo(30), periodEnd: dateDaysAgo(-1),
      amount: 17000, status: 'paid',
    },
  ];

  return { items, records, billingPeriods };
}
