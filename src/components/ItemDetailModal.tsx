import { ItemArt } from './ItemArt';
import { forecastGoal } from '../utils/planning';
import React, { useState } from 'react';
import {
  Star, Pin, Edit,
  Trash2,
  Plus,
  Clock,
  ArrowLeft,
  AlertCircle,
  CreditCard,
  CreditCard as BillingIcon,
  Receipt,
  TrendingDown,
  Calculator,
} from 'lucide-react';
import { WorthItem, UsageRecord, BillingPeriod, ItemStats } from '../types';
import {
  formatKRW,
  formatDate,
  getRealLifeEquivalence,
  simulateNextUses,
} from '../utils/calculator';

interface ItemDetailModalProps {
  stats: ItemStats;
  records: UsageRecord[];
  billingPeriods: BillingPeriod[];
  isOpen: boolean;
  onClose: () => void;
  pinned: boolean;
  onPin: () => void;
  onFavorite: () => void;
  onEditItem: () => void;
  onDeleteItem: (itemId: string) => boolean | void;
  onAddQuickRecord: (quantity: number) => void;
  onOpenLogModal: (recordToEdit?: UsageRecord) => void;
  onDeleteRecord: (recordId: string) => void;
  onAddBillingPeriod: (period: Omit<BillingPeriod, 'id' | 'itemId'>) => void;
  onDeleteBillingPeriod: (periodId: string) => void;
  onChangeStatus: (newStatus: WorthItem['status']) => void;
  onOpenReceipt?: () => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  stats,
  records,
  billingPeriods,
  isOpen,
  onClose,
  pinned, onPin, onFavorite, onEditItem,
  onDeleteItem,
  onAddQuickRecord,
  onOpenLogModal,
  onDeleteRecord,
  onAddBillingPeriod,
  onDeleteBillingPeriod,
  onChangeStatus,
  onOpenReceipt,
}) => {
  const [activeTab, setActiveTab] = useState<'records' | 'simulator'>('records');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
  const [showAddPeriod, setShowAddPeriod] = useState(false);

  // Period form
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [periodAmount, setPeriodAmount] = useState(stats.item.purchasePrice.toString());
  const [periodError, setPeriodError] = useState('');

  if (!isOpen) return null;

  const { item, progress, isGoalAchieved, remainingUsage, requiredUsage, daysOwned, totalUsage } =
    stats;
  const isDays = item.usageMethod === 'days';
  const unit = isDays ? '일' : item.usageUnit;

  const itemRecords = records
    .filter((r) => r.itemId === item.id)
    .sort((a, b) => b.usedAt.localeCompare(a.usedAt));

  const forecast = forecastGoal(stats, itemRecords);
  const itemPeriods = billingPeriods.filter((b) => b.itemId === item.id);

  const equivalence = stats.currentUnitCost !== null
    ? getRealLifeEquivalence(stats.currentUnitCost)
    : null;

  const simulations = simulateNextUses(item, totalUsage, [1, 3, 5, 10], stats.totalSpent);

  const handlePeriodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodStart || !periodEnd) return;
    const amount = Number(periodAmount);
    if (periodEnd < periodStart || !Number.isFinite(amount) || amount < 0) {
      setPeriodError('종료일은 시작일 이후로, 결제 금액은 0원 이상으로 입력해 주세요.');
      return;
    }
    onAddBillingPeriod({
      periodStart,
      periodEnd,
      amount: Math.round(amount),
      status: 'paid',
    });
    setShowAddPeriod(false);
    setPeriodError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div role="dialog" aria-modal="true" aria-labelledby="detail-title" className="detail-sheet bg-white rounded-t-3xl sm:rounded-3xl max-w-xl w-full max-h-[96dvh] sm:max-h-[92dvh] flex flex-col shadow-2xl border border-slate-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <button onClick={onClose} aria-label="뒤로가기"><ArrowLeft size={20}/></button>
          <h2 id="detail-title" className="flex-1 min-w-0 font-bold text-lg truncate" title={item.name}>{item.name}</h2>
          <div className="flex items-center">
            {onOpenReceipt && (
              <button
                onClick={onOpenReceipt}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200/80 mr-1"
                title="본전 영수증 보기"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">영수증</span>
              </button>
            )}
            <button
              onClick={onEditItem}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              title="수정하기"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              title="삭제하기"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <div className="personalize">
            <button aria-pressed={!!item.favorite} onClick={onFavorite}><Star size={16}/>즐겨찾기</button>
            {item.status === 'active' && <button aria-pressed={pinned} onClick={onPin}><Pin size={16}/>{pinned ? '홈 고정 해제' : '홈 상단 고정'}</button>}
          </div>
          <section className="summary gap-4">
            <div>
              <ItemArt item={item}/>
              <p className="text-sm text-emerald-100 wrap-anywhere">{item.name} · {formatDate(item.purchaseDate)} 구매</p>
              <h3 className="text-sm mt-4">현재 사용 단가</h3>
              <p key={stats.currentUnitCost} className="price-change text-3xl font-bold mt-1">
                {stats.currentUnitCost === null ? '첫 기록 전' : <>{formatKRW(stats.currentUnitCost)} <span className="text-base font-medium">/ {unit}</span></>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 justify-between text-sm">
              <span>구매 {formatKRW(item.purchasePrice)}</span>
              <span>목표 {formatKRW(item.targetUnitCost)} / {unit}</span>
            </div>
            <div className="border-t border-white/20 pt-4">
              <div className="flex justify-between text-sm">
                <span>{isDays ? daysOwned : totalUsage}{unit} / {requiredUsage}{unit}</span>
                <strong>{progress}%</strong>
              </div>
              <div className="meter my-2"><div style={{width: Math.min(100, Math.max(0, progress)) + '%'}}/></div>
              <p className="text-sm">{isGoalAchieved ? '목표 달성' : '목표까지 ' + remainingUsage + unit + ' 남았어요'}</p>
            </div>
            {forecast && (
              <div className="border-t border-white/20 pt-3 text-sm" aria-live="polite">
                {forecast.kind === 'estimate' ? <>
                  <div className="flex flex-wrap justify-between gap-1">
                    <strong>예상 목표일</strong>
                    <strong>{formatDate(forecast.target)} · {forecast.daysLeft}일 후</strong>
                  </div>
                  <p className="text-emerald-100 mt-1 text-xs">
                    {isDays ? '구매일부터 하루씩 계산해요.' : '최근 ' + forecast.days + '일의 사용 속도가 유지될 때예요.'}
                    {item.category === 'subscription' && ' 추가 결제는 제외했어요.'}
                  </p>
                  {forecast.afterExpiry && <p className="mt-2 text-amber-200">만료일({formatDate(item.expirationDate!)}) 이후에 목표에 도달할 것으로 보여요.</p>}
                </> : forecast.kind === 'insufficient'
                  ? <p>구매 후 7일째부터 최근 28일 중 이틀 이상 기록하면 예상 목표일이 보여요. 초기 누적 사용량은 제외해요.</p>
                  : <p>목표까지 100년 이상 걸릴 것으로 보여요. 사용 목표를 확인해 보세요.</p>}
              </div>
            )}
          </section>
          <div>
            {/* Real Life Equivalence Banner */}
            {equivalence && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-base">{equivalence.emoji}</span>
                <span className="font-semibold text-slate-800">
                  {equivalence.label}:
                </span>
                <span className="text-slate-500">{equivalence.text}</span>
              </div>
            )}
          </div>

          {/* Quick Usage Recording Controls (for usage based) */}
          {!isDays && (
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-slate-800">사용 기록 추가</span>
              <div className="flex flex-wrap items-center gap-2">
                {unit === '시간' && <button className="px-2 text-sm rounded-xl border border-slate-200" onClick={() => onAddQuickRecord(0.5)}>+30분</button>}
                <button
                  type="button"
                  onClick={() => onAddQuickRecord(1)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm shadow-emerald-600/20"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>1{unit} 사용</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddQuickRecord(unit === '시간' ? 2 : 5)}
                  className="px-2 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-sm font-medium transition-colors"
                >
                  +{unit === '시간' ? '2시간' : '5' + unit}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLogModal()}
                  className="px-2 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-sm font-medium transition-colors flex items-center gap-1"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>직접 입력</span>
                </button>
              </div>
            </div>
          )}

          {/* Status selector banner */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-medium">상태</span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                {(['active', 'completed', 'archived'] as WorthItem['status'][]).map((st) => (
                  <button
                    key={st} aria-pressed={item.status === st}
                    onClick={() => onChangeStatus(st)}
                    className={`px-2 py-1 text-xs rounded-md transition-colors ${
                      item.status === st
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st === 'active' ? '사용 중' : st === 'completed' ? '사용 종료' : '보관'}
                  </button>
                ))}
              </div>
            </div>


          </div>

          {/* Tab Switcher: 기록 내역 vs 가치 시뮬레이터 */}
          {!isDays && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('records')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeTab === 'records'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                사용 기록 내역 ({itemRecords.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('simulator')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1 ${
                  activeTab === 'simulator'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>본전 시뮬레이터</span>
              </button>
            </div>
          )}

          {/* SIMULATOR TAB */}
          {!isDays && activeTab === 'simulator' && (
            <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3.5">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  더 사용했을 때 1{unit}당 단가 변화
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  방치하지 않고 몇 번만 더 써도 단가가 눈에 띄게 줄어듭니다!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {simulations.map((sim) => (
                  <div
                    key={sim.additional}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs space-y-1"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-700">
                        +{sim.additional}{unit} 더 쓰면
                      </span>
                      <span className="text-xs text-emerald-600 font-bold flex items-center gap-0.5">
                        <TrendingDown className="w-3 h-3" />
                        -{formatKRW(sim.reduction)}
                      </span>
                    </div>
                    <p className="text-base font-bold text-slate-900">
                      {formatKRW(sim.cost)}/{unit}
                    </p>
                    <p className="text-xs text-slate-400">
                      누적 {sim.totalCount}{unit} 도달 시
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subscription Billing Periods (if subscription) */}
          {item.category === 'subscription' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <BillingIcon className="w-4 h-4 text-emerald-600" />
                  <span>구독 결제 기간 관리 ({itemPeriods.length}건)</span>
                </h3>
                <button
                  onClick={() => setShowAddPeriod(!showAddPeriod)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  + 새 결제기간 추가
                </button>
              </div>

              {showAddPeriod && (
                <form
                  onSubmit={handlePeriodSubmit}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1">시작일</label>
                      <input
                        type="date"
                        value={periodStart}
                        onChange={(e) => setPeriodStart(e.target.value)}
                        required
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">종료일</label>
                      <input
                        type="date"
                        value={periodEnd}
                        onChange={(e) => setPeriodEnd(e.target.value)}
                        required
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">결제 금액 (원)</label>
                    <input
                      type="number"
                      value={periodAmount}
                      onChange={(e) => setPeriodAmount(e.target.value)}
                      min="0"
                      required
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  {periodError && <p className="text-xs text-rose-600" role="alert">{periodError}</p>}
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddPeriod(false)}
                      className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 rounded-lg"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-emerald-600 text-white font-medium rounded-lg"
                    >
                      저장
                    </button>
                  </div>
                </form>
              )}

              {itemPeriods.length === 0 ? (
                <p className="text-xs text-slate-400 py-2">
                  등록된 추가 결제기간이 없습니다. 최초 구매 금액이 기본 적용됩니다.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {itemPeriods.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    >
                      <div>
                        <span className="font-semibold text-slate-800">
                          {formatKRW(p.amount)}
                        </span>
                        <span className="text-slate-400 ml-2">
                          {formatDate(p.periodStart)} ~ {formatDate(p.periodEnd)}
                        </span>
                      </div>
                      <button
                        onClick={() => onDeleteBillingPeriod(p.id)}
                        className="text-slate-400 hover:text-rose-500 p-1"
                        title="결제기간 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Usage History List (for usage based) */}
          {(!isDays && activeTab === 'records') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900">
                  사용 기록 내역 ({itemRecords.length}건)
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenLogModal()}
                  className="text-xs text-emerald-600 font-semibold hover:text-emerald-700"
                >
                  + 기록 추가
                </button>
              </div>

              {itemRecords.length === 0 ? (
                <div className="text-center py-8 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50">
                  <Clock className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                  <p className="text-xs text-slate-500 font-medium">아직 사용 기록이 없습니다.</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    위 버튼을 눌러 첫 사용을 기록해 보세요!
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {itemRecords.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100/60 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            +{record.quantity}
                            {unit}
                          </span>
                          <span className="text-xs text-slate-500">
                            {formatDate(record.usedAt)}
                          </span>
                        </div>
                        {record.note && (
                          <p className="text-xs text-slate-600 mt-0.5 truncate max-w-xs">
                            {record.note}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenLogModal(record)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white"
                          title="기록 수정"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecordToDelete(record.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-white"
                          title="기록 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Delete Record Confirmation Modal */}
        {recordToDelete && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-xs w-full p-5 shadow-xl border border-slate-100">
              <h4 className="text-sm font-bold text-slate-900">사용 기록 삭제</h4>
              <p className="text-xs text-slate-600 mt-1">
                이 기록을 삭제하시겠습니까? 삭제 시 사용단가와 달성률이 다시 계산됩니다.
              </p>
              <div className="flex items-center justify-end gap-2 mt-4">
                <button
                  onClick={() => setRecordToDelete(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  취소
                </button>
                <button
                  onClick={() => {
                    onDeleteRecord(recordToDelete);
                    setRecordToDelete(null);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
                >
                  삭제하기
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Item Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-slate-100">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">소비 항목 삭제</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    <strong>"{item.name}"</strong> 소비와 연결된{' '}
                    <strong>{itemRecords.length}건</strong>의 모든 사용 기록이 영구히 삭제됩니다. 계속하시겠습니까?
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 mt-5">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  취소
                </button>
                <button
                  onClick={() => {
                    if (onDeleteItem(item.id) === false) return;
                    setShowDeleteConfirm(false);
                    onClose();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-sm shadow-rose-600/20"
                >
                  삭제 확인
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
