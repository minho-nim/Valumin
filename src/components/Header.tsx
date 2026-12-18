import React from 'react';
import { Award, Plus, Settings } from 'lucide-react';

interface HeaderProps {
  unlockedCount: number;
  onOpenAddItem: () => void;
  onOpenSettings: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  unlockedCount,
  onOpenAddItem,
  onOpenSettings,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="masthead sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        <button className="wordmark" onClick={() => setActiveTab('home')} aria-label="Valumin 홈">Valumin</button>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1">
          {[
            { id: 'home', label: '홈' },
            { id: 'items', label: '내 소비' },
            { id: 'analytics', label: '분석' },
            { id: 'achievements', label: '업적' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id} aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-11 px-5 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center md:gap-2">
          <button type="button" title="새 소비 등록" aria-label="새 소비 등록"
            className="md:hidden grid place-items-center size-11 text-emerald-700"
            onClick={onOpenAddItem}>
            <Plus size={24} aria-hidden="true"/>
          </button>
          <button type="button" title="업적" aria-label="업적"
            aria-current={activeTab === 'achievements' ? 'page' : undefined}
            aria-description={`달성 ${unlockedCount}개`}
            className="md:hidden relative grid place-items-center size-11 text-slate-600 rounded-full aria-[current=page]:bg-emerald-50 aria-[current=page]:text-emerald-700"
            onClick={() => setActiveTab('achievements')}>
            <Award size={21} aria-hidden="true"/>
            <span className="sr-only">업적</span>
            {unlockedCount > 0 && <span aria-hidden="true" className="absolute right-0 top-0 min-w-4 rounded-full bg-emerald-700 text-white text-[10px] leading-4">{unlockedCount}</span>}
          </button>
          <button
            onClick={onOpenSettings}
            className="p-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-transparent hover:border-slate-200"
            title="데이터 백업 및 설정"
            aria-label="데이터 백업 및 설정"
          >
            <Settings className="w-5 h-5" />
          </button>

          <button
            onClick={onOpenAddItem}
            className="hidden md:flex items-center gap-1.5 px-3 min-h-11 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium text-sm rounded-lg transition-colors shadow-sm shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>소비 등록</span>
          </button>
        </div>
      </div>
    </header>
  );
};
