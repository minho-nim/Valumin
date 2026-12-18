import { Home, Layers, PieChart } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const tabs = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'items', label: '내 소비', icon: Layers },
  { id: 'analytics', label: '분석', icon: PieChart },
];

export function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  return (
    <nav aria-label="하단 메뉴" className="mobile-nav md:hidden fixed left-1/2 -translate-x-1/2 z-40 grid grid-cols-3 gap-1 rounded-full p-1">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" aria-current={activeTab === id ? 'page' : undefined}
          onClick={() => setActiveTab(id)}
          className="flex flex-col items-center justify-center gap-0.5 rounded-full text-[11px] transition-colors">
          <Icon aria-hidden="true" size={20}/>
          {label}
        </button>
      ))}
    </nav>
  );
}
