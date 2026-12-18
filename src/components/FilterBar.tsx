import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eraser,
  Minus,
  RotateCw,
  Search,
  Settings,
  X,
  XCircle,
} from 'lucide-react';
import {
  AVAILABLE_APPS,
  FIELD_FILTER_CATALOG,
  FieldFilterCondition,
  FieldFilterDefinition,
  FilterScheme,
  FourTupleFilter,
  getAllLinkOptionsByCategory,
  getAppsForSelectedLinks,
  getAssociatedLinksForApps,
  getFilteredLinkOptionsForApps,
  getLinkCategory,
  LinkCategory,
  LinkOptionItem,
} from '../data/analyticsData';

interface FilterBarProps {
  protocol: string;
  filterScheme?: FilterScheme;
  selectedApps: string[];
  onChangeApps: (apps: string[]) => void;
  selectedLinks: string[];
  onChangeLinks: (links: string[]) => void;
  onQuery: () => void;
  onReset: () => void;
  showFieldFilter?: boolean;
  fieldFilters?: FieldFilterCondition[];
  onChangeFieldFilters?: (filters: FieldFilterCondition[]) => void;
  fourTupleFilter?: FourTupleFilter | null;
  onChangeFourTupleFilter?: (tuple: FourTupleFilter | null) => void;
}

interface ResponsiveTagListProps {
  items: string[];
  placeholder: ReactNode;
  variant: 'app' | 'link';
  onRemove: (item: string) => void;
}

function ResponsiveTagList({
  items,
  placeholder,
  variant,
  onRemove,
}: ResponsiveTagListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [containerWidth, setContainerWidth] = useState(0);
  const [visibleCount, setVisibleCount] = useState(items.length);
  const [tooltipPos, setTooltipPos] = useState<{
    top: number;
    left: number;
    arrowLeft: number;
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => setContainerWidth(el.clientWidth);
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (items.length === 0) {
      setVisibleCount(0);
      setTooltipPos(null);
      return;
    }
    if (containerWidth <= 0 || !measureRef.current) {
      setVisibleCount(items.length);
      return;
    }

    const children = Array.from(measureRef.current.children) as HTMLElement[];
    const widths = children.map((node) => node.getBoundingClientRect().width);
    if (widths.length !== items.length) {
      setVisibleCount(items.length);
      return;
    }

    const gap = 6;
    const totalAll = widths.reduce((sum, w, idx) => sum + w + (idx > 0 ? gap : 0), 0);

    if (totalAll <= containerWidth) {
      setVisibleCount(items.length);
      setTooltipPos(null);
      return;
    }

    const badgeReserve = 42;
    let used = 0;
    let fitCount = 0;
    for (let i = 0; i < widths.length; i++) {
      const needed = widths[i] + (i > 0 ? gap : 0);
      if (i === 0) {
        fitCount = 1;
        used = widths[0];
      } else if (used + needed + gap + badgeReserve <= containerWidth) {
        used += needed;
        fitCount++;
      } else {
        break;
      }
    }
    setVisibleCount(fitCount);
  }, [items, containerWidth]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const visibleItems = items.slice(0, visibleCount);
  const hiddenItems = items.slice(visibleCount);

  const showTooltip = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (!badgeRef.current || hiddenItems.length === 0) return;
    const rect = badgeRef.current.getBoundingClientRect();
    const estWidth = Math.min(440, window.innerWidth - 24);
    const maxLeft = Math.max(12, window.innerWidth - estWidth - 12);
    const idealLeft = rect.left + rect.width / 2 - estWidth / 2;
    const left = Math.min(maxLeft, Math.max(12, idealLeft));
    const arrowLeft = Math.max(14, Math.min(estWidth - 14, rect.left + rect.width / 2 - left));
    setTooltipPos({
      top: rect.bottom + 7,
      left,
      arrowLeft,
    });
  };

  const scheduleHideTooltip = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setTooltipPos(null);
    }, 100);
  };

  const chipClass =
    variant === 'link'
      ? 'inline-flex items-center gap-1.5 bg-[#F0F7FF] border border-[#91CAFF] text-[#4E5969] text-[12px] px-2 py-[1px] rounded-[3px] whitespace-nowrap'
      : 'inline-flex items-center gap-1 bg-[#F2F3F5] border border-[#E5E6EB] text-[#1D2129] text-[12px] px-1.5 py-[1px] rounded-[3px] whitespace-nowrap';

  return (
    <div ref={containerRef} className="relative flex-1 flex items-center gap-1.5 min-w-0">
      {/* Offscreen exact-size tag measurement strip */}
      <div
        ref={measureRef}
        aria-hidden="true"
        className="invisible pointer-events-none fixed -left-[9999px] top-0 flex items-center gap-1.5 whitespace-nowrap"
      >
        {items.map((item) => (
          <span key={`m-${item}`} className={chipClass}>
            <span>{item}</span>
            <span className="w-3.5 h-3.5 inline-block" />
          </span>
        ))}
      </div>

      {items.length === 0 ? (
        placeholder
      ) : (
        <>
          {visibleItems.map((item, idx) => (
            <span
              key={item}
              className={`${chipClass} ${
                hiddenItems.length > 0 && idx === 0 && visibleItems.length === 1
                  ? 'min-w-0 max-w-[calc(100%-44px)]'
                  : 'shrink-0'
              }`}
            >
              <span className="truncate">{item}</span>
              <button
                type="button"
                aria-label={`移除 ${item}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(item);
                }}
                className={
                  variant === 'link'
                    ? 'text-[#86909C] hover:text-[#2B85FF] flex items-center justify-center transition-colors cursor-pointer shrink-0'
                    : 'w-3.5 h-3.5 rounded-full bg-[#C9CDD4] hover:bg-[#86909C] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0'
                }
              >
                <X className={variant === 'link' ? 'w-3 h-3 stroke-[2]' : 'w-2.5 h-2.5 stroke-[2.5]'} />
              </button>
            </span>
          ))}

          {hiddenItems.length > 0 && (
            <span
              ref={badgeRef}
              onMouseEnter={showTooltip}
              onMouseLeave={scheduleHideTooltip}
              onClick={(e) => e.stopPropagation()}
              className={`inline-flex items-center text-[12px] font-medium px-1.5 py-[1px] rounded-[3px] whitespace-nowrap shrink-0 cursor-default transition-colors ${
                variant === 'link'
                  ? 'bg-[#F0F7FF] border border-[#91CAFF] text-[#2B85FF] hover:bg-[#E1F0FF]'
                  : 'bg-[#F2F3F5] border border-[#E5E6EB] text-[#4E5969] hover:bg-[#E5E6EB]'
              }`}
            >
              +{hiddenItems.length}
            </span>
          )}
        </>
      )}

      {/* Hover Tooltip listing hidden overflow items */}
      {hiddenItems.length > 0 && tooltipPos && (
        <div
          role="tooltip"
          onMouseEnter={showTooltip}
          onMouseLeave={scheduleHideTooltip}
          onClick={(e) => e.stopPropagation()}
          style={{
            top: tooltipPos.top,
            left: tooltipPos.left,
            minWidth: 220,
            maxWidth: 'min(440px, calc(100vw - 24px))',
          }}
          className="fixed z-50 bg-[#1D2129] text-white rounded-[4px] shadow-xl px-3 py-2 text-[12px] leading-[1.6]"
        >
          <div
            style={{ left: tooltipPos.arrowLeft - 5 }}
            className="absolute -top-[5px] w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[5px] border-b-[#1D2129]"
          />
          <div className="max-h-[220px] overflow-y-auto space-y-1">
            {hiddenItems.map((hidden) => (
              <div key={hidden} className="flex items-center justify-between gap-3">
                <span className="break-all">{hidden}</span>
                <button
                  type="button"
                  aria-label={`移除 ${hidden}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(hidden);
                  }}
                  className="text-[#A9AEB8] hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Image 2: Blue diagonal plug/interface icon
function InterfaceIcon() {
  return (
    <svg viewBox="0 0 18 18" className="w-[15px] h-[15px] shrink-0" fill="none">
      <path
        d="M11.6 3.2L14.8 6.4L13.4 7.8L10.2 4.6L11.6 3.2Z"
        fill="#69B1FF"
      />
      <path
        d="M6.4 6.1L11.9 11.6L10.1 13.4C9.1 14.4 7.5 14.4 6.5 13.4L4.6 11.5C3.6 10.5 3.6 8.9 4.6 7.9L6.4 6.1Z"
        fill="#2B85FF"
      />
      <path d="M12.2 4.2L13.8 2.6M13.8 5.8L15.4 4.2" stroke="#2B85FF" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3.2 14.8L5.4 12.6" stroke="#2B85FF" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

// Image 3: Blue "V" + VLAN badge icon
function VlanLinkIcon() {
  return (
    <svg viewBox="0 0 18 18" className="w-[15px] h-[15px] shrink-0" fill="none">
      <path
        d="M2.2 3.5L6.1 13.5L10.0 3.5"
        stroke="#1677FF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="9.8" y="9.2" width="6.2" height="5.2" rx="1.2" fill="#4096FF" />
      <rect x="11.0" y="10.4" width="3.8" height="1.2" rx="0.5" fill="#FFFFFF" />
      <rect x="11.0" y="12.3" width="2.2" height="1.0" rx="0.4" fill="#BAE0FF" />
    </svg>
  );
}

// Image 4: Blue topology hierarchy tree icon
function SiteLinkIcon() {
  return (
    <svg viewBox="0 0 18 18" className="w-[15px] h-[15px] shrink-0" fill="none">
      <rect x="7" y="2.2" width="4" height="3.6" rx="0.8" fill="#1677FF" />
      <rect x="2.5" y="11.8" width="4" height="3.6" rx="0.8" fill="#2B85FF" />
      <rect x="11.5" y="11.8" width="4" height="3.6" rx="0.8" fill="#2B85FF" />
      <path
        d="M9 5.8V8.8M4.5 11.8V8.8H13.5V11.8"
        stroke="#4096FF"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CategoryItemIcon({ category }: { category: LinkCategory }) {
  if (category === 'interface') return <InterfaceIcon />;
  if (category === 'vlan') return <VlanLinkIcon />;
  return <SiteLinkIcon />;
}

function TriCheckbox({
  checked,
  indeterminate = false,
  onToggle,
  ariaLabel,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`w-[14px] h-[14px] rounded-[2px] border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
        checked || indeterminate
          ? 'bg-[#2B85FF] border-[#2B85FF] text-white'
          : 'bg-white border-[#C9CDD4] hover:border-[#2B85FF]'
      }`}
    >
      {checked ? (
        <Check className="w-[10px] h-[10px] stroke-[3]" />
      ) : indeterminate ? (
        <Minus className="w-[10px] h-[10px] stroke-[3]" />
      ) : null}
    </button>
  );
}

const EMPTY_FOUR_TUPLE: FourTupleFilter = {
  srcIp: '',
  srcPort: '',
  dstIp: '',
  dstPort: '',
  bidirectional: true,
};

export default function FilterBar({
  protocol,
  filterScheme = 'scheme1',
  selectedApps,
  onChangeApps,
  selectedLinks,
  onChangeLinks,
  onQuery,
  onReset,
  showFieldFilter = false,
  fieldFilters = [],
  onChangeFieldFilters,
  fourTupleFilter = null,
  onChangeFourTupleFilter,
}: FilterBarProps) {
  const [openDropdown, setOpenDropdown] = useState<
    'apps' | 'links' | 'field-list' | 'four-tuple' | 'field-editor' | null
  >(null);
  const [expanded, setExpanded] = useState('接口');
  const [editingField, setEditingField] = useState<FieldFilterDefinition | null>(null);
  const [draftOperator, setDraftOperator] = useState('=');
  const [draftValue, setDraftValue] = useState('');
  const [draftTuple, setDraftTuple] = useState<FourTupleFilter>(
    fourTupleFilter ?? EMPTY_FOUR_TUPLE
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);

      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const associatedInterfaces = useMemo(
    () => getAssociatedLinksForApps(selectedApps),
    [selectedApps]
  );

  const categorizedLinks = useMemo(
    () =>
      filterScheme === 'scheme2'
        ? getAllLinkOptionsByCategory()
        : getFilteredLinkOptionsForApps(selectedApps),
    [filterScheme, selectedApps]
  );

  const [appMode, setAppMode] = useState('应用');
  const [group, setGroup] = useState('');
  const [linkGroup, setLinkGroup] = useState('');
  // Keep the original sample IDs for session, metric and interface lookups.
  const labels: Record<string, string> = {
    HTTP1: 'IPV6_HTTP', HTTP3: 'IPV4_HTTP', 'Gateway-API': 'NPM_Pilot', 'Order-Core': '订单服务_HTTP',
  };
  const memberLabel = (id: string) => labels[id] ?? id;
  const groupApps: Record<string, Record<string, string[]>> = {
    'NPM Pilot': { HTTP: ['HTTP1','HTTP2','HTTP3','Gateway-API'], DNS: ['DNS_L7','DNS TCP'], FTP: ['FTP_CONTROL','FTP_DATA'] },
    '应用组4v6': { HTTP: ['HTTP1','HTTP3'], DNS: ['DNS','DNS TCP'] },
    'test1111': { FTP: ['FTP-594B'] },
    '阿龙的应用分析组测试10': { HTTP: ['Gateway-API','Order-Core'] },
    '阿龙的应用分析组测试9': { HTTP: ['HTTP3'] },
    '阿龙的应用分析组测试8': { DNS: ['DNS2','DNS_L7'] },
    '阿龙的应用分析组测试7': { FTP: ['FTP_CONTROL','FTP_DATA'] },
    '阿龙的应用分析组测试6': { DNS: ['DNS_tcp','DNS检测'] },
    '阿龙的应用分析组测试5': { Elasticsearch: ['ES'] },
  };
  const membersFor = (name: string) => groupApps[name]?.[protocol] ?? [];
  const grouped = appMode === '应用分析组';
  const displayApps = grouped ? [group] : selectedApps;
  const protocolApps = new Set(Object.keys(groupApps).flatMap(membersFor));
  const availableAppOptions = grouped ? Object.keys(groupApps) : AVAILABLE_APPS.filter(id => protocolApps.has(id));
  const optionLabel = (id: string) => grouped ? id : memberLabel(id);
  const members = membersFor(group);
  const lastProtocol = useRef(protocol);
  useEffect(() => {
    if (lastProtocol.current === protocol) return;
    lastProtocol.current = protocol;
    setOpenDropdown(null);
    setLinkGroup('');
    setExpanded('接口');
    onChangeApps(grouped ? members.slice(0, 1) : protocol === "HTTP" ? ["HTTP1"] : protocol === "DNS" ? ["DNS_L7"] : []);
  }, [protocol, grouped, members, onChangeApps]);
  const toggleApp = (name: string) => {
    setGroup(grouped ? name : '');
    setLinkGroup('');
    setExpanded('接口');
    onChangeApps(grouped ? membersFor(name).slice(0, 1) : [name]);
    setOpenDropdown(null);
  };
  const toggleMember = (name: string) => {
    const next = selectedApps.includes(name)
      ? selectedApps.filter(app => app !== name)
      : [...selectedApps, name];
    if (next.length) onChangeApps(next);
  };
  const resetSelectors = () => {
    setAppMode('应用'); setGroup(''); setExpanded('接口'); setLinkGroup('');
    setOpenDropdown(null); onReset();
  };
  const selectorStyle = 'w-[106px] shrink-0 bg-[#EFEFEF] border-r border-[#DCE1EA] rounded-l-[3px] text-center text-[12px] text-[#4E5969] cursor-pointer';
  const handleSelectFieldFromMenu = (def: FieldFilterDefinition) => {
    setEditingField(def);
    setDraftOperator(def.operators[0] ?? '=');
    setDraftValue(def.selectOptions?.[0] ?? '');
    setOpenDropdown('field-editor');
  };

  const handleSaveFieldCondition = () => {
    if (!editingField || !draftValue.trim() || !onChangeFieldFilters) return;
    const newCond: FieldFilterCondition = {
      id: `${editingField.fieldKey}-${Date.now()}`,
      field: editingField.label,
      operator: draftOperator,
      value: draftValue.trim(),
    };
    onChangeFieldFilters([...fieldFilters, newCond]);
    setOpenDropdown(null);
    setEditingField(null);
    setDraftValue('');
  };

  const hasFourTupleValues =
    fourTupleFilter &&
    (fourTupleFilter.srcIp.trim() ||
      fourTupleFilter.srcPort.trim() ||
      fourTupleFilter.dstIp.trim() ||
      fourTupleFilter.dstPort.trim());

  const formatTupleSummary = (t: FourTupleFilter) => {
    const parts: string[] = [];
    if (t.srcIp) parts.push(`源IP:${t.srcIp}`);
    if (t.srcPort) parts.push(`源端口:${t.srcPort}`);
    if (t.dstIp) parts.push(`目的IP:${t.dstIp}`);
    if (t.dstPort) parts.push(`目的端口:${t.dstPort}`);
    return parts.join(', ');
  };

  const appSelector = (
    <div className={showFieldFilter ? 'col-span-12 lg:col-span-6 relative' : 'flex-1 min-w-[260px] relative'}>
      <div
        className={`flex h-[32px] border rounded-[4px] bg-white transition-colors ${
          openDropdown === 'apps'
            ? 'border-[#2B85FF]'
            : 'border-[#DCE1EA] hover:border-[#B6C0D0]'
        }`}
      >
        <select aria-label="应用维度" className={selectorStyle} value={appMode} onChange={e => {
          setAppMode(e.target.value); setGroup(''); setLinkGroup(''); onChangeApps([]); setOpenDropdown(null);
        }}><option>应用</option><option>应用分析组</option></select>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setOpenDropdown((p) => (p === 'apps' ? null : 'apps'))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setOpenDropdown((p) => (p === 'apps' ? null : 'apps'));
            }
          }}
          className="flex-1 px-2 flex items-center justify-between gap-2 min-w-0 cursor-pointer"
        >
          <span className="truncate text-xs text-[#1D2129]">{displayApps[0] ? optionLabel(displayApps[0]) : '请选择' + appMode}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86909C] shrink-0 transition-transform duration-150 ${
              openDropdown === 'apps' ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {openDropdown === 'apps' && (
        <div className="absolute left-[106px] right-0 top-[35px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg max-h-[290px] overflow-y-auto z-30">
          {filterScheme === 'scheme2' && (
            <div className="px-3.5 py-2 border-b border-[#EAEDF3] bg-[#F7F8FA] flex items-center justify-between gap-2 sticky top-0 z-10 text-[11.5px]">
              <span className="text-[#4E5969] truncate">
                {selectedLinks.length > 0
                  ? `已按所选链路过滤（包含 ${availableAppOptions.length} 个应用）`
                  : `未选择链路（显示全部 ${availableAppOptions.length} 个应用）`}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeApps(availableAppOptions)}
                  className="text-[#2B85FF] hover:underline cursor-pointer"
                >
                  全选
                </button>
                <button
                  type="button"
                  onClick={() => onChangeApps([])}
                  className="text-[#86909C] hover:text-[#1D2129] cursor-pointer"
                >
                  清空
                </button>
              </div>
            </div>
          )}
          <div className="py-1">
            {availableAppOptions.length === 0 ? (
              <div className="px-3.5 py-3 text-[12px] text-[#86909C]">当前分类暂无 {protocol} 应用</div>
            ) : (
              availableAppOptions.map((app) => {
                const checked = displayApps.includes(app);
                return (
                  <button
                    key={app}
                    type="button"
                    onClick={() => toggleApp(app)}
                    className={`w-full px-3.5 py-2 text-[12.5px] flex items-center justify-between transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#F2F3F5] text-[#1D2129] font-medium'
                        : 'text-[#4E5969] hover:bg-[#F5F7FA] hover:text-[#1D2129]'
                    }`}
                  >
                    <span className="truncate">{optionLabel(app)}</span>
                    {checked && <Check className="w-3.5 h-3.5 text-[#2B85FF] shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );

  const categories = ['接口', 'VLAN虚链路', '接口分析组', 'VLAN分析组'].map((label, index) => {
    const vlan = index % 2 === 1;
    const single = index >= 2;
    const options = new Map<string,string[]>();
    const items = single && vlan
      ? getAllLinkOptionsByCategory().vlans.filter(item =>
          item.name.endsWith('/接口1/DataCenter-SH') && !item.name.startsWith('V16777215/'))
      : vlan ? categorizedLinks.vlans : categorizedLinks.interfaces;
    for (const item of items) options.set(item.name, [item.name]);
    return {label, single, vlan, options};
  });
  const chooseLinks = (names: string[], group = '') => {
    setLinkGroup(group);
    onChangeLinks(names);
  };

  const linkSelector = (
    <div className={showFieldFilter ? 'col-span-12 lg:col-span-6 relative' : 'flex-1 min-w-[260px] relative'}>
      <div
        className={`flex h-[32px] border rounded-[4px] bg-white transition-colors ${
          openDropdown === 'links'
            ? 'border-[#2B85FF]'
            : 'border-[#DCE1EA] hover:border-[#B6C0D0]'
        }`}
      >
        <span className={selectorStyle + ' flex items-center justify-center'} onClick={() => setOpenDropdown(openDropdown === 'links' ? null : 'links')}>链路</span>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setOpenDropdown((p) => (p === 'links' ? null : 'links'))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setOpenDropdown((p) => (p === 'links' ? null : 'links'));
            }
          }}
          className="flex-1 px-2 flex items-center justify-between gap-2 min-w-0 cursor-pointer"
        >
          <ResponsiveTagList
            items={linkGroup ? [linkGroup] : selectedLinks}
            variant="link"
            placeholder={
              filterScheme === 'scheme2' ? (
                <span className="text-[12px] text-[#86909C] px-1">请选择链路</span>
              ) : (
                <span className="text-[12px] text-[#1D2129] px-1">全部</span>
              )
            }
            onRemove={(link) => linkGroup ? (setLinkGroup(''), onChangeLinks([])) : onChangeLinks(selectedLinks.filter((l) => l !== link))}
          />
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86909C] shrink-0 transition-transform duration-150 ${
              openDropdown === 'links' ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {openDropdown === 'links' && (
        <div className="absolute left-0 right-0 top-[35px] bg-white border border-[#E5E6EB] rounded shadow-lg max-h-[410px] overflow-y-auto z-30 text-xs">
          <div className="flex justify-between gap-3 items-center px-3 h-9">
            <button className="flex items-center gap-2 shrink-0" onClick={() => chooseLinks([])}>全部{!selectedLinks.length && <Check size={14}/>}</button>
            {associatedInterfaces.length > 0 && <button className="truncate text-[#2B85FF]" onClick={() => chooseLinks(associatedInterfaces)}>应用接口：{associatedInterfaces.join('、')}</button>}
          </div>
          {categories.map(({label, single, vlan, options}) => (
            <div key={label}>
              <button aria-expanded={expanded === label} className="w-full flex justify-between items-center px-3 h-9 bg-[#EDF1F7] text-[#4E5969]" onClick={() => setExpanded(expanded === label ? '' : label)}>
                <span>{label} ({options.size}条)</span>
                <span className="flex items-center gap-2">{single ? '单选' : '多选'}<ChevronDown size={14} className={expanded === label ? 'rotate-180' : ''}/></span>
              </button>
              {expanded === label && Array.from(options).map(([name, members]) => {
                const checked = single ? linkGroup === name : !linkGroup && selectedLinks.includes(name);
                if (single) return (
                  <button key={name} role="radio" aria-checked={checked} title={name}
                    className={'flex w-full items-center h-[34px] gap-[6px] px-3 text-left text-[12px] text-[#333333] hover:bg-[#F5F7FA] ' + (checked ? 'bg-[#F5F7FA]' : 'bg-white')}
                    onClick={() => { chooseLinks(members, name); setOpenDropdown(null); }}>
                    {vlan ? <VlanLinkIcon/> : <InterfaceIcon/>}
                    <span className="flex-1 truncate">{name}</span>
                    {checked && <Check size={14} color="#2B85FF"/>}
                  </button>
                );
                return <button key={name} role="checkbox" aria-checked={checked}
                  title={members.join('、')} className={'w-full flex items-center gap-2 text-left px-3 py-2.5 border-b border-[#F2F3F5] hover:bg-blue-50 ' + (checked ? 'bg-[#F0F6FF] text-[#2B85FF]' : 'text-[#4E5969]')}
                  onClick={() => {
                    const current = linkGroup ? [] : selectedLinks.filter(n => options.has(n));
                    chooseLinks(checked ? current.filter(n => n !== name) : [...current, name]);
                  }}>
                  <span className={'w-3.5 h-3.5 border flex items-center justify-center shrink-0 rounded-sm ' + (checked ? 'bg-[#2B85FF] border-[#2B85FF] text-white' : 'border-[#B6C0D0]')}>{checked && <Check size={12}/>}</span>
                  <span className="flex-1 truncate">{name}</span>
                  {associatedInterfaces.includes(name) && <span className="text-[#86909C]">已绑定应用</span>}
                </button>;
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const memberSelector = (
    <div className={showFieldFilter ? 'col-span-12 lg:col-span-6 relative' : 'flex-1 min-w-[260px] relative'}>
      <div className={'flex h-[32px] border rounded-[4px] bg-white ' + (openDropdown === 'links' ? 'border-[#2B85FF]' : 'border-[#DCE1EA]')}>
        <span className={selectorStyle + ' flex items-center justify-center'}>应用</span>
        <button type="button" aria-label="组内应用" aria-expanded={openDropdown === 'links'} disabled={!members.length}
          onClick={() => setOpenDropdown(openDropdown === 'links' ? null : 'links')}
          className="flex flex-1 items-center justify-between min-w-0 gap-2 px-3 text-xs disabled:text-[#86909C]">
          <span className="truncate">{!group ? '请先选择应用分析组' : members.length ? selectedApps.map(memberLabel).join('、') : '该组暂无 ' + protocol + ' 应用'}</span>
          <ChevronDown size={14} className="shrink-0 text-[#86909C]"/>
        </button>
      </div>
      {members.length > 0 && openDropdown === 'links' && (
        <div className="absolute left-[106px] right-0 top-[35px] bg-white border border-[#E5E6EB] rounded shadow-lg z-30 text-xs py-1">
          <div className="flex justify-between px-3 py-2 text-[#86909C]">
            <span>已选 {selectedApps.length} / {members.length}，至少选择一个应用</span>
            <button className="text-[#2B85FF]" onClick={() => onChangeApps([...members])}>全选</button>
          </div>
          {members.map(name => {
            const checked = selectedApps.includes(name);
            return <button key={name} role="checkbox" aria-checked={checked} disabled={checked && selectedApps.length === 1}
              onClick={() => toggleMember(name)} className="flex items-center gap-2 w-full px-3 py-2 hover:bg-blue-50">
              <span className={'w-3.5 h-3.5 border rounded-sm ' + (checked ? 'bg-[#2B85FF] border-[#2B85FF] text-white' : 'border-[#B6C0D0]')}>
                {checked && <Check size={12}/>}
              </span>{memberLabel(name)}
            </button>;
          })}
        </div>
      )}
    </div>
  );
  const primarySelectors = <>{appSelector}{grouped ? memberSelector : linkSelector}</>;

  if (!showFieldFilter) {
    return (
      <div ref={containerRef} className="flex flex-wrap lg:flex-nowrap items-center gap-3">
        {primarySelectors}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onQuery}
            className="h-[32px] px-4 bg-[#2B85FF] hover:bg-[#1E75EB] active:bg-[#1764CE] text-white text-[12px] font-medium rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <Search className="w-3.5 h-3.5" />
            <span>查询</span>
          </button>
          <button
            type="button"
            onClick={resetSelectors}
            className="h-[32px] px-4 bg-[#EBEEF3] hover:bg-[#E0E4EC] active:bg-[#D5DAE4] text-[#1D2129] text-[12px] font-medium rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>重置</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="flex items-stretch gap-3">
      <div className="flex-1 grid grid-cols-12 gap-x-3 gap-y-2.5 min-w-0">
        {primarySelectors}

        {/* 字段过滤 (Image 3, 4, 5) */}
        <div className="col-span-12 relative">
          <div
            className={`flex h-[32px] border rounded-[4px] bg-white transition-colors ${
              openDropdown === 'field-list' || openDropdown === 'four-tuple' || openDropdown === 'field-editor'
                ? 'border-[#2B85FF]'
                : 'border-[#DCE1EA] hover:border-[#B6C0D0]'
            }`}
          >
            <span className="w-[84px] shrink-0 bg-[#EFEFEF] border-r border-[#DCE1EA] rounded-l-[3px] flex items-center justify-center text-[12px] text-[#4E5969] whitespace-nowrap">
              字段过滤
            </span>
            <div
              role="button"
              tabIndex={0}
              onClick={() =>
                setOpenDropdown((p) => (p === 'field-list' ? null : 'field-list'))
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setOpenDropdown((p) => (p === 'field-list' ? null : 'field-list'));
                }
              }}
              className="flex-1 px-2 flex items-center justify-between gap-2 min-w-0 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 overflow-x-auto min-w-0">
                {!hasFourTupleValues && fieldFilters.length === 0 ? (
                  <span className="text-[12px] text-[#86909C] px-1">请选择</span>
                ) : (
                  <>
                    {hasFourTupleValues && fourTupleFilter && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setDraftTuple(fourTupleFilter);
                          setOpenDropdown('four-tuple');
                        }}
                        className="inline-flex items-center gap-1.5 bg-[#F2F3F5] border border-[#DCE1EA] text-[#4E5969] text-[12px] px-2 py-[1px] rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer hover:border-[#2B85FF]"
                      >
                        <span>请求四元组 = {formatTupleSummary(fourTupleFilter)}</span>
                        <button
                          type="button"
                          aria-label="移除请求四元组过滤"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChangeFourTupleFilter?.(null);
                          }}
                          className="text-[#86909C] hover:text-[#1D2129] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    )}
                    {fieldFilters.map((cond) => (
                      <span
                        key={cond.id}
                        className="inline-flex items-center gap-1.5 bg-[#F0F7FF] border border-[#91CAFF] text-[#4E5969] text-[12px] px-2 py-[1px] rounded-[3px] whitespace-nowrap shrink-0"
                      >
                        <span>
                          {cond.field} {cond.operator} {cond.value}
                        </span>
                        <button
                          type="button"
                          aria-label={`移除过滤 ${cond.field}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onChangeFieldFilters?.(fieldFilters.filter((f) => f.id !== cond.id));
                          }}
                          className="text-[#86909C] hover:text-[#2B85FF] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </>
                )}
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#86909C] shrink-0 transition-transform duration-150 ${
                  openDropdown === 'field-list' ? 'rotate-180' : ''
                }`}
              />
            </div>
          </div>

          {/* Field Selection Menu (Image 3 & 4) */}
          {openDropdown === 'field-list' && (
            <div className="absolute left-[106px] top-[35px] w-[220px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1 max-h-[320px] overflow-y-auto z-30">
              <button
                type="button"
                onClick={() => {
                  setDraftTuple(fourTupleFilter ?? EMPTY_FOUR_TUPLE);
                  setOpenDropdown('four-tuple');
                }}
                className="w-full px-3.5 py-2 text-left text-[12.5px] text-[#2B85FF] font-medium hover:bg-[#F0F7FF] flex items-center justify-between border-b border-[#F2F3F5] cursor-pointer"
              >
                <span>请求四元组</span>
                <span className="text-[11px] text-[#86909C]">配置</span>
              </button>
              {FIELD_FILTER_CATALOG.map((def) => (
                <button
                  key={def.fieldKey}
                  type="button"
                  onClick={() => handleSelectFieldFromMenu(def)}
                  className="w-full px-3.5 py-2 text-left text-[12.5px] text-[#4E5969] hover:bg-[#F5F7FA] hover:text-[#1D2129] transition-colors cursor-pointer"
                >
                  {def.label}
                </button>
              ))}
            </div>
          )}

          {/* 请求四元组 Popover (Image 5) */}
          {openDropdown === 'four-tuple' && (
            <div className="absolute left-0 top-[36px] w-full max-w-[660px] bg-white border border-[#E5E6EB] rounded-[6px] shadow-xl p-5 z-40 space-y-3.5">
              <div className="flex items-center gap-3">
                <label className="w-[72px] text-[12.5px] text-[#4E5969] shrink-0">源IP</label>
                <input
                  type="text"
                  value={draftTuple.srcIp}
                  onChange={(e) => setDraftTuple({ ...draftTuple, srcIp: e.target.value })}
                  placeholder='支持搜索单个IP、离散IP、IP段以及IP/子网掩码，离散IP用","隔开，IP段用"-"连接'
                  className="flex-1 h-[32px] px-3 text-[12px] border border-[#DCE1EA] rounded-[4px] focus:outline-none focus:border-[#2B85FF] placeholder:text-[#B4BAC4]"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="w-[72px] text-[12.5px] text-[#4E5969] shrink-0">源端口</label>
                <input
                  type="text"
                  value={draftTuple.srcPort}
                  onChange={(e) => setDraftTuple({ ...draftTuple, srcPort: e.target.value })}
                  placeholder='支持搜索单个端口、端口段以及离散端口，多个端口用","分隔，端口段用"-"连接'
                  className="flex-1 h-[32px] px-3 text-[12px] border border-[#DCE1EA] rounded-[4px] focus:outline-none focus:border-[#2B85FF] placeholder:text-[#B4BAC4]"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="w-[72px] text-[12.5px] text-[#4E5969] shrink-0">目的IP</label>
                <input
                  type="text"
                  value={draftTuple.dstIp}
                  onChange={(e) => setDraftTuple({ ...draftTuple, dstIp: e.target.value })}
                  placeholder='支持搜索单个IP、离散IP、IP段以及IP/子网掩码，离散IP用","隔开，IP段用"-"连接'
                  className="flex-1 h-[32px] px-3 text-[12px] border border-[#DCE1EA] rounded-[4px] focus:outline-none focus:border-[#2B85FF] placeholder:text-[#B4BAC4]"
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="w-[72px] text-[12.5px] text-[#4E5969] shrink-0">目的端口</label>
                <input
                  type="text"
                  value={draftTuple.dstPort}
                  onChange={(e) => setDraftTuple({ ...draftTuple, dstPort: e.target.value })}
                  placeholder='支持搜索单个端口、端口段以及离散端口，多个端口用","分隔，端口段用"-"连接'
                  className="flex-1 h-[32px] px-3 text-[12px] border border-[#DCE1EA] rounded-[4px] focus:outline-none focus:border-[#2B85FF] placeholder:text-[#B4BAC4]"
                />
              </div>
              <div className="flex items-center gap-3 pt-0.5">
                <span className="w-[72px] text-[12.5px] text-[#4E5969] shrink-0">双向</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draftTuple.bidirectional}
                  onClick={() =>
                    setDraftTuple({ ...draftTuple, bidirectional: !draftTuple.bidirectional })
                  }
                  className={`w-[36px] h-[20px] rounded-full p-0.5 transition-colors cursor-pointer ${
                    draftTuple.bidirectional ? 'bg-[#2B85FF]' : 'bg-[#C9CDD4]'
                  }`}
                >
                  <span
                    className={`block w-[16px] h-[16px] rounded-full bg-white shadow transition-transform ${
                      draftTuple.bidirectional ? 'translate-x-[16px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDraftTuple(EMPTY_FOUR_TUPLE);
                    onChangeFourTupleFilter?.(null);
                  }}
                  className="h-[30px] px-5 border border-[#2B85FF] text-[#2B85FF] hover:bg-[#F0F7FF] text-[12px] rounded-[4px] transition-colors cursor-pointer"
                >
                  重置
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const hasVal =
                      draftTuple.srcIp.trim() ||
                      draftTuple.srcPort.trim() ||
                      draftTuple.dstIp.trim() ||
                      draftTuple.dstPort.trim();
                    onChangeFourTupleFilter?.(hasVal ? draftTuple : null);
                    setOpenDropdown(null);
                  }}
                  className="h-[30px] px-5 bg-[#2B85FF] hover:bg-[#1E75EB] text-white text-[12px] rounded-[4px] transition-colors cursor-pointer"
                >
                  确定
                </button>
              </div>
            </div>
          )}

          {/* Regular Field Condition Editor Popover */}
          {openDropdown === 'field-editor' && editingField && (
            <div className="absolute left-[106px] top-[36px] w-[420px] bg-white border border-[#E5E6EB] rounded-[6px] shadow-xl p-4 z-40 space-y-3">
              <div className="text-[12.5px] font-medium text-[#1D2129] flex items-center justify-between">
                <span>添加过滤条件：{editingField.label}</span>
                <button
                  type="button"
                  onClick={() => setOpenDropdown('field-list')}
                  className="text-[11.5px] text-[#2B85FF] hover:underline cursor-pointer"
                >
                  返回重选
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={draftOperator}
                  onChange={(e) => setDraftOperator(e.target.value)}
                  className="w-[104px] h-[30px] px-2 border border-[#DCE1EA] rounded-[4px] text-[12px] text-[#4E5969] bg-white focus:outline-none focus:border-[#2B85FF]"
                >
                  {editingField.operators.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>
                {editingField.inputType === 'select' && editingField.selectOptions ? (
                  <select
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="flex-1 h-[30px] px-2.5 border border-[#DCE1EA] rounded-[4px] text-[12px] text-[#1D2129] bg-white focus:outline-none focus:border-[#2B85FF]"
                  >
                    {editingField.selectOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={editingField.inputType === 'numberField' ? 'number' : 'text'}
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveFieldCondition();
                    }}
                    placeholder={`请输入${editingField.label}...`}
                    className="flex-1 h-[30px] px-2.5 border border-[#DCE1EA] rounded-[4px] text-[12px] focus:outline-none focus:border-[#2B85FF]"
                  />
                )}
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(null)}
                  className="h-[28px] px-3.5 border border-[#DCE1EA] text-[#4E5969] text-[12px] rounded-[4px] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleSaveFieldCondition}
                  className="h-[28px] px-4 bg-[#2B85FF] hover:bg-[#1E75EB] text-white text-[12px] rounded-[4px] cursor-pointer"
                >
                  确定
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Query & Reset Actions */}
      <div className="w-[90px] shrink-0 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onQuery}
          className="h-[32px] w-full bg-[#2B85FF] hover:bg-[#1E75EB] active:bg-[#1764CE] text-white text-[12px] font-medium rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
        >
          <Search className="w-3.5 h-3.5" />
          <span>查询</span>
        </button>
        <button
          type="button"
          onClick={resetSelectors}
          className="h-[32px] w-full bg-[#EBEEF3] hover:bg-[#E0E4EC] active:bg-[#D5DAE4] text-[#1D2129] text-[12px] font-medium rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>重置</span>
        </button>
      </div>
    </div>
  );
}
