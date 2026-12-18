import { RecoveryView } from './views/RecoveryView';
import type { ReadResult } from './utils/storedRecords';
import { costFeedback } from './utils/home';
import { adjustUsage } from './utils/usageBalance';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { WorthItem, UsageRecord, BillingPeriod, BillingCycle, AppSettings, ToastMessage, ItemStats } from './types';
import {
  loadData,
  saveChanges, type Changes,
  isDemoMode,
  demoPageUrl,
  personalPageUrl,
} from './utils/storage';
import {
  calculateItemStats,
  getTodayDateString,
  formatKRW,
} from './utils/calculator';
import { datedUsage } from './utils/report';
import { calculateAchievements, streaks } from './utils/achievements';
import { AppInstall } from './components/AppInstall';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ToastContainer } from './components/Toast';
import { ItemFormModal } from './components/ItemFormModal';
import { QuickLogModal } from './components/QuickLogModal';
import { ItemDetailModal } from './components/ItemDetailModal';
import { SettingsModal } from './components/SettingsModal';
import { ReceiptModal } from './components/ReceiptModal';
import { HomeView } from './views/HomeView';
import { ItemsView } from './views/ItemsView';
import { AnalyticsView } from './views/AnalyticsView';
import { AchievementsView } from './views/AchievementsView';

function getBillingPeriodEnd(purchaseDate: string, cycle: BillingCycle): string {
  const [year, month, day] = purchaseDate.split('-').map(Number);
  const targetMonthIndex = month - 1 + (cycle === 'yearly' ? 12 : 1);
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth = targetMonthIndex % 12;
  const lastDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  return `${targetYear}-${String(targetMonth + 1).padStart(2, '0')}-${String(Math.min(day, lastDay)).padStart(2, '0')}`;
}
export default function App() {
  // State
  const [loaded, setLoaded] = useState(false);
  const [items, setItems] = useState<WorthItem[]>([]);
  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [billingPeriods, setBillingPeriods] = useState<BillingPeriod[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    hasCompletedOnboarding: false,
    version: '1.0.0',
  });

  const [activeTab, changeTab] = useState<string>('home');
  const setActiveTab = (tab: string) => {
    changeTab(tab);
    window.scrollTo({top: 0, behavior: 'instant'});
  };
  const [draftKey, resetDraft] = React.useReducer((key: number) => key + 1, 0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WorthItem | null>(null);
  const [selectedItem, setSelectedItem] = useState<WorthItem | null>(null);
  const [quickLogItem, setQuickLogItem] = useState<WorthItem | null>(null);
  const [editingRecord, setEditingRecord] = useState<UsageRecord | null>(null);
  const [restoreFile, setRestoreFile] = useState<File>();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [receiptStats, setReceiptStats] = useState<ItemStats | null>(null);

  const [failure, setFailure] = useState<Exclude<ReadResult, {kind:'ready'}>>();
  useEffect(() => {
    const result = loadData();
    if (result.kind !== 'ready') {
      setFailure(result);
      return;
    }
    const {items:loadedItems, usageRecords:loadedRecords, billingPeriods:loadedBilling, settings:loadedSettings} = result.data;
    setLoaded(true);
    setItems(loadedItems);
    setRecords(loadedRecords);
    setBillingPeriods(loadedBilling);
    setSettings(loadedSettings);

    // Open registration directly when returning from the demo
    if (!isDemoMode && new URLSearchParams(window.location.search).get('start') === '1' && loadedItems.length === 0) {
      setIsAddItemOpen(true);
      const url = new URL(window.location.href);
      url.searchParams.delete('start');
      window.history.replaceState(null, '', url);
    }
  }, []);

  function commit(changes: Changes) {
    if (!saveChanges(changes)) return false;
    if (changes.items) setItems(changes.items);
    if (changes.usageRecords) setRecords(changes.usageRecords);
    if (changes.billingPeriods) setBillingPeriods(changes.billingPeriods);
    if (changes.settings) setSettings(changes.settings);
    return true;
  }

  // Toast Helper
  const addToast = useCallback(
    (title: string, description?: string, type: 'success' | 'info' | 'warning' = 'success', undoId?: string, costUpdate?: ToastMessage['costUpdate']) => {
      const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
      setToasts([{ id, title, description, type, undoId, costUpdate }]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Calculate Item Stats
  // Installed apps may stay mounted overnight.
  const [today, setToday] = useState(() => getTodayDateString());
  useEffect(() => {
    let timer: number;
    function refreshDay() {
      const now = new Date();
      setToday(getTodayDateString(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      window.clearTimeout(timer);
      timer = window.setTimeout(refreshDay, midnight.getTime() - now.getTime() + 100);
    }
    refreshDay();
    document.addEventListener('visibilitychange', refreshDay);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refreshDay);
    };
  }, []);

  const itemStatsList = useMemo(() => {
    return items.map((item) => calculateItemStats(item, records, billingPeriods));
  }, [items, records, billingPeriods, today]);

  // Selected Item Stats for Detail view
  const selectedItemStats = useMemo(() => {
    if (!selectedItem) return null;
    const found = items.find((i) => i.id === selectedItem.id);
    if (!found) return null;
    return calculateItemStats(found, records, billingPeriods);
  }, [selectedItem, items, records, billingPeriods, today]);

  const entries = useMemo(() => datedUsage(items, records, today), [items, records, today]);
  const streak = useMemo(() => streaks(entries, today), [entries, today]);
  const achievements = useMemo(() => calculateAchievements(itemStatsList, entries, streak),
    [itemStatsList, entries, streak]);

  const previousAwards = React.useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!loaded) return;
    const previous = previousAwards.current;
    const earned = achievements.filter(a => a.isUnlocked);
    previousAwards.current = new Set(earned.map(a => a.id));
    if (!previous) return;
    const added = earned.filter(a => !previous.has(a.id));
    if (!added.length) return;
    const title = added.length === 1 ? '새 업적 · ' + added[0].title : '새 업적 ' + added.length + '개 달성';
    setToasts(prev => prev[0]?.undoId
      ? [{ ...prev[0], title }]
      : [{ id: added[0].id, title, description: added.length === 1 ? added[0].description : added.map(a => a.title).join(' · '), type: 'success' }]);
  }, [achievements, loaded]);


  const handleStartAdding = () => {
    setToasts([]);
    setEditingItem(null);
    setIsAddItemOpen(true);
  };

  // Add / Edit Item
  const handleSaveItem = (
    itemData: Omit<WorthItem, 'id' | 'createdAt' | 'updatedAt'>,
    initialQuantity: number,
    existingId?: string
  ) => {
    const nowIso = new Date().toISOString();

    const changes: Changes = {};
    if (existingId) {
      if (itemData.usageMethod === 'usage') {
        const revised = adjustUsage(records, existingId, initialQuantity, itemData.purchaseDate, nowIso, editingItem?.createdAt);
        if (revised !== records) {
          changes.usageRecords = revised;
        }
      }
      const updated = items.map((it) => {
        if (it.id === existingId) {
          return {
            ...it,
            ...itemData,
            updatedAt: nowIso,
          };
        }
        return it;
      });
      if (!commit({ ...changes, items: updated })) return false;

      if (selectedItem?.id === existingId) {
        const found = updated.find((it) => it.id === existingId);
        if (found) setSelectedItem(found);
      }

      addToast('소비 정보가 수정되었습니다.', itemData.name, 'success');
      setEditingItem(null);
    } else {
      // Create new item with UUID
      const newItemId = 'item-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
      const newItem: WorthItem = {
        ...itemData,
        id: newItemId,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const newItemsList = [newItem, ...items];
      changes.items = newItemsList;

      if (!isDemoMode && !settings.hasStartedUsing) {
        const updated = { ...settings, hasCompletedOnboarding: true, hasStartedUsing: true };
        changes.settings = updated;
      }
      if (initialQuantity > 0 && newItem.usageMethod === 'usage') {
        const revised = adjustUsage(records, newItemId, initialQuantity, newItem.purchaseDate, nowIso);
        changes.usageRecords = revised;
      }

      // Handle subscription initial billing period
      if (newItem.category === 'subscription') {

        const initialPeriod: BillingPeriod = {
          id: 'bp-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
          itemId: newItemId,
          periodStart: newItem.purchaseDate,
          periodEnd: getBillingPeriodEnd(newItem.purchaseDate, newItem.billingCycle === 'yearly' ? 'yearly' : 'monthly'),
          amount: newItem.purchasePrice,
          status: 'paid',
        };
        const newBillingList = [initialPeriod, ...billingPeriods];
        changes.billingPeriods = newBillingList;
      }

      if (!commit(changes)) return false;
      resetDraft();
      addToast('새 소비가 등록되었습니다!', `${newItem.name} 가치 추적을 시작합니다.`, 'success');
      setSelectedItem(null);
      setActiveTab('home');
    }
  };

  function undoUsage(id: string) {
    const owner = records.find(record => record.id === id)?.itemId;
    if (!items.some(item => item.id === owner && item.status === 'active')) return;
    const updated = records.filter(record => record.id !== id);
    if (updated.length === records.length) return;
    if (commit({ usageRecords: updated })) addToast('방금 추가한 기록을 취소했어요.', undefined, 'info');
  }

  // Custom Record Save
  const handleSaveCustomRecord = (
    itemId: string,
    quantity: number,
    usedAt: string,
    note?: string,
    showAbove = false
  ) => {
    const parentItem = items.find((i) => i.id === itemId);
    if (parentItem?.status !== 'active') return false;

    const currentStats = calculateItemStats(parentItem, records, billingPeriods);
    const wasGoalAchieved = currentStats.isGoalAchieved;

    const nowIso = new Date().toISOString();
    const newRecord: UsageRecord = {
      id: 'rec-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
      itemId,
      usedAt,
      quantity,
      note,
      createdAt: nowIso,
    };

    const updatedRecords = [newRecord, ...records];
    if (!commit({ usageRecords: updatedRecords })) return false;

    const updatedStats = calculateItemStats(parentItem, updatedRecords, billingPeriods);

    const unit = parentItem.usageUnit;
    const amount = unit === '시간' && quantity === 0.5 ? '30분' : quantity + unit;
    const before = currentStats.currentUnitCost;
    const after = updatedStats.currentUnitCost;
    const feedback = costFeedback(before, after);
    const change = after == null ? undefined : before == null
      ? `첫 단가 ${formatKRW(after)} / ${unit}`
      : `${formatKRW(before)} → ${formatKRW(after)} / ${unit}`;
    addToast(!wasGoalAchieved && updatedStats.isGoalAchieved ? '목표 단가 달성!' : `${parentItem.name} +${amount}`,
      change, 'success', newRecord.id, feedback ? { itemId, message: feedback, showAbove } : undefined);
    return true;
  };

  // Update Existing Record
  const handleUpdateRecord = (
    recordId: string,
    quantity: number,
    usedAt: string,
    note?: string
  ) => {
    const updated = records.map((r) => {
      if (r.id === recordId) {
        return {
          ...r,
          source: undefined,
          quantity,
          usedAt,
          note,
        };
      }
      return r;
    });

    if (!commit({ usageRecords: updated })) return false;
    addToast('사용 기록이 수정되었습니다.', undefined, 'info');
    setEditingRecord(null);
  };

  // Delete Record
  const handleDeleteRecord = (recordId: string) => {
    const updated = records.filter((r) => r.id !== recordId);
    if (!commit({ usageRecords: updated })) return false;
    addToast('사용 기록이 삭제되었습니다.', undefined, 'info');
  };

  // Delete Item & Cascade
  const handleDeleteItem = (itemId: string) => {
    const updatedItems = items.filter((i) => i.id !== itemId);
    const updatedRecords = records.filter((r) => r.itemId !== itemId);
    const updatedPeriods = billingPeriods.filter((b) => b.itemId !== itemId);

    if (!commit({ items: updatedItems, usageRecords: updatedRecords, billingPeriods: updatedPeriods,
      settings: settings.pinnedItemId === itemId ? { ...settings, pinnedItemId: undefined } : settings })) return false;

    if (selectedItem?.id === itemId) {
      setSelectedItem(null);
    }

    addToast('소비 항목이 삭제되었습니다.', '관련 기록도 함께 정리되었습니다.', 'info');
  };

  // Change Item Status
  const handleChangeStatus = (itemId: string, newStatus: WorthItem['status'], settlement?: WorthItem['settlement']) => {
    const updated = items.map((it) => {
      if (it.id === itemId) {
        return { ...it, status: newStatus, settlement, updatedAt: new Date().toISOString() };
      }
      return it;
    });
    if (!commit({ items: updated, settings: newStatus !== 'active' && settings.pinnedItemId === itemId
      ? { ...settings, pinnedItemId: undefined } : settings })) return false;
    if (selectedItem?.id === itemId) {
      const found = updated.find((it) => it.id === itemId);
      if (found) setSelectedItem(found);
    }
    setToasts([]);
    return true;
  };

  // Add Billing Period for Subscription
  const handleAddBillingPeriod = (
    itemId: string,
    periodData: Omit<BillingPeriod, 'id' | 'itemId'>
  ) => {
    const newPeriod: BillingPeriod = {
      ...periodData,
      id: 'bp-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
      itemId,
    };
    const updated = [...billingPeriods, newPeriod];
    if (!commit({ billingPeriods: updated })) return false;
    addToast('구독 결제기간이 추가되었습니다.', undefined, 'success');
  };

  // Delete Billing Period
  const handleDeleteBillingPeriod = (periodId: string) => {
    const updated = billingPeriods.filter((b) => b.id !== periodId);
    if (!commit({ billingPeriods: updated })) return false;
    addToast('결제기간이 삭제되었습니다.', undefined, 'info');
  };

  // Sync data after backup restore / reset / demo load
  const handleDataReload = () => {
    previousAwards.current = null;
    resetDraft();
    const result = loadData();
    if (result.kind !== 'ready') {
      setFailure(result);
      return;
    }
    const {items:restored, usageRecords, billingPeriods, settings} = result.data;
    setItems(restored);
    setRecords(usageRecords);
    setBillingPeriods(billingPeriods);
    setSettings(settings);
    setSelectedItem(null);
    setActiveTab(restored.length && restored.every(i => i.status !== 'active') ? 'items' : 'home');
  };

  const handleOpenDemo = () => window.location.assign(demoPageUrl);

  if (failure) return <RecoveryView failure={failure}/>;
  if (!loaded) return <main className="p-6" role="status">기록을 불러오는 중이에요.</main>;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans app-shell md:pb-8">
      {/* Toast Notification Container */}
      {!isAddItemOpen && !quickLogItem && <ToastContainer toasts={toasts} onDismiss={dismissToast} onUndo={undoUsage} />}

      {/* Main Top Header */}
      <Header
        unlockedCount={achievements.filter(a => a.isUnlocked).length}
        onOpenAddItem={handleStartAdding}
        onOpenSettings={() => setIsSettingsOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {isDemoMode && (
        <aside className="demo-line">
          <div className="max-w-5xl mx-auto px-4 flex items-center justify-between gap-3 text-xs">
            <span><b>샘플</b> · 새로고침 시 초기화</span>
            <a href={personalPageUrl} className="shrink-0 font-bold py-3.5 underline underline-offset-4">내 소비 시작하기</a>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <main className="app-page flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <HomeView
            onRestore={file => { setRestoreFile(file); setIsSettingsOpen(true); }}
            periods={billingPeriods}
            today={today}
            costUpdate={toasts[0]?.costUpdate}
            items={items}
            itemStats={itemStatsList}
            records={entries}
            consecutiveStreak={streak.current}
            onOpenAddItem={handleStartAdding}
            onSelectItem={(item) => setSelectedItem(item)}
            pinnedItemId={settings.pinnedItemId}
            onLog={(item, quantity, showAbove) => handleSaveCustomRecord(item.id, quantity, getTodayDateString(), undefined, showAbove)}
            onNavigateToItems={() => setActiveTab('items')}
            onNavigateToAnalytics={() => setActiveTab('analytics')}
            onLoadDemoData={!isDemoMode ? handleOpenDemo : undefined}
          />
        )}

        {activeTab === 'items' && (
          <ItemsView
            onStart={handleStartAdding}
            itemStats={itemStatsList}
            onSelectItem={(item) => setSelectedItem(item)}
            onQuickAddOne={item => handleSaveCustomRecord(item.id, 1, getTodayDateString())}
            onOpenLogModal={(item) => setQuickLogItem(item)}
            onOpenReceipt={(st) => setReceiptStats(st)}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            billingPeriods={billingPeriods}
            items={items}
            itemStats={itemStatsList}
            records={records}
            onSelectItem={(item) => setSelectedItem(item)}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsView
            items={items}
            onSelectItem={setSelectedItem}
            onHome={() => setActiveTab('home')}
            entries={entries}
            today={today}
            achievements={achievements}
            consecutiveStreak={streak.current}
            best={streak.best}
            onStart={handleStartAdding}
          />
        )}
      </main>
      {!isDemoMode && (
        <footer className="max-w-5xl w-full mx-auto px-4 pb-6 text-sm text-slate-500 space-y-4">
          {items.length > 0 && <button className="storage-link" onClick={() => setIsSettingsOpen(true)}>
            이 브라우저에만 저장 중 · 백업 및 복원
          </button>}
          <AppInstall />
        </footer>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Modals */}
      {/* 2. Item Form Wizard Modal (Create & Edit) */}
      <ItemFormModal
        key={draftKey}
        isOpen={isAddItemOpen && !editingItem}
        onClose={() => setIsAddItemOpen(false)}
        onSave={handleSaveItem}
      />
      {editingItem && <ItemFormModal
        isOpen={isAddItemOpen}
        onClose={() => {
          setIsAddItemOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        editingItem={editingItem}
        existingRecords={records}
      />}

      {/* 3. Item Detail Modal */}
      {selectedItemStats && (
        <ItemDetailModal
          stats={selectedItemStats}
          records={records}
          billingPeriods={billingPeriods}
          isOpen={!!selectedItem}
          onClose={() => setSelectedItem(null)}
          onEditItem={() => {
            setToasts([]);
            setEditingItem(selectedItemStats.item);
            setIsAddItemOpen(true);
          }}
          pinned={settings.pinnedItemId === selectedItemStats.item.id}
          onPin={() => commit({ settings: { ...settings, pinnedItemId:
            settings.pinnedItemId === selectedItemStats.item.id ? undefined : selectedItemStats.item.id } })}
          onRate={satisfaction => commit({ items: items.map(item => item.id === selectedItemStats.item.id
            ? {...item, satisfaction, updatedAt:new Date().toISOString()} : item) })}
          onFavorite={() => commit({ items: items.map(item => item.id === selectedItemStats.item.id
            ? { ...item, favorite: !item.favorite } : item) })}
          onDeleteItem={handleDeleteItem}
          onAddQuickRecord={(qty) => {
            handleSaveCustomRecord(
              selectedItemStats.item.id,
              qty,
              getTodayDateString(),
              undefined
            );
          }}
          onOpenLogModal={(recordToEdit) => {
            if (recordToEdit) {
              setEditingRecord(recordToEdit);
              setQuickLogItem(selectedItemStats.item);
            } else {
              setEditingRecord(null);
              setQuickLogItem(selectedItemStats.item);
            }
          }}
          onDeleteRecord={handleDeleteRecord}
          onAddBillingPeriod={(p) => handleAddBillingPeriod(selectedItemStats.item.id, p)}
          onDeleteBillingPeriod={handleDeleteBillingPeriod}
          onChangeStatus={(st, end) => handleChangeStatus(selectedItemStats.item.id, st, end)}
          onOpenReceipt={() => setReceiptStats(selectedItemStats)}
        />
      )}

      {/* 4. Quick Log Modal */}
      <QuickLogModal
        isOpen={!!quickLogItem}
        item={quickLogItem}
        onClose={() => {
          setQuickLogItem(null);
          setEditingRecord(null);
        }}
        onSaveRecord={handleSaveCustomRecord}
        editingRecord={editingRecord}
        onUpdateRecord={handleUpdateRecord}
      />

      {/* 5. Settings / Backup Modal */}
      <SettingsModal
        current={{items, usageRecords:records, billingPeriods, settings}}
        initialFile={restoreFile}
        isOpen={isSettingsOpen}
        onClose={() => { setRestoreFile(undefined); setIsSettingsOpen(false); }}
        onDataChanged={handleDataReload}
        showToast={addToast}
      />

      {/* 6. Official Value Receipt Modal */}
      <ReceiptModal
        stats={receiptStats}
        isOpen={!!receiptStats}
        onClose={() => setReceiptStats(null)}
      />
    </div>
  );
}
