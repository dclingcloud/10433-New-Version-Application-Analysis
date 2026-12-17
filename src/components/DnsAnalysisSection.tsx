import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import MetricAreaChart from './MetricAreaChart';
import {
  DNS_ANALYSIS_VIEW_OPTIONS,
  DNS_STATUS_CODE_META,
  DnsAnalysisViewOption,
  DnsStatusSeriesPoint,
  DnsStatusSummaryRow,
  TimeSeriesPoint,
} from '../data/analyticsData';

interface DnsStatusCodePanelProps {
  series: DnsStatusSeriesPoint[];
  summary: DnsStatusSummaryRow[];
  viewMode?: 'full' | 'line-only' | 'pie-only';
  precision?: '分钟' | '秒级' | '小时';
  onChangePrecision?: (p: '分钟' | '秒级' | '小时') => void;
  refreshFreq?: boolean;
  onToggleRefreshFreq?: (checked: boolean) => void;
}

function buildSmoothSpline(
  points: { x: number; y: number }[],
  minY: number,
  maxY: number
): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  const clampY = (y: number) => Math.max(minY, Math.min(maxY, y));
  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    if (Math.abs(p1.y - maxY) < 0.01 && Math.abs(p2.y - maxY) < 0.01) {
      path += ` L ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
      continue;
    }
    const tension = 0.18;
    const cp1x = p1.x + (p2.x - p0.x) * tension;
    const cp1y = clampY(p1.y + (p2.y - p0.y) * tension);
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    const cp2y = clampY(p2.y - (p3.y - p1.y) * tension);
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return path;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildDonutArc(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number
) {
  const safeEnd = Math.min(endAngle, startAngle + 359.95);
  const startOuter = polarToCartesian(cx, cy, rOuter, safeEnd);
  const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
  const startInner = polarToCartesian(cx, cy, rInner, safeEnd);
  const endInner = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArc = safeEnd - startAngle <= 180 ? '0' : '1';
  return [
    `M ${startOuter.x.toFixed(2)} ${startOuter.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${endOuter.x.toFixed(2)} ${endOuter.y.toFixed(2)}`,
    `L ${endInner.x.toFixed(2)} ${endInner.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 1 ${startInner.x.toFixed(2)} ${startInner.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function DnsStatusCodePanel({
  series,
  summary,
  viewMode = 'full',
  precision = '分钟',
  onChangePrecision,
  refreshFreq = false,
  onToggleRefreshFreq,
}: DnsStatusCodePanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(1100);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<Record<string, boolean>>({});
  const [hoveredSliceKey, setHoveredSliceKey] = useState<string | null>(null);
  const [precisionOpen, setPrecisionOpen] = useState(false);
  const gradPrefix = useId().replace(/:/g, '');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 200) {
          setChartWidth(Math.round(entry.contentRect.width));
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleMeta = useMemo(
    () => DNS_STATUS_CODE_META.filter((m) => !hiddenSeries[m.key]),
    [hiddenSeries]
  );

  const chartHeight = 232;
  const padding = { top: 14, right: 16, bottom: 26, left: 42 };
  const plotWidth = Math.max(200, chartWidth - padding.left - padding.right);
  const plotHeight = chartHeight - padding.top - padding.bottom;

  const yMax = useMemo(() => {
    let maxV = 0;
    for (const pt of series) {
      for (const m of visibleMeta) {
        if (pt[m.key] > maxV) maxV = pt[m.key];
      }
    }
    if (maxV <= 150) return Math.max(50, Math.ceil(maxV / 50) * 50);
    return Math.max(500, Math.ceil(maxV / 500) * 500);
  }, [series, visibleMeta]);

  const yTicks = useMemo(() => {
    const step = yMax <= 250 ? 50 : Math.max(100, Math.round(yMax / 6 / 100) * 100);
    const ticks: number[] = [];
    for (let v = 0; v <= yMax; v += step) ticks.push(v);
    if (ticks[ticks.length - 1] < yMax) ticks.push(yMax);
    return ticks;
  }, [yMax]);

  const seriesPaths = useMemo(() => {
    return visibleMeta.map((m) => {
      const coords = series.map((pt, idx) => {
        const x = padding.left + (idx / Math.max(1, series.length - 1)) * plotWidth;
        const val = pt[m.key];
        const y = padding.top + plotHeight - (Math.min(yMax, val) / yMax) * plotHeight;
        return { x, y, val };
      });
      const linePath = buildSmoothSpline(coords, padding.top, padding.top + plotHeight);
      const baseY = (padding.top + plotHeight).toFixed(2);
      const areaPath =
        coords.length > 0
          ? `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${baseY} L ${coords[0].x.toFixed(2)} ${baseY} Z`
          : '';
      return { ...m, coords, linePath, areaPath };
    });
  }, [visibleMeta, series, plotWidth, plotHeight, padding.left, padding.top, yMax]);

  const xTickIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = 0; i < series.length; i += 2) indices.push(i);
    return indices;
  }, [series.length]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (series.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, (relX - padding.left) / plotWidth));
    setHoverIdx(Math.round(ratio * (series.length - 1)));
  };

  const activeX =
    hoverIdx !== null && series.length > 1
      ? padding.left + (hoverIdx / (series.length - 1)) * plotWidth
      : null;

  const donutSlices = useMemo(() => {
    const total = summary.reduce((s, r) => s + r.count, 0);
    if (total === 0) return [];
    let currentAngle = 0;
    return summary.map((row) => {
      const sweep = (row.count / total) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + Math.max(1.2, sweep);
      currentAngle = endAngle;
      return {
        ...row,
        path: buildDonutArc(95, 95, 76, 46, startAngle, endAngle),
      };
    });
  }, [summary]);

  const activeSlice = summary.find((s) => s.key === hoveredSliceKey) ?? null;

  const showLine = viewMode === 'full' || viewMode === 'line-only';
  const showPie = viewMode === 'full' || viewMode === 'pie-only';

  return (
    <div className="space-y-6">
      {showLine && (
        <div>
          {viewMode === 'full' && (
            <div className="flex flex-wrap items-center gap-4 mb-2 text-[12px] text-[#4E5969]">
              <h3 className="text-[13px] font-medium text-[#3D4B5E]">DNS状态码数量情况</h3>
              <div className="flex items-center gap-1.5 relative">
                <span>数据精度</span>
                <button
                  type="button"
                  onClick={() => setPrecisionOpen((o) => !o)}
                  className="inline-flex items-center gap-1 text-[#1D2129] hover:text-[#2B85FF] cursor-pointer"
                >
                  <span>{precision}</span>
                  <ChevronDown className="w-3 h-3 text-[#86909C]" />
                </button>
                {precisionOpen && (
                  <div className="absolute left-12 top-[22px] w-[86px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-md py-1 z-30">
                    {(['分钟', '秒级', '小时'] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => {
                          onChangePrecision?.(p);
                          setPrecisionOpen(false);
                        }}
                        className={`w-full px-2.5 py-1 text-left text-[12px] cursor-pointer ${
                          precision === p
                            ? 'bg-[#F0F6FF] text-[#2B85FF]'
                            : 'text-[#4E5969] hover:bg-[#F7F8FA]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-[#DCE1EA]">|</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={refreshFreq}
                  onChange={(e) => onToggleRefreshFreq?.(e.target.checked)}
                  className="rounded border-[#C9CDD4] accent-[#2B85FF]"
                />
                <span>刷新频率</span>
              </label>
            </div>
          )}

          {/* Centered Legend */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-2">
            {DNS_STATUS_CODE_META.map((item) => {
              const isHidden = Boolean(hiddenSeries[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() =>
                    setHiddenSeries((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className={`inline-flex items-center gap-1.5 text-[12px] transition-opacity cursor-pointer ${
                    isHidden
                      ? 'opacity-40 line-through text-[#86909C]'
                      : 'text-[#4E5969] hover:text-[#1D2129]'
                  }`}
                >
                  <span
                    className="w-[18px] h-[9px] rounded-[2px] inline-block shrink-0"
                    style={{ backgroundColor: isHidden ? '#C9CDD4' : item.color }}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div ref={containerRef} className="relative w-full">
            <svg
              width={chartWidth}
              height={chartHeight}
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="overflow-visible select-none block"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoverIdx(null)}
            >
              <defs>
                {DNS_STATUS_CODE_META.map((m) => (
                  <linearGradient
                    key={m.key}
                    id={`${gradPrefix}-${m.key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={m.color} stopOpacity="0.16" />
                    <stop offset="100%" stopColor={m.color} stopOpacity="0.01" />
                  </linearGradient>
                ))}
              </defs>

              {yTicks.map((tick) => {
                const y = padding.top + plotHeight - (tick / yMax) * plotHeight;
                const isZero = tick === 0;
                return (
                  <g key={tick}>
                    <line
                      x1={padding.left}
                      y1={y}
                      x2={chartWidth - padding.right}
                      y2={y}
                      stroke={isZero ? '#B8C0CC' : '#EEF1F6'}
                      strokeWidth="1"
                    />
                    <text
                      x={padding.left - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[#86909C] text-[10.5px] font-mono-num"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {seriesPaths.map((s) => (
                <g key={s.key}>
                  {s.areaPath && (
                    <path d={s.areaPath} fill={`url(#${gradPrefix}-${s.key})`} />
                  )}
                  {s.linePath && (
                    <path
                      d={s.linePath}
                      fill="none"
                      stroke={s.color}
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              ))}

              {xTickIndices.map((idx) => {
                const x = padding.left + (idx / Math.max(1, series.length - 1)) * plotWidth;
                const baseY = padding.top + plotHeight;
                return (
                  <g key={series[idx].time}>
                    <line x1={x} y1={baseY} x2={x} y2={baseY + 4} stroke="#B8C0CC" strokeWidth="1" />
                    <text
                      x={x}
                      y={baseY + 17}
                      textAnchor="middle"
                      className="fill-[#86909C] text-[10.5px] font-mono-num"
                    >
                      {series[idx].time}
                    </text>
                  </g>
                );
              })}

              {hoverIdx !== null && activeX !== null && (
                <g className="pointer-events-none">
                  <line
                    x1={activeX}
                    y1={padding.top}
                    x2={activeX}
                    y2={padding.top + plotHeight}
                    stroke="#C9CDD4"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  {seriesPaths.map((s) => {
                    const pt = s.coords[hoverIdx];
                    if (!pt) return null;
                    return (
                      <circle
                        key={s.key}
                        cx={pt.x}
                        cy={pt.y}
                        r="3.5"
                        fill="#FFFFFF"
                        stroke={s.color}
                        strokeWidth="1.8"
                      />
                    );
                  })}
                </g>
              )}
            </svg>

            {hoverIdx !== null && activeX !== null && series[hoverIdx] && (
              <div
                style={{
                  left: activeX > chartWidth * 0.78 ? `${activeX - 165}px` : `${activeX + 14}px`,
                  top: '16px',
                }}
                className="pointer-events-none absolute z-20 bg-white/95 backdrop-blur-xs border border-[#E5E6EB] rounded-[4px] shadow-md px-3 py-2 min-w-[148px]"
              >
                <div className="text-[11px] text-[#86909C] font-mono-num mb-1.5 border-b border-[#F2F3F5] pb-1">
                  {series[hoverIdx].time}
                </div>
                <div className="space-y-1">
                  {visibleMeta.map((m) => (
                    <div key={m.key} className="flex items-center justify-between gap-3 text-[11.5px]">
                      <span className="flex items-center gap-1.5 text-[#4E5969]">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: m.color }}
                        />
                        <span>{m.label}</span>
                      </span>
                      <span className="font-semibold text-[#1D2129] font-mono-num">
                        {series[hoverIdx][m.key]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showPie && (
        <div className={viewMode === 'full' ? 'pt-2' : 'py-2'}>
          {viewMode === 'full' && (
            <div className="flex items-center gap-4 mb-3 text-[12px] text-[#4E5969]">
              <h3 className="text-[13px] font-medium text-[#3D4B5E]">DNS状态码占比情况</h3>
              <span className="text-[#DCE1EA]">|</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={refreshFreq}
                  onChange={(e) => onToggleRefreshFreq?.(e.target.checked)}
                  className="rounded border-[#C9CDD4] accent-[#2B85FF]"
                />
                <span>刷新频率</span>
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-center justify-center lg:justify-start gap-8">
              <div className="relative w-[190px] h-[190px] shrink-0">
                <svg viewBox="0 0 190 190" className="w-full h-full">
                  {donutSlices.length === 0 ? (
                    <circle cx="95" cy="95" r="61" fill="none" stroke="#E5E6EB" strokeWidth="30" />
                  ) : (
                    donutSlices.map((slice) => {
                      const isHovered = hoveredSliceKey === slice.key;
                      return (
                        <path
                          key={slice.key}
                          d={slice.path}
                          fill={slice.donutColor}
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                          onMouseEnter={() => setHoveredSliceKey(slice.key)}
                          onMouseLeave={() => setHoveredSliceKey(null)}
                          className="transition-transform duration-150 origin-center cursor-pointer"
                          style={{ transform: isHovered ? 'scale(1.03)' : 'scale(1)' }}
                        />
                      );
                    })
                  )}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  {activeSlice ? (
                    <>
                      <span className="text-[11px] text-[#86909C]">{activeSlice.code}</span>
                      <span className="text-[14px] font-semibold text-[#1D2129] font-mono-num">
                        {activeSlice.ratio.toFixed(2)}%
                      </span>
                    </>
                  ) : (
                    <span className="text-[13px] font-medium text-[#1D2129]">状态码占比</span>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {summary.map((row) => (
                  <div
                    key={row.key}
                    onMouseEnter={() => setHoveredSliceKey(row.key)}
                    onMouseLeave={() => setHoveredSliceKey(null)}
                    className={`flex items-center gap-2.5 text-[12px] cursor-pointer transition-colors ${
                      hoveredSliceKey === row.key
                        ? 'text-[#1D2129] font-medium'
                        : 'text-[#4E5969]'
                    }`}
                  >
                    <span
                      className="w-[10px] h-[7px] rounded-[1px] shrink-0"
                      style={{ backgroundColor: row.donutColor }}
                    />
                    <span className="whitespace-nowrap">{row.code}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 overflow-hidden">
              <div className="border-b border-[#EAEDF3]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EAEDF3] text-[12px] text-[#4E5969] font-medium">
                      <th className="py-2.5 px-3 font-medium">状态码</th>
                      <th className="py-2.5 px-3 font-medium">数量</th>
                      <th className="py-2.5 px-3 font-medium">占比</th>
                    </tr>
                  </thead>
                  <tbody className="text-[12px]">
                    {summary.map((row, idx) => (
                      <tr
                        key={row.key}
                        onMouseEnter={() => setHoveredSliceKey(row.key)}
                        onMouseLeave={() => setHoveredSliceKey(null)}
                        className={`border-b border-[#F2F3F5] transition-colors cursor-pointer ${
                          hoveredSliceKey === row.key
                            ? 'bg-[#EEF5FF]'
                            : idx % 2 === 1
                              ? 'bg-[#F8F9FB]'
                              : 'bg-white'
                        }`}
                      >
                        <td className="py-2.5 px-3 text-[#1D2129]">{row.code}</td>
                        <td className="py-2.5 px-3 font-mono-num text-[#1D2129]">{row.count}</td>
                        <td className="py-2.5 px-3 font-mono-num text-[#1D2129]">
                          {row.ratio.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface DnsAnalysisSectionProps {
  viewOption: DnsAnalysisViewOption;
  onChangeViewOption: (opt: DnsAnalysisViewOption) => void;
  series: TimeSeriesPoint[];
  statusSeries: DnsStatusSeriesPoint[];
  statusSummary: DnsStatusSummaryRow[];
  highlightedMetric: string | null;
}

export default function DnsAnalysisSection({
  viewOption,
  onChangeViewOption,
  series,
  statusSeries,
  statusSummary,
  highlightedMetric,
}: DnsAnalysisSectionProps) {
  const [dnsTab, setDnsTab] = useState<'应用指标' | '状态码'>('应用指标');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [precision, setPrecision] = useState<'分钟' | '秒级' | '小时'>('分钟');
  const [precisionOpen, setPrecisionOpen] = useState(false);
  const [refreshFreq, setRefreshFreq] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const reqPeak = Math.max(...series.map((d) => d.requests), 0);
  const reqYMax =
    viewOption === '应用概览'
      ? 4000
      : Math.max(100, Math.ceil(reqPeak / 100) * 100);
  const reqYStep = reqYMax <= 500 ? 100 : Math.ceil(reqYMax / 4 / 100) * 100;

  const succMax = Math.max(...series.map((d) => d.successRate), 0);
  const succYMax = viewOption === '应用概览' ? 40 : succMax <= 40 ? 40 : 100;
  const succYStep = succYMax === 40 ? 10 : 20;

  const latMax = Math.max(...series.map((d) => d.responseTime), 0);
  const latYMax = Math.max(70, Math.ceil(latMax / 10) * 10);
  const latYStep = 10;

  return (
    <section aria-label="DNS分析视图" className="pt-1 space-y-3">
      {/* Image 3: 应用概览 / Query Type Selector */}
      <div ref={menuRef} className="relative inline-block">
        <button
          type="button"
          onClick={() => setDropdownOpen((o) => !o)}
          className={`w-[160px] h-[30px] px-3 bg-white border rounded-[4px] flex items-center justify-between text-[12.5px] text-[#4E5969] transition-colors cursor-pointer ${
            dropdownOpen ? 'border-[#2B85FF]' : 'border-[#DCE1EA] hover:border-[#B6C0D0]'
          }`}
        >
          <span>{viewOption}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-[#86909C] transition-transform duration-150 ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute left-0 top-[35px] w-[160px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1 max-h-[340px] overflow-y-auto z-30">
            {DNS_ANALYSIS_VIEW_OPTIONS.map((opt) => {
              const selected = opt === viewOption;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChangeViewOption(opt);
                    setDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#F0F7FF] text-[#2B85FF] font-medium'
                      : 'text-[#4E5969] hover:bg-[#F7F8FA] hover:text-[#1D2129]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Image 1 & 2: 应用指标 • 状态码 Tab Switcher */}
      <div className="border-b border-[#EAEDF3] flex items-center gap-3">
        <button
          type="button"
          onClick={() => setDnsTab('应用指标')}
          className={`relative py-2 text-[13px] transition-colors cursor-pointer ${
            dnsTab === '应用指标'
              ? 'text-[#2B85FF] font-medium'
              : 'text-[#4E5969] hover:text-[#2B85FF]'
          }`}
        >
          <span>应用指标</span>
          {dnsTab === '应用指标' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2B85FF]" />
          )}
        </button>

        <span className="text-[#C9CDD4] text-[12px] select-none">•</span>

        <button
          type="button"
          onClick={() => setDnsTab('状态码')}
          className={`relative py-2 text-[13px] transition-colors cursor-pointer ${
            dnsTab === '状态码'
              ? 'text-[#2B85FF] font-medium'
              : 'text-[#4E5969] hover:text-[#2B85FF]'
          }`}
        >
          <span>状态码</span>
          {dnsTab === '状态码' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2B85FF]" />
          )}
        </button>
      </div>

      {dnsTab === '应用指标' ? (
        <div className="space-y-4">
          {/* Precision & Refresh Bar */}
          <div className="flex items-center gap-3 text-[12px] text-[#4E5969]">
            <div className="flex items-center gap-1.5 relative">
              <span>数据精度</span>
              <button
                type="button"
                onClick={() => setPrecisionOpen((o) => !o)}
                className="inline-flex items-center gap-1 text-[#1D2129] hover:text-[#2B85FF] cursor-pointer"
              >
                <span>{precision}</span>
                <ChevronDown className="w-3 h-3 text-[#86909C]" />
              </button>
              {precisionOpen && (
                <div className="absolute left-12 top-[22px] w-[86px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-md py-1 z-30">
                  {(['分钟', '秒级', '小时'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        setPrecision(p);
                        setPrecisionOpen(false);
                      }}
                      className={`w-full px-2.5 py-1 text-left text-[12px] cursor-pointer ${
                        precision === p
                          ? 'bg-[#F0F6FF] text-[#2B85FF]'
                          : 'text-[#4E5969] hover:bg-[#F7F8FA]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[#DCE1EA]">|</span>
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={refreshFreq}
                onChange={(e) => setRefreshFreq(e.target.checked)}
                className="rounded border-[#C9CDD4] accent-[#2B85FF]"
              />
              <span>刷新频率</span>
            </label>
          </div>

          {/* 4 Charts matching Image 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
            <MetricAreaChart
              title="请求数"
              unit="个"
              data={series.map((p) => ({ time: p.time, value: p.requests }))}
              strokeColor="#3EB5F7"
              yMax={reqYMax}
              yStep={reqYStep}
              isHighlighted={highlightedMetric === 'requests'}
            />
            <MetricAreaChart
              title="成功率"
              unit="%"
              data={series.map((p) => ({ time: p.time, value: p.successRate }))}
              strokeColor="#38C100"
              yMax={succYMax}
              yStep={succYStep}
              isHighlighted={highlightedMetric === 'successRate'}
            />
            <MetricAreaChart
              title="响应率"
              unit="%"
              data={series.map((p) => ({ time: p.time, value: p.responseRate }))}
              strokeColor="#F59E0B"
              yMax={100}
              yStep={20}
              isHighlighted={highlightedMetric === 'responseRate'}
            />
            <MetricAreaChart
              title="平均响应时间"
              unit="ms"
              data={series.map((p) => ({ time: p.time, value: p.responseTime }))}
              strokeColor="#EC4899"
              yMax={latYMax}
              yStep={latYStep}
              isHighlighted={highlightedMetric === 'responseTime'}
            />
          </div>
        </div>
      ) : (
        <DnsStatusCodePanel
          series={statusSeries}
          summary={statusSummary}
          precision={precision}
          onChangePrecision={setPrecision}
          refreshFreq={refreshFreq}
          onToggleRefreshFreq={setRefreshFreq}
        />
      )}
    </section>
  );
}
