import { validateAndParseBackup, type CurrentData } from './backup.ts';

export const DATA_KEYS = {
  items: 'worthit:v1:items',
  usageRecords: 'worthit:v1:usageRecords',
  billingPeriods: 'worthit:v1:billingPeriods',
  settings: 'worthit:v1:settings',
};

type Store = Pick<Storage, 'getItem'>;
export type Snapshot = Record<string, string | null>;
export type ReadResult =
  | { kind: 'ready'; snapshot: Snapshot; data: CurrentData }
  | { kind: 'damaged'; snapshot: Snapshot }
  | { kind: 'unavailable' };

export function unchanged(store: Store, snapshot: Snapshot) {
  return Object.entries(snapshot).every(([key, raw]) => store.getItem(key) === raw);
}

export function readRecords(store: Store): ReadResult {
  const snapshot: Snapshot = {};
  try {
    for (const key of Object.values(DATA_KEYS)) snapshot[key] = store.getItem(key);
  } catch {
    return { kind: 'unavailable' };
  }
  // Only absent keys have defaults. A failed read is never an empty account.
  try {
    const json = JSON.stringify({
      items: JSON.parse(snapshot[DATA_KEYS.items] ?? '[]'),
      usageRecords: JSON.parse(snapshot[DATA_KEYS.usageRecords] ?? '[]'),
      billingPeriods: JSON.parse(snapshot[DATA_KEYS.billingPeriods] ?? '[]'),
      settings: JSON.parse(snapshot[DATA_KEYS.settings] ?? '{"hasCompletedOnboarding":false,"version":"1.0.0"}'),
    });
    const { data } = validateAndParseBackup(json, 'local');
    if (data) return {kind:'ready', snapshot, data};
  } catch {
    // Preserve the original strings for recovery, including partial JSON.
  }
  return { kind: 'damaged', snapshot };
}
