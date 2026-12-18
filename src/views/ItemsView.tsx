import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { formatKRW, isDormantItem } from '../utils/calculator';
import { WorthItem, ItemStats, ItemCategory, ItemStatus } from '../types';
import { ItemCard } from '../components/ItemCard';

interface ItemsViewProps {
  onStart: () => void;
  itemStats: ItemStats[];
  onSelectItem: (item: WorthItem) => void;
  onQuickAddOne: (item: WorthItem, e: React.MouseEvent) => void;
  onOpenLogModal: (item: WorthItem) => void;
  onOpenReceipt?: (stats: ItemStats) => void;
}

type Filter = ItemStatus | 'all' | 'favorite' | 'dormant';
type SortOption = 'recent' | 'price_desc' | 'progress_desc' | 'last_used';

export const ItemsView: React.FC<ItemsViewProps> = ({
  onStart,
  itemStats,
  onSelectItem,
  onQuickAddOne,
  onOpenLogModal,
  onOpenReceipt,
}) => {
  const searchToggle = React.useRef<HTMLButtonElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<Filter>('all');
  const [sortOption, setSortOption] = useState<SortOption>('recent');

  // Filter and sort items
  const filteredAndSortedStats = useMemo(() => {
    return itemStats
      .filter((st) => {
        // Name search
        if (
          searchTerm.trim() &&
          !st.item.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
        ) {
          return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && st.item.category !== selectedCategory) {
          return false;
        }

        // Status filter
        if (selectedStatus === 'favorite') return !!st.item.favorite;
        if (selectedStatus === 'dormant') return isDormantItem(st);
        if (selectedStatus !== 'all' && st.item.status !== selectedStatus) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'price_desc') {
          return b.item.purchasePrice - a.item.purchasePrice;
        }
        if (sortOption === 'progress_desc') {
          return b.progress - a.progress;
        }
        if (sortOption === 'last_used') {
          return (b.lastUsedAt ?? '').localeCompare(a.lastUsedAt ?? '');
        }
        // default: recent created
        return b.item.createdAt.localeCompare(a.item.createdAt);
      });
  }, [itemStats, searchTerm, selectedCategory, selectedStatus, sortOption]);

  const categoryFilters: { id: ItemCategory | 'all'; label: string }[] = [
    { id: 'all', label: '전체' },
    { id: 'item', label: '물건' },
    { id: 'subscription', label: '구독' },
    { id: 'membership', label: '회원권' },
    { id: 'other', label: '기타' },
  ];

  const statusFilters: { id: Filter; label: string }[] = [
    { id: 'all', label: '전체 상태' },
    { id: 'favorite', label: '즐겨찾기' },
    { id: 'dormant', label: '기록 뜸함' },
    { id: 'active', label: '사용 중' },
    { id: 'completed', label: '사용 종료' },
    { id: 'archived', label: '보관' },
  ];

  function reset() {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedCategory('all');
  }

  return (
    <section className="collection">
      <div className="collection-heading">
        <h1 className="page-title">내 소비 <small aria-live="polite">{filteredAndSortedStats.length}개</small></h1>
        {!!itemStats.length && <button ref={searchToggle} aria-label="소비 검색" aria-expanded={searchOpen}
          onClick={() => { setSearchOpen(!searchOpen); setSearchTerm(''); }}>
          {searchOpen ? <X size={21}/> : <Search size={21}/>}
        </button>}
      </div>
      {!itemStats.length ? <div className="collection-empty">
        <p>아직 등록한 소비가 없어요.</p>
        <button className="primary-entry" onClick={onStart}>첫 소비 등록하기</button>
      </div> : <>
        {searchOpen && <input autoFocus type="search" aria-label="소비 이름" placeholder="소비 이름 검색"
          value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
              setSearchTerm('');
              setSearchOpen(false);
              searchToggle.current?.focus();
            }
          }}/>}
        <div className="filter-line" role="group" aria-label="소비 종류">
          {categoryFilters.map(cat => <button key={cat.id} aria-pressed={selectedCategory === cat.id}
            onClick={() => setSelectedCategory(cat.id)}>{cat.label}</button>)}
        </div>
        <div className="collection-options">
          <select aria-label="목록 필터" value={selectedStatus} onChange={e => setSelectedStatus(e.target.value as Filter)}>
            {statusFilters.map(st => <option key={st.id} value={st.id}>{st.label}</option>)}
          </select>
          <select aria-label="정렬 기준" value={sortOption} onChange={e => setSortOption(e.target.value as SortOption)}>
            <option value="recent">최근 등록순</option>
            <option value="last_used">최근 기록순</option>
            <option value="price_desc">구매가 높은 순</option>
            <option value="progress_desc">달성률 높은 순</option>
          </select>
        </div>
        {selectedStatus === 'dormant' && <p className="text-sm text-slate-500">첫 기록 전이거나 7일 이상 기록이 없는 항목이에요.</p>}
        {!filteredAndSortedStats.length ? <div className="collection-empty">
          <p>조건에 맞는 소비가 없어요.</p>
          <button onClick={reset}>검색과 필터 초기화</button>
        </div> : (
        <div className="inventory">
          {filteredAndSortedStats.map((stats) => (
            <ItemCard
              key={stats.item.id}
              stats={stats}
              sortDetail={sortOption === 'price_desc' ? `구매가 ${formatKRW(stats.item.purchasePrice)}`
                : sortOption === 'last_used' ? (stats.lastUsedAt ? `최근 기록 ${stats.lastUsedAt.slice(0, 10)}` : '직접 기록 없음')
                : sortOption === 'progress_desc' ? `달성률 ${stats.progress}%` : undefined}
              onClick={() => onSelectItem(stats.item)}
              onQuickAddOne={(e) => onQuickAddOne(stats.item, e)}
              onOpenLogModal={(e) => {
                e.stopPropagation();
                onOpenLogModal(stats.item);
              }}
              onOpenReceipt={
                onOpenReceipt
                  ? (e) => {
                      e.stopPropagation();
                      onOpenReceipt(stats);
                    }
                  : undefined
              }
            />
          ))}
        </div>
        )}
      </>}
    </section>
  );
};
