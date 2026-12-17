import { Bell, FileBarChart2, Monitor, Search, Settings } from 'lucide-react';
import { SidebarModule } from '../data/analyticsData';

interface SidebarProps {
  activeModule: SidebarModule;
  onSelectModule: (mod: SidebarModule) => void;
}

const NAV_ITEMS: { id: SidebarModule; label: string; icon: typeof Search }[] = [
  { id: 'search', label: '全局检索', icon: Search },
  { id: 'app-analysis', label: '应用分析', icon: Monitor },
  { id: 'reports', label: '报表中心', icon: FileBarChart2 },
  { id: 'alerts', label: '告警中心', icon: Bell },
  { id: 'settings', label: '系统配置', icon: Settings },
];

export default function Sidebar({ activeModule, onSelectModule }: SidebarProps) {
  return (
    <aside
      aria-label="主导航栏"
      className="w-[46px] shrink-0 bg-[#1F2126] flex flex-col items-center py-2.5 select-none z-20"
    >
      {/* Top geometric network emblem */}
      <button
        type="button"
        onClick={() => onSelectModule('app-analysis')}
        title="返回应用分析"
        className="w-9 h-9 mb-3 flex items-center justify-center rounded text-white/95 hover:text-white transition-colors cursor-pointer"
      >
        <svg viewBox="0 0 32 32" className="w-[24px] h-[24px]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" strokeLinejoin="round" />
          <path d="M16 3v13m0 0l11-6.5M16 16L5 9.5M16 16v13M5 22.5L16 16m11 6.5L16 16" strokeOpacity="0.85" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      </button>

      {/* Navigation icons */}
      <nav className="w-full flex flex-col items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectModule(item.id)}
              title={item.label}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative w-full h-[42px] flex items-center justify-center transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#2F333D] text-white'
                  : 'text-[#8C93A0] hover:text-white hover:bg-[#282B33]'
              }`}
            >
              <Icon className="w-[18px] h-[18px] stroke-[1.75]" />
              {/* Hover tooltip */}
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-[52px] bg-[#1F2126] text-white text-[12px] px-2.5 py-1 rounded shadow-md whitespace-nowrap z-50 border border-white/10">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
