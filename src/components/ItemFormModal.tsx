import { ItemArt } from './ItemArt';
import { Sheet } from './Sheet';
import { usageBalance } from '../utils/usageBalance';
import { PurchasePlanner } from './PurchasePlanner';
import React, { useState, useEffect } from 'react';
import { getTargetRecommendations } from '../utils/targetRecommendations';
import {
  X,
  Target,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  WorthItem,
  ItemCategory,
  UsageMethod,
  UsageUnit,
  BillingCycle,
  UsageRecord,
} from '../types';
import {
  getTodayDateString,
  formatKRW,
  formatDate,
  calculateRequiredUsage,
  getDaysOwned,
} from '../utils/calculator';

interface ItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    itemData: Omit<WorthItem, 'id' | 'createdAt' | 'updatedAt'>,
    initialQuantity: number,
    existingId?: string
  ) => boolean | void;
  editingItem?: WorthItem | null;
  existingRecords?: UsageRecord[];
}

interface TemplatePreset {
  label: string;
  name: string;
  category: ItemCategory;
  usageMethod: UsageMethod;
  usageUnit: UsageUnit;
  defaultPrice: number;
  targetUnitCost: number;
  hint: string;
}

const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    label: '헬스장',
    name: '헬스장 회원권',
    category: 'membership',
    usageMethod: 'usage',
    usageUnit: '회',
    defaultPrice: 300000,
    targetUnitCost: 10000,
    hint: '30회 방문 시 1회당 10,000원',
  },
  {
    label: '헤드폰/이어폰',
    name: '무선 노이즈캔슬링 헤드폰',
    category: 'item',
    usageMethod: 'usage',
    usageUnit: '회',
    defaultPrice: 350000,
    targetUnitCost: 2000,
    hint: '175회 착용 시 1회당 2,000원',
  },
  {
    label: '스마트폰',
    name: '스마트폰',
    category: 'item',
    usageMethod: 'days',
    usageUnit: '일',
    defaultPrice: 1200000,
    targetUnitCost: 1000,
    hint: '2년(730일) 보유 시 하루 1,600원',
  },
  {
    label: '커피머신/텀블러',
    name: '홈카페 커피머신',
    category: 'item',
    usageMethod: 'usage',
    usageUnit: '회',
    defaultPrice: 150000,
    targetUnitCost: 1500,
    hint: '100잔 마시면 회당 1,500원',
  },
  {
    label: 'OTT 구독',
    name: 'OTT 프리미엄 구독',
    category: 'subscription',
    usageMethod: 'usage',
    usageUnit: '시간',
    defaultPrice: 17000,
    targetUnitCost: 500,
    hint: '월 34시간 시청 시 시간당 500원',
  },
  {
    label: '러닝화/운동화',
    name: '러닝화',
    category: 'item',
    usageMethod: 'usage',
    usageUnit: '회',
    defaultPrice: 180000,
    targetUnitCost: 3000,
    hint: '60회 러닝 시 1회당 3,000원',
  },
  {
    label: '노트북/태블릿',
    name: '노트북',
    category: 'item',
    usageMethod: 'days',
    usageUnit: '일',
    defaultPrice: 1500000,
    targetUnitCost: 1500,
    hint: '3년(1,000일) 사용 시 하루 1,500원',
  },
];

export const ItemFormModal: React.FC<ItemFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingItem,
  existingRecords = [],
}) => {
  const [customPrice, setCustomPrice] = useState(false);
  const [planning, setPlanning] = useState(false);
  // Main simplified form states
  const [category, setCategory] = useState<ItemCategory>('item');
  const [name, setName] = useState('');
  const [purchasePrice, setPurchasePrice] = useState<string>('');
  const [purchaseDate, setPurchaseDate] = useState(getTodayDateString());
  const [usageMethod, setUsageMethod] = useState<UsageMethod>('usage');
  const [usageUnit, setUsageUnit] = useState<UsageUnit>('회');
  const [targetUnitCost, setTargetUnitCost] = useState<string>('5000');
  const [goalMode, setGoalMode] = useState<'count' | 'cost'>('count');
  const [goalCount, setGoalCount] = useState('');

  // Detailed options (toggleable)
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [initialUsage, setInitialUsage] = useState<string>('0');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [expirationDate, setExpirationDate] = useState('');

  // Errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const balance = editingItem ? usageBalance(existingRecords, editingItem.id, editingItem.createdAt) : null;
  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setPlanning(false);
    if (editingItem) {
      setCategory(editingItem.category);
      setName(editingItem.name);
      setPurchasePrice(editingItem.purchasePrice.toString());
      setPurchaseDate(editingItem.purchaseDate);
      setBillingCycle(editingItem.billingCycle || 'monthly');
      setExpirationDate(editingItem.expirationDate || '');
      setUsageMethod(editingItem.usageMethod);
      setUsageUnit(editingItem.usageUnit);
      setTargetUnitCost(editingItem.targetUnitCost.toString());
      setGoalMode('cost');
      setGoalCount(String(calculateRequiredUsage(editingItem.purchasePrice, editingItem.targetUnitCost, editingItem.usageMethod === 'days' ? '일' : editingItem.usageUnit)));
      const total = balance?.total ?? 0;
      setInitialUsage(String(total));
      setShowAdvanced(Boolean(editingItem.billingCycle || editingItem.expirationDate || total > 0));
    }
  }, [editingItem, isOpen]);

  useEffect(() => {
    const first = Object.keys(errors).find(key => errors[key]);
    if (first && document.activeElement?.getAttribute('type') === 'submit') {
      const fields: Record<string,string> = { name:'entry-name', purchasePrice:'entry-price', goalCount:'goal-count',
        targetUnitCost:'target-unit-cost', initialUsage:'entry-usage', purchaseDate:'entry-date' };
      document.getElementById(fields[first])?.focus();
    }
  }, [errors]);

  if (!isOpen) return null;

  const todayStr = getTodayDateString();

  // Apply a 1-tap template
  const handleSelectTemplate = (tmpl: TemplatePreset) => {
    setName(tmpl.name);
    setCategory(tmpl.category);
    setUsageMethod(tmpl.usageMethod);
    setUsageUnit(tmpl.usageUnit);
    const price = customPrice && purchasePrice ? purchasePrice : String(tmpl.defaultPrice);
    setPurchasePrice(price);
    setTargetUnitCost(tmpl.targetUnitCost.toString());
    setGoalMode('count');
    setGoalCount(String(calculateRequiredUsage(Number(price), tmpl.targetUnitCost, tmpl.usageUnit)));
    setErrors({});
  };

  // Quick price additions
  const handleAddPrice = (amount: number) => {
    const current = Number(purchasePrice) || 0;
    const next = current + amount;
    setCustomPrice(true);
    setPurchasePrice(next.toString());
    setErrors(prev => ({ ...prev, purchasePrice: '' }));
  };

  const priceNum = Math.round(Number(purchasePrice) || 0);
  const isDays = usageMethod === 'days';
  const effectiveUnit = isDays ? '일' : usageUnit;
  const countNum = Number(goalCount);
  const activeTargetCost = goalMode === 'count'
    ? (countNum > 0 ? priceNum / countNum : 0)
    : Number(targetUnitCost);

  // Validation
  const validateForm = (): boolean => {
    const errs: { [key: string]: string } = {};

    if (!name.trim()) {
      errs.name = '소비 이름을 입력해 주세요.';
    }

    if (purchasePrice === '' || isNaN(Number(purchasePrice)) || Number(purchasePrice) < 0) {
      errs.purchasePrice = '올바른 구매 금액을 입력해 주세요.';
    }

    if (Number(purchasePrice) > 0) {
      if (goalMode === 'count' && (!Number.isFinite(countNum) || countNum <= 0
        || (effectiveUnit === '시간' ? !Number.isSafeInteger(countNum * 2) : !Number.isSafeInteger(countNum)))) {
        errs.goalCount = effectiveUnit === '시간' ? '목표 사용 시간을 0.5시간 단위로 입력해 주세요.' : '목표 사용량을 1 이상의 정수로 입력해 주세요.';
      } else if (!Number.isFinite(activeTargetCost) || activeTargetCost <= 0) {
        errs.targetUnitCost = '나에게 맞는 목표 단가를 입력해 주세요.';
      }
    }

    if (!purchaseDate) {
      errs.purchaseDate = '구매일을 선택해 주세요.';
    } else if (purchaseDate > todayStr) {
      errs.purchaseDate = '미래 날짜는 구매일로 지정할 수 없습니다.';
    }

    if (!isDays) {
      const quantity = Number(initialUsage);
      if (quantity < (balance?.recorded ?? 0)) {
        errs.initialUsage = '날짜별 기록보다 줄이려면 상세 화면에서 해당 기록을 수정하세요.';
      } else if (!Number.isSafeInteger(quantity * (effectiveUnit === '시간' ? 2 : 1))) {
        errs.initialUsage = effectiveUnit === '시간' ? '0.5시간 단위로 입력하세요.' : '정수로 입력하세요.';
      }
    }
    if (errs.initialUsage || errs.purchaseDate) setShowAdvanced(true);
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const price = Math.round(Number(purchasePrice) || 0);
    const targetCost = activeTargetCost;
    const initUsage = Number(initialUsage) || 0;

    const itemData: Omit<WorthItem, 'id' | 'createdAt' | 'updatedAt'> = {
      name: name.trim(),
      category,
      purchasePrice: price,
      purchaseDate,
      usageMethod,
      usageUnit: usageMethod === 'days' ? '일' : usageUnit,
      targetUnitCost: price === 0 ? 0 : targetCost,
      status: editingItem?.status ?? 'active',
      billingCycle: category === 'subscription' ? billingCycle : undefined,
      expirationDate: category === 'membership' && expirationDate ? expirationDate : undefined,
    };

    if (onSave(itemData, initUsage, editingItem?.id) === false) return;
    onClose();
  };

  // Preserve the chosen usage count; only the displayed cost is rounded.
  const targetCostNum = activeTargetCost || 0;
  const requiredCount = activeTargetCost > 0 ? calculateRequiredUsage(priceNum, activeTargetCost, effectiveUnit) : 0;
  const targetRecommendations = getTargetRecommendations(priceNum, usageMethod, usageUnit, category, billingCycle);

  return (
    <Sheet titleId="entry-title" onClose={onClose} className="entry-sheet">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 id="entry-title" tabIndex={-1} className="text-xl font-bold">{editingItem ? '소비 수정' : planning ? '구매 전 비교' : '새 소비 등록'}</h2>
          {!editingItem && <button type="button" className="ml-auto px-2 text-sm font-bold text-emerald-700" onClick={() => setPlanning(!planning)}>
            {planning ? '등록으로 돌아가기' : '구매 전 비교'}
          </button>}
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {planning ? (
          <PurchasePlanner price={purchasePrice} usage={goalMode === 'count' ? goalCount : requiredCount > 0 ? String(requiredCount) : ''}
            unit={effectiveUnit} onApply={(price, usage, unit) => {
              setCustomPrice(true);
              setPurchasePrice(price);
              setUsageMethod(unit === '일' ? 'days' : 'usage');
              setUsageUnit(unit === '일' ? '회' : unit);
              setGoalMode('count');
              setGoalCount(usage);
              setErrors({});
              setPlanning(false);
            }}/>
        ) : <>
        <form noValidate id="entry-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* 1. Quick Presets (Only on new item) */}
          {!editingItem && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">예시로 채우기</p>
                {customPrice && <span className="text-xs text-emerald-700">입력한 가격 유지</span>}
              </div>
              <div className="preset-list flex items-center gap-2 overflow-x-auto pb-1">
                {TEMPLATE_PRESETS.map((tmpl) => (
                  <button
                    type="button"
                    key={tmpl.label}
                    aria-pressed={name === tmpl.name && category === tmpl.category} onClick={() => handleSelectTemplate(tmpl)}
                    className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-emerald-50 active:bg-emerald-100 border border-slate-200/80 hover:border-emerald-300 rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-900 transition-all shadow-2xs"
                  >
                    <ItemArt item={tmpl}/>
                    <span>{tmpl.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. Item Name */}
          <div>
            <label htmlFor="entry-name" className="block text-sm font-bold mb-2">
              소비 이름 <span className="text-emerald-600">*</span>
            </label>
            <input
              type="text"
              id="entry-name" placeholder="예: 헬스장 6개월 회원권"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none transition-all ${
                errors.name
                  ? 'border-rose-400 focus:border-rose-500 bg-rose-50/20'
                  : 'border-slate-200 focus:border-emerald-600'
              }`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          {/* 3. Price & Quick Add chips */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="entry-price" className="text-sm font-bold">
                구매 금액 (원) <span className="text-emerald-600">*</span>
              </label>
              {purchasePrice && !isNaN(Number(purchasePrice)) && (
                <span className="text-xs font-bold text-emerald-700">
                  {formatKRW(Number(purchasePrice))}
                </span>
              )}
            </div>
            <input
              type="number"
              min="0" inputMode="numeric"
              step="any"
              id="entry-price" placeholder="예: 300000"
              value={purchasePrice}
              onChange={(e) => {
                setCustomPrice(Boolean(e.target.value));
                setPurchasePrice(e.target.value);
                if (errors.purchasePrice)
                  setErrors((prev) => ({ ...prev, purchasePrice: '' }));
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 focus:outline-none transition-all ${
                errors.purchasePrice
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-200 focus:border-emerald-600'
              }`}
            />
            {errors.purchasePrice && (
              <p className="text-xs text-rose-500 mt-1">{errors.purchasePrice}</p>
            )}

            {/* Quick Price Buttons */}
            <div className="grid grid-cols-4 gap-2 mt-2">
              {[10000, 50000, 100000, 500000].map((amt) => (
                <button
                  type="button"
                  key={amt}
                  onClick={() => handleAddPrice(amt)}
                  className="px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 font-medium transition-colors"
                >
                  +{amt >= 10000 ? `${amt / 10000}만` : amt}
                </button>
              ))}
            </div>
          </div>

          {/* 4. How to use (Super Simple A/B choices) */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              기록 방식
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={usageMethod === 'usage'}
                onClick={() => {
                  setUsageMethod('usage');
                  if (usageUnit === '일') setUsageUnit('회');
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  usageMethod === 'usage'
                    ? 'border-emerald-600 bg-emerald-50/60 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">
                    직접 기록
                  </span>
                  {usageMethod === 'usage' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  횟수나 시간 입력
                </p>
              </button>

              <button
                type="button"
                aria-pressed={usageMethod === 'days'}
                onClick={() => {
                  setUsageMethod('days');
                }}
                className={`p-3 rounded-xl border text-left transition-all ${
                  usageMethod === 'days'
                    ? 'border-emerald-600 bg-emerald-50/60 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">
                    자동 계산
                  </span>
                  {usageMethod === 'days' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  구매일부터 지난 일수
                </p>
              </button>
            </div>
          </div>

          {!isDays && !balance?.total && (
            <label className="flex items-center justify-between font-semibold gap-3">
              기록 단위
              <select className="rounded-lg border border-slate-200 px-3 bg-white" value={usageUnit}
                onChange={e => { setUsageUnit(e.target.value as UsageUnit); setErrors({}); }}>
                <option value="회">횟수 (회)</option>
                <option value="시간">시간</option>
                <option value="개">수량 (개)</option>
              </select>
            </label>
          )}

          {/* 5. Target Unit Cost & Goal Presets */}
          <div>
            <h3 className="text-sm font-bold mb-2">사용 목표</h3>
            <div className="flex gap-2 mb-3">
              {(['count', 'cost'] as const).map(mode => <button type="button" key={mode}
                aria-pressed={goalMode === mode}
                onClick={() => {
                  if (mode === 'cost' && goalMode === 'count' && activeTargetCost > 0) setTargetUnitCost(String(activeTargetCost));
                  if (mode === 'count' && goalMode === 'cost' && activeTargetCost > 0) setGoalCount(String(calculateRequiredUsage(priceNum, activeTargetCost, effectiveUnit)));
                  setGoalMode(mode); setErrors(prev => ({ ...prev, goalCount: '', targetUnitCost: '' }));
                }} className={`flex-1 px-2 py-2 text-sm font-bold rounded-xl border ${goalMode === mode ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : 'border-slate-200 text-slate-500'}`}>
                {mode === 'count' ? `${isDays ? '기간' : '사용량'}으로 정하기` : '단가로 정하기'}
              </button>)}
            </div>
            {goalMode === 'count' ? <div>
              <label htmlFor="goal-count" className="block text-xs font-bold text-slate-800 mb-1">내 사용 목표 ({effectiveUnit})</label>
              <input id="goal-count" type="text" inputMode={effectiveUnit === '시간' ? 'decimal' : 'numeric'}
                value={goalCount} placeholder={isDays ? '예: 365' : effectiveUnit === '시간' ? '예: 20' : '예: 60'}
                onChange={event => {
                  if (!/^\d*\.?\d*$/.test(event.target.value)) return;
                  setGoalCount(event.target.value); setErrors(prev => ({ ...prev, goalCount: '' }));
                }} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-600" />
              {errors.goalCount && <p className="text-xs text-rose-500 mt-1">{errors.goalCount}</p>}
              {isDays && <p className="text-xs text-slate-500 mt-1">구매일부터 지난 날짜로 계산해요. 실제 사용 여부를 확인하는 방식은 아니에요.</p>}
            </div> : <>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="target-unit-cost" className="text-xs font-bold text-slate-800">
                목표 사용단가 ({isDays ? '원/일' : `원/${usageUnit}`})
              </label>
              <span className="text-xs text-slate-500">
                내가 만족할 사용 비용
              </span>
            </div>

            <div className="relative">
              <input
                id="target-unit-cost"
                type="text"
                inputMode="decimal"
                placeholder="자유롭게 입력 (예: 500, 1000, 2500...)"
                value={targetUnitCost}
                onChange={(e) => {
                  if (!/^\d*\.?\d*$/.test(e.target.value)) return;
                  setTargetUnitCost(e.target.value);
                  if (errors.targetUnitCost)
                    setErrors((prev) => ({ ...prev, targetUnitCost: '' }));
                }}
                className="w-full pl-3.5 pr-28 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
              <span className="absolute right-3.5 top-2.5 text-xs text-slate-400 font-medium pointer-events-none">
                {targetUnitCost && !isNaN(Number(targetUnitCost))
                  ? formatKRW(Number(targetUnitCost))
                  : ''}
              </span>
            </div>
            {errors.targetUnitCost && (
              <p className="text-xs text-rose-500 mt-1">{errors.targetUnitCost}</p>
            )}

            </>}
            <div className="mt-3">
              {targetRecommendations.length > 0 ? <div className="grid grid-cols-3 gap-2">
                {targetRecommendations.map((option) => (
                  <button
                    type="button"
                    key={option.count}
                    onClick={() => { setGoalCount(String(option.count)); setTargetUnitCost(String(option.unitCost)); setErrors(prev => ({ ...prev, targetUnitCost: '', goalCount: '' })); }}
                    className={`p-2.5 text-left text-xs rounded-lg border transition-colors ${(goalMode === 'count' ? countNum === option.count : Number(targetUnitCost) === option.unitCost) ? 'bg-emerald-50 border-emerald-500 text-emerald-900' : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-400'}`}
                  >
                    <span className="block">{option.label}</span>
                    <strong className="block mt-1">약 {formatKRW(goalMode === 'count' ? priceNum / option.count : option.unitCost)}/{effectiveUnit}</strong>
                  </button>
                ))}
              </div> : <p className="text-xs text-slate-400">구매금액을 입력하면 추천 금액이 표시돼요.</p>}
              {category === 'subscription' && <p className="mt-2 text-xs text-slate-500">한 결제 기간에 사용할 만큼 정해 보세요.</p>}
            </div>
          </div>

          {/* 7. Advanced options toggle */}
          <div className="pt-1 border-t border-slate-100">
            <button
              type="button"
              aria-expanded={showAdvanced} onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors py-1"
            >
              <span>카테고리 · 구매일{!isDays && ' · 누적 사용량'}</span>
              {showAdvanced ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-2 space-y-4 text-xs animate-in fade-in duration-150">
                {/* Category & Unit */}
                <div className="grid grid-cols-[2fr_3fr] gap-2.5">
                  <div>
                    <label htmlFor="entry-category" className="block text-slate-700 font-bold mb-1">카테고리</label>
                    <select
                      id="entry-category" value={category}
                      onChange={(e) => setCategory(e.target.value as ItemCategory)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="item">물건</option>
                      <option value="subscription">구독</option>
                      <option value="membership">회원권</option>
                      <option value="other">기타</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="entry-date" className="block text-slate-700 font-bold mb-1">구매일</label>
                    <input
                      type="date"
                      max={todayStr}
                      id="entry-date" value={purchaseDate}
                      onChange={(e) => { setPurchaseDate(e.target.value); setErrors(prev => ({ ...prev, purchaseDate: '' })); }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>

                {/* Initial Usage count */}
                {usageMethod === 'usage' && (
                  <div>
                    <label htmlFor="entry-usage" className="block text-slate-700 font-bold mb-1">
                      누적 사용량 ({effectiveUnit})
                    </label>
                    <input id="entry-usage" type="number" min={balance?.recorded ?? 0}
                      step={effectiveUnit === '시간' ? 0.5 : 1}
                      value={initialUsage}
                      onChange={e => {
                        setInitialUsage(e.target.value);
                        setErrors(prev => ({ ...prev, initialUsage: '' }));
                      }}
                      placeholder="0" aria-describedby="usage-help"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    />
                    <p id="usage-help" className="text-xs text-slate-500 mt-2 leading-relaxed">
                      {balance ? <>날짜별 기록 {balance.recorded}{effectiveUnit} 포함 · 나머지 {Math.max(0, Number(initialUsage) - balance.recorded)}{effectiveUnit}만 구매일에 반영해요.</> :
                        '등록 전에 이미 사용한 양은 구매일에 기록돼요.'}
                    </p>
                  </div>
                )}

                {/* Subscription cycle */}
                {category === 'subscription' && (
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">결제 주기</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setBillingCycle('monthly')}
                        className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${
                          billingCycle === 'monthly'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        매월 결제
                      </button>
                      <button
                        type="button"
                        onClick={() => setBillingCycle('yearly')}
                        className={`flex-1 py-1.5 rounded-lg border text-xs font-semibold ${
                          billingCycle === 'yearly'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        매년 결제
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </form>
        <div className="sheet-actions">
          {Object.values(errors).some(Boolean) && <p role="alert" className="text-sm text-rose-700 mb-2">{Object.values(errors).find(Boolean)}</p>}
          {activeTargetCost > 0 && priceNum > 0 && <div className="flex flex-wrap justify-between items-center gap-1 text-sm mb-3" aria-live="polite">
            <span>목표 {requiredCount}{effectiveUnit}</span>
            <strong className="text-emerald-700">약 {formatKRW(targetCostNum)} / {effectiveUnit}</strong>
          </div>}
          <button type="submit" form="entry-form" className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl">
            {editingItem ? '수정 내용 저장' : '소비 등록하기'}
          </button>
        </div>
        </>}
    </Sheet>
  );
};
