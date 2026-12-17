import React from 'react';
import { Plus, Settings } from 'lucide-react';

interface HeaderProps {
  onOpenAddItem: () => void;
  onOpenSettings: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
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
        <div className="flex items-center gap-2">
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
