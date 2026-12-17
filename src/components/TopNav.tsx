import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Clock, RotateCw } from 'lucide-react';
import {
  CATEGORY_PROTOCOL_MAP,
  DATABASE_OPTIONS,
  FilterScheme,
  ProtocolTab,
  SUB_TABS_BY_PROTOCOL,
  TIME_RANGE_PRESETS,
} from '../data/analyticsData';

interface TopNavProps {
  activeProtocol: ProtocolTab;
  selectedSubProtocol: string;
  onSelectProtocol: (tab: ProtocolTab, subProtocol?: string) => void;
  activeSubTab: string;
  onSelectSubTab: (sub: string) => void;
  timePresetIndex: number;
  onSelectTimePreset: (idx: number) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  filterScheme: FilterScheme;
  onChangeFilterScheme: (scheme: FilterScheme) => void;
}

const PROTOCOL_TABS: { id: ProtocolTab; options?: string[] }[] = [
  { id: 'HTTP' },
  { id: 'DNS' },
  { id: 'SSL' },
  { id: '数据库', options: DATABASE_OPTIONS },
  { id: '工控类', options: CATEGORY_PROTOCOL_MAP['工控类'] },
  { id: 'IT 类', options: CATEGORY_PROTOCOL_MAP['IT 类'] },
  { id: '音视频类', options: CATEGORY_PROTOCOL_MAP['音视频类'] },
];

export default function TopNav({
  activeProtocol,
  selectedSubProtocol,
  onSelectProtocol,
  activeSubTab,
  onSelectSubTab,
  timePresetIndex,
  onSelectTimePreset,
  onRefresh,
  isRefreshing,
  filterScheme,
  onChangeFilterScheme,
}: TopNavProps) {
  const [openMenu, setOpenMenu] = useState<ProtocolTab | 'time' | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const baseSubTabs = SUB_TABS_BY_PROTOCOL[activeProtocol];
  const subTabs = useMemoSubTabs(activeProtocol, selectedSubProtocol, baseSubTabs);
  const currentTimeLabel = TIME_RANGE_PRESETS[timePresetIndex]?.label ?? TIME_RANGE_PRESETS[0].label;

  return (
    <div ref={headerRef} className="bg-white shrink-0 select-none">
      {/* Top Primary Header */}
      <header className="h-[46px] px-4 border-b border-[#EAEDF3] flex items-center justify-between gap-4">
        <div className="flex items-center h-full gap-7 min-w-0">
          {/* App Brand Title */}
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <span className="w-[22px] h-[22px] rounded-[4px] bg-gradient-to-br from-[#6194F8] to-[#3E6CE5] flex items-center justify-center shadow-xs">
              <svg viewBox="0 0 18 18" className="w-[14px] h-[14px] text-white" fill="none">
                <circle cx="8.5" cy="8.5" r="5" stroke="currentColor" strokeWidth="1.7" />
                <path d="M12.2 12.2L15 15" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="8.5" cy="8.5" r="1.6" fill="currentColor" />
              </svg>
            </span>
            <span className="text-[15px] font-semibold text-[#1D2129] tracking-tight">应用分析</span>
          </div>

          {/* Protocol Tabs */}
          <nav aria-label="协议分类" className="flex items-center h-full gap-6">
            {PROTOCOL_TABS.map((tab) => {
              const isActive = activeProtocol === tab.id;
              const hasOptions = Boolean(tab.options && tab.options.length > 0);

              return (
                <div key={tab.id} className="relative h-full flex items-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (hasOptions) {
                        const nextDefault = tab.options![0];
                        if (!isActive) {
                          onSelectProtocol(tab.id, nextDefault);
                        }
                        setOpenMenu((prev) => (prev === tab.id ? null : tab.id));
                      } else {
                        onSelectProtocol(tab.id);
                        setOpenMenu(null);
                      }
                    }}
                    className={`relative h-full flex items-center gap-1 text-[14px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#2B85FF] font-medium'
                        : 'text-[#1D2129] hover:text-[#2B85FF] font-normal'
                    }`}
                  >
                    <span>{tab.id}</span>
                    {hasOptions && (
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          openMenu === tab.id ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2B85FF] rounded-t" />
                    )}
                  </button>

                  {hasOptions && openMenu === tab.id && tab.options && (
                    <div className="absolute top-[44px] left-0 min-w-[140px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1 z-40">
                      {tab.options.map((opt) => {
                        const checked = isActive && selectedSubProtocol === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              onSelectProtocol(tab.id, opt);
                              setOpenMenu(null);
                            }}
                            className={`w-full text-left px-3 py-1.5 text-[12px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[#F0F6FF] text-[#2B85FF] font-medium'
                                : 'text-[#4E5969] hover:bg-[#F7F8FA] hover:text-[#1D2129]'
                            }`}
                          >
                            <span>{opt}</span>
                            {checked && <Check className="w-3.5 h-3.5 text-[#2B85FF]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right Time Range Picker & Refresh */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((prev) => (prev === 'time' ? null : 'time'))}
              className="flex items-center h-[30px] border border-[#DCE1EA] rounded-[4px] bg-white hover:border-[#2B85FF] transition-colors cursor-pointer overflow-hidden"
            >
              <span className="w-[30px] h-full bg-[#F7F8FA] border-r border-[#DCE1EA] flex items-center justify-center text-[#86909C]">
                <Clock className="w-[14px] h-[14px]" />
              </span>
              <span className="px-3 text-[12px] text-[#4E5969] font-mono-num whitespace-nowrap">
                {currentTimeLabel}
              </span>
            </button>

            {openMenu === 'time' && (
              <div className="absolute right-0 top-[34px] w-[340px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1.5 z-40">
                <div className="px-3 py-1 text-[11px] text-[#86909C] border-b border-[#F2F3F5]">
                  选择分析时间窗口
                </div>
                {TIME_RANGE_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onSelectTimePreset(idx);
                      setOpenMenu(null);
                    }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between text-[12px] transition-colors cursor-pointer ${
                      timePresetIndex === idx
                        ? 'bg-[#F0F6FF] text-[#2B85FF] font-medium'
                        : 'text-[#4E5969] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <span className="font-mono-num">{preset.label}</span>
                    <span className="text-[11px] text-[#86909C]">{preset.short}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            title="刷新指标数据"
            aria-label="刷新指标数据"
            className="w-[30px] h-[30px] border border-[#DCE1EA] rounded-[4px] bg-white hover:border-[#2B85FF] hover:text-[#2B85FF] flex items-center justify-center text-[#4E5969] transition-colors cursor-pointer"
          >
            <RotateCw className={`w-[14px] h-[14px] ${isRefreshing ? 'animate-spin text-[#2B85FF]' : ''}`} />
          </button>
        </div>
      </header>

      {/* Secondary Sub-tab Bar */}
      <div className="h-[42px] px-4 border-b border-[#EAEDF3] flex items-center justify-between gap-3 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 overflow-x-auto min-w-0">
          {subTabs.map((sub) => {
            const isActive = activeSubTab === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => onSelectSubTab(sub)}
                className={`px-3 py-1 rounded-[4px] text-[12px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#5A9CF8] text-white font-medium shadow-2xs'
                    : 'text-[#4080FF] hover:bg-[#F0F6FF] font-normal'
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>

        {/* Scheme Switcher: 方案一 (应用 -> 链路) / 方案二 (链路 -> 应用) */}
        <div
          role="group"
          aria-label="筛选方案切换"
          className="flex items-center bg-[#F2F3F5] p-[2px] rounded-[4px] border border-[#E5E6EB] shrink-0"
        >
          <button
            type="button"
            onClick={() => onChangeFilterScheme('scheme1')}
            title="方案一：先选应用，自动关联所在接口与链路"
            className={`px-2.5 py-[3px] text-[12px] rounded-[3px] whitespace-nowrap transition-colors cursor-pointer ${
              filterScheme === 'scheme1'
                ? 'bg-white text-[#2B85FF] font-medium shadow-2xs'
                : 'text-[#4E5969] hover:text-[#1D2129]'
            }`}
          >
            方案一
          </button>
          <button
            type="button"
            onClick={() => onChangeFilterScheme('scheme2')}
            title="方案二：先选链路过滤，再查看对应包含的应用"
            className={`px-2.5 py-[3px] text-[12px] rounded-[3px] whitespace-nowrap transition-colors cursor-pointer ${
              filterScheme === 'scheme2'
                ? 'bg-white text-[#2B85FF] font-medium shadow-2xs'
                : 'text-[#4E5969] hover:text-[#1D2129]'
            }`}
          >
            方案二
          </button>
        </div>
      </div>
    </div>
  );
}

function useMemoSubTabs(protocol: ProtocolTab, subProtocol: string, baseTabs: string[]) {
  if (
    subProtocol &&
    (protocol === '数据库' || protocol === '工控类' || protocol === 'IT 类' || protocol === '音视频类')
  ) {
    return [`${subProtocol}分析`, ...baseTabs.slice(1)];
  }
  return baseTabs;
}
