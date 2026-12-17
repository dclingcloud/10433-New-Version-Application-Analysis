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
  const [expandedCategories, setExpandedCategories] = useState<Record<LinkCategory, boolean>>({
    interface: false,
    vlan: false,
    site: false,
  });
  const [linkViewFilter, setLinkViewFilter] = useState<'all' | 'selected' | 'unselected'>('all');
  const [linkSelectMode, setLinkSelectMode] = useState<'multi' | 'single'>('multi');
  const [modeMenuOpen, setModeMenuOpen] = useState(false);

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
        setModeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    setOpenDropdown(null);
    setModeMenuOpen(false);
    setLinkViewFilter('all');
    setLinkSelectMode('multi');
  }, [filterScheme]);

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

  const availableAppOptions = useMemo(
    () =>
      filterScheme === 'scheme2'
        ? getAppsForSelectedLinks(selectedLinks)
        : AVAILABLE_APPS,
    [filterScheme, selectedLinks]
  );

  const toggleApp = (app: string) => {
    const nextApps = selectedApps.includes(app)
      ? selectedApps.filter((a) => a !== app)
      : [...selectedApps, app];
    onChangeApps(nextApps);
  };

  const toggleCategorySection = (category: LinkCategory) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  // Scheme 1 & Scheme 2: Multi-select within the same category (no cross-category mixing);
  // Scheme 2 also supports switching to single-select via 模式 menu
  const toggleLinkItem = (item: LinkOptionItem) => {
    const isAlreadyChecked = selectedLinks.includes(item.name);

    if (filterScheme === 'scheme2' && linkSelectMode === 'single') {
      onChangeLinks(isAlreadyChecked ? [] : [item.name]);
      return;
    }

    const sameCategoryLinks = selectedLinks.filter(
      (link) => getLinkCategory(link) === item.category
    );

    if (isAlreadyChecked) {
      onChangeLinks(sameCategoryLinks.filter((l) => l !== item.name));
    } else {
      onChangeLinks([...sameCategoryLinks, item.name]);
    }
  };

  // Category-level checkbox replaces any other category's selection (cannot mix across types)
  const toggleLinkCategory = (items: LinkOptionItem[]) => {
    if (items.length === 0) return;
    const itemNames = items.map((i) => i.name);
    const selectedSet = new Set(selectedLinks);
    const allSelected = itemNames.every((name) => selectedSet.has(name));

    if (linkSelectMode === 'single') {
      setLinkSelectMode('multi');
    }

    if (allSelected) {
      onChangeLinks([]);
    } else {
      onChangeLinks(itemNames);
    }
  };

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
        <span className="w-[84px] shrink-0 bg-[#EFEFEF] border-r border-[#DCE1EA] rounded-l-[3px] flex items-center justify-center text-[12px] text-[#4E5969] whitespace-nowrap">
          应用
        </span>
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
          <ResponsiveTagList
            items={selectedApps}
            variant="app"
            placeholder={
              filterScheme === 'scheme2' ? (
                selectedLinks.length > 0 ? (
                  <span className="text-[12px] text-[#86909C] px-1 truncate">
                    请选择应用（可选 {availableAppOptions.length} 项：
                    {availableAppOptions.slice(0, 3).join('、')}
                    {availableAppOptions.length > 3 ? ' 等' : ''}）
                  </span>
                ) : (
                  <span className="text-[12px] text-[#86909C] px-1 truncate">
                    请先选择链路，或直接选择应用
                  </span>
                )
              ) : (
                <span className="text-[12px] text-[#86909C] px-1">请选择应用</span>
              )
            }
            onRemove={(app) => onChangeApps(selectedApps.filter((a) => a !== app))}
          />
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86909C] shrink-0 transition-transform duration-150 ${
              openDropdown === 'apps' ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {openDropdown === 'apps' && (
        <div className="absolute left-[84px] right-0 top-[35px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg max-h-[290px] overflow-y-auto z-30">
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
              <div className="px-3.5 py-3 text-[12px] text-[#86909C]">当前链路下暂无绑定应用</div>
            ) : (
              availableAppOptions.map((app) => {
                const checked = selectedApps.includes(app);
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
                    <span className="truncate">{app}</span>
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

  const linkCategories: {
    key: LinkCategory;
    label: string;
    items: LinkOptionItem[];
  }[] = [
    { key: 'interface', label: '接口', items: categorizedLinks.interfaces },
    { key: 'vlan', label: 'Vlan虚链路', items: categorizedLinks.vlans },
    { key: 'site', label: '站点虚链路', items: categorizedLinks.sites },
  ];

  const linkSelector = (
    <div className={showFieldFilter ? 'col-span-12 lg:col-span-6 relative' : 'flex-1 min-w-[260px] relative'}>
      <div
        className={`flex h-[32px] border rounded-[4px] bg-white transition-colors ${
          openDropdown === 'links'
            ? 'border-[#2B85FF]'
            : 'border-[#DCE1EA] hover:border-[#B6C0D0]'
        }`}
      >
        <span className="w-[84px] shrink-0 bg-[#EFEFEF] border-r border-[#DCE1EA] rounded-l-[3px] flex items-center justify-center text-[12px] text-[#4E5969] whitespace-nowrap">
          链路
        </span>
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
            items={selectedLinks}
            variant="link"
            placeholder={
              filterScheme === 'scheme2' ? (
                <span className="text-[12px] text-[#86909C] px-1">请选择链路</span>
              ) : (
                <span className="text-[12px] text-[#1D2129] px-1">全部</span>
              )
            }
            onRemove={(link) => onChangeLinks(selectedLinks.filter((l) => l !== link))}
          />
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86909C] shrink-0 transition-transform duration-150 ${
              openDropdown === 'links' ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {openDropdown === 'links' && (
        <div className="absolute left-[84px] right-0 top-[35px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg max-h-[390px] overflow-y-auto z-30">
          {filterScheme === 'scheme2' ? (
            /* Scheme 2 Toolbar: 已选 | 未选 | 清除  +  模式 v */
            <div className="px-3.5 py-2 bg-[#F5F7FA] border-b border-[#E8ECF2] flex items-center justify-between gap-2 sticky top-0 z-20">
              <div className="flex items-center gap-2.5 text-[12px]">
                <button
                  type="button"
                  onClick={() =>
                    setLinkViewFilter((prev) => (prev === 'selected' ? 'all' : 'selected'))
                  }
                  className={`flex items-center gap-1 cursor-pointer transition-colors ${
                    linkViewFilter === 'selected'
                      ? 'text-[#2B85FF] font-medium'
                      : 'text-[#6E7A8E] hover:text-[#1D2129]'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>已选</span>
                </button>
                <span className="text-[#DCE1EA]">|</span>
                <button
                  type="button"
                  onClick={() =>
                    setLinkViewFilter((prev) => (prev === 'unselected' ? 'all' : 'unselected'))
                  }
                  className={`flex items-center gap-1 cursor-pointer transition-colors ${
                    linkViewFilter === 'unselected'
                      ? 'text-[#2B85FF] font-medium'
                      : 'text-[#6E7A8E] hover:text-[#1D2129]'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>未选</span>
                </button>
                <span className="text-[#DCE1EA]">|</span>
                <button
                  type="button"
                  onClick={() => {
                    onChangeLinks([]);
                    if (linkViewFilter === 'selected') setLinkViewFilter('all');
                  }}
                  className="flex items-center gap-1 text-[#6E7A8E] hover:text-[#1D2129] cursor-pointer transition-colors"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>清除</span>
                </button>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setModeMenuOpen((o) => !o);
                  }}
                  className={`flex items-center gap-1 text-[12px] cursor-pointer transition-colors ${
                    modeMenuOpen ? 'text-[#2B85FF]' : 'text-[#6E7A8E] hover:text-[#1D2129]'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>{linkSelectMode === 'single' ? '单选模式' : '多选模式'}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-150 ${
                      modeMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {modeMenuOpen && (
                  <div className="absolute right-0 top-[26px] w-[140px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-md py-1 z-30">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLinkSelectMode('multi');
                        setModeMenuOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-[12px] flex items-center justify-between cursor-pointer ${
                        linkSelectMode === 'multi'
                          ? 'bg-[#F0F7FF] text-[#2B85FF] font-medium'
                          : 'text-[#4E5969] hover:bg-[#F5F7FA]'
                      }`}
                    >
                      <span>同类型多选</span>
                      {linkSelectMode === 'multi' && <Check className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLinkSelectMode('single');
                        if (selectedLinks.length > 1) {
                          onChangeLinks([selectedLinks[0]]);
                        }
                        setModeMenuOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-[12px] flex items-center justify-between cursor-pointer ${
                        linkSelectMode === 'single'
                          ? 'bg-[#F0F7FF] text-[#2B85FF] font-medium'
                          : 'text-[#4E5969] hover:bg-[#F5F7FA]'
                      }`}
                    >
                      <span>单选模式</span>
                      {linkSelectMode === 'single' && <Check className="w-3 h-3" />}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Scheme 1 Header: Default "全部" option + bound interface summary */
            <div className="px-3.5 py-2 border-b border-[#EAEDF3] flex items-center justify-between gap-2 bg-white sticky top-0 z-10">
              <button
                type="button"
                onClick={() => onChangeLinks([])}
                className={`flex items-center gap-2 text-[12.5px] cursor-pointer transition-colors ${
                  selectedLinks.length === 0
                    ? 'text-[#2B85FF] font-medium'
                    : 'text-[#4E5969] hover:text-[#1D2129]'
                }`}
              >
                <span>全部</span>
                {selectedLinks.length === 0 && <Check className="w-3.5 h-3.5 text-[#2B85FF]" />}
              </button>
              {selectedApps.length > 0 && associatedInterfaces.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeLinks(associatedInterfaces)}
                  className="text-[11.5px] text-[#2B85FF] hover:underline cursor-pointer truncate max-w-[260px]"
                  title={`选中应用绑定接口：${associatedInterfaces.join('、')}`}
                >
                  应用接口: {associatedInterfaces.join('、')}
                </button>
              )}
            </div>
          )}

          {/* 3 Accordion Categories: 接口, Vlan虚链路, 站点虚链路 */}
          {linkCategories.map((cat) => {
            const isExpanded = expandedCategories[cat.key];
            const selectedSet = new Set(selectedLinks);
            const selectedInCat = cat.items.filter((i) => selectedSet.has(i.name)).length;
            const allCatSelected = cat.items.length > 0 && selectedInCat === cat.items.length;
            const partialCatSelected = selectedInCat > 0 && !allCatSelected;

            const visibleItems =
              filterScheme === 'scheme2'
                ? cat.items.filter((i) => {
                    if (linkViewFilter === 'selected') return selectedSet.has(i.name);
                    if (linkViewFilter === 'unselected') return !selectedSet.has(i.name);
                    return true;
                  })
                : cat.items;

            return (
              <div key={cat.key}>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleCategorySection(cat.key)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleCategorySection(cat.key);
                    }
                  }}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-[12.5px] transition-colors cursor-pointer ${
                    filterScheme === 'scheme2'
                      ? 'bg-white hover:bg-[#F5F7FA] border-b border-[#F0F2F5] text-[#3E4C63]'
                      : 'bg-[#F5F7FA] hover:bg-[#EDF1F7] border-b border-[#E8ECF2] text-[#3E4C63]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {filterScheme === 'scheme2' && linkSelectMode === 'multi' && (
                      <TriCheckbox
                        checked={allCatSelected}
                        indeterminate={partialCatSelected}
                        onToggle={() => toggleLinkCategory(cat.items)}
                        ariaLabel={`全选${cat.label}`}
                      />
                    )}
                    <span>
                      {cat.label} ({visibleItems.length}条)
                    </span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {filterScheme === 'scheme2' && selectedInCat > 0 && (
                      <span className="text-[11px] text-[#2B85FF] font-medium">
                        已选 {selectedInCat} 项
                      </span>
                    )}
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[#6E7A8E] shrink-0" />
                    ) : (
                      <ChevronUp className="w-3.5 h-3.5 text-[#6E7A8E] shrink-0" />
                    )}
                  </span>
                </div>

                {isExpanded && (
                  <div className="bg-white divide-y divide-[#F5F7FA]">
                    {visibleItems.length === 0 ? (
                      <div className="px-4 py-3 text-[12px] text-[#86909C]">
                        {filterScheme === 'scheme2'
                          ? linkViewFilter === 'selected'
                            ? `暂无已选${cat.label}`
                            : linkViewFilter === 'unselected'
                              ? `暂无未选${cat.label}`
                              : `暂无${cat.label}`
                          : `当前所选应用所在接口暂无${cat.label}`}
                      </div>
                    ) : (
                      visibleItems.map((item) => {
                        const checked = selectedLinks.includes(item.name);
                        const isAppBoundIface =
                          filterScheme === 'scheme1' &&
                          cat.key === 'interface' &&
                          associatedInterfaces.includes(item.name);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleLinkItem(item)}
                            className={`w-full ${
                              filterScheme === 'scheme2' ? 'pl-6 pr-3.5' : 'px-3.5'
                            } py-2 text-[12.5px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              checked
                                ? 'bg-[#F0F7FF] text-[#1D2129] font-medium'
                                : 'text-[#3F4856] hover:bg-[#F5F7FA] hover:text-[#1D2129]'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {filterScheme === 'scheme2' &&
                                (linkSelectMode === 'single' ? (
                                  <span
                                    className={`w-[14px] h-[14px] rounded-full border flex items-center justify-center shrink-0 ${
                                      checked
                                        ? 'border-[#2B85FF] bg-white'
                                        : 'border-[#C9CDD4] bg-white'
                                    }`}
                                  >
                                    {checked && (
                                      <span className="w-[7px] h-[7px] rounded-full bg-[#2B85FF]" />
                                    )}
                                  </span>
                                ) : (
                                  <span
                                    className={`w-[14px] h-[14px] rounded-[2px] border flex items-center justify-center shrink-0 ${
                                      checked
                                        ? 'bg-[#2B85FF] border-[#2B85FF] text-white'
                                        : 'bg-white border-[#C9CDD4]'
                                    }`}
                                  >
                                    {checked && <Check className="w-[10px] h-[10px] stroke-[3]" />}
                                  </span>
                                ))}
                              <CategoryItemIcon category={cat.key} />
                              <span className="truncate">{item.name}</span>
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              {isAppBoundIface && !checked && (
                                <span className="text-[11px] text-[#86909C]">已绑定应用</span>
                              )}
                              {filterScheme === 'scheme1' && checked && (
                                <Check className="w-3.5 h-3.5 text-[#2B85FF]" />
                              )}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const primarySelectors =
    filterScheme === 'scheme2' ? (
      <>
        {linkSelector}
        {appSelector}
      </>
    ) : (
      <>
        {appSelector}
        {linkSelector}
      </>
    );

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
            onClick={onReset}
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
            <div className="absolute left-[84px] top-[35px] w-[220px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1 max-h-[320px] overflow-y-auto z-30">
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
            <div className="absolute left-[84px] top-[36px] w-[420px] bg-white border border-[#E5E6EB] rounded-[6px] shadow-xl p-4 z-40 space-y-3">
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
          onClick={onReset}
          className="h-[32px] w-full bg-[#EBEEF3] hover:bg-[#E0E4EC] active:bg-[#D5DAE4] text-[#1D2129] text-[12px] font-medium rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>重置</span>
        </button>
      </div>
    </div>
  );
}
