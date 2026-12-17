import { useEffect, useId, useMemo, useRef, useState } from 'react';

export interface MetricChartPoint {
  time: string;
  value: number;
}

interface MetricAreaChartProps {
  title: string;
  unit: string;
  data: MetricChartPoint[];
  strokeColor: string;
  yMax: number;
  yStep: number;
  isHighlighted?: boolean;
}

function buildSmoothSplinePath(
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

    // If both endpoints sit on floor (e.g. outage zero-line), keep flat segment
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

export default function MetricAreaChart({
  title,
  unit,
  data,
  strokeColor,
  yMax,
  yStep,
  isHighlighted = false,
}: MetricAreaChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const gradientId = useId().replace(/:/g, '');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 120) {
          setWidth(Math.round(entry.contentRect.width));
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const height = 228;
  const padding = { top: 14, right: 14, bottom: 26, left: 40 };
  const plotWidth = Math.max(100, width - padding.left - padding.right);
  const plotHeight = height - padding.top - padding.bottom;

  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let v = 0; v <= yMax; v += yStep) {
      ticks.push(v);
    }
    return ticks;
  }, [yMax, yStep]);

  const coords = useMemo(() => {
    if (data.length === 0) return [];
    return data.map((d, idx) => {
      const x = padding.left + (idx / Math.max(1, data.length - 1)) * plotWidth;
      const clampedVal = Math.max(0, Math.min(yMax, d.value));
      const y = padding.top + plotHeight - (clampedVal / yMax) * plotHeight;
      return { x, y, ...d };
    });
  }, [data, plotWidth, plotHeight, padding.left, padding.top, yMax]);

  const linePath = useMemo(
    () => buildSmoothSplinePath(coords, padding.top, padding.top + plotHeight),
    [coords, padding.top, plotHeight]
  );

  const areaPath = useMemo(() => {
    if (coords.length === 0 || !linePath) return '';
    const baselineY = (padding.top + plotHeight).toFixed(2);
    return `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${baselineY} L ${coords[0].x.toFixed(2)} ${baselineY} Z`;
  }, [coords, linePath, padding.top, plotHeight]);

  // Show X labels every 4 points: 13:57, 14:01, 14:05, ..., 14:53
  const xTickIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      indices.push(i);
    }
    return indices;
  }, [data.length]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (coords.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const ratio = (relX - padding.left) / plotWidth;
    const clampedRatio = Math.max(0, Math.min(1, ratio));
    const nearestIdx = Math.round(clampedRatio * (coords.length - 1));
    setHoverIdx(nearestIdx);
  };

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : null;

  return (
    <div
      className={`rounded-[6px] transition-colors ${
        isHighlighted ? 'bg-[#F8FBFF] ring-1 ring-[#2B85FF]/35 p-2 -m-2' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <h3 className="text-[13px] font-medium text-[#4E5969]">{title}</h3>
      </div>

      <div ref={containerRef} className="relative w-full">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="overflow-visible select-none block"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
              <stop offset="75%" stopColor={strokeColor} stopOpacity="0.06" />
              <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {yTicks.map((tick) => {
            const y = padding.top + plotHeight - (tick / yMax) * plotHeight;
            const isZero = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke={isZero ? '#B8C0CC' : '#F0F2F5'}
                  strokeWidth={isZero ? 1 : 1}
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

          {/* Area Fill & Stroke */}
          {areaPath && <path d={areaPath} fill={`url(#${gradientId})`} />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* X-Axis Ticks & Labels */}
          {xTickIndices.map((idx) => {
            const pt = coords[idx];
            if (!pt) return null;
            const baseY = padding.top + plotHeight;
            return (
              <g key={pt.time}>
                <line x1={pt.x} y1={baseY} x2={pt.x} y2={baseY + 4} stroke="#B8C0CC" strokeWidth="1" />
                <text
                  x={pt.x}
                  y={baseY + 17}
                  textAnchor="middle"
                  className="fill-[#86909C] text-[10.5px] font-mono-num"
                >
                  {pt.time}
                </text>
              </g>
            );
          })}

          {/* Interactive Hover Crosshair & Active Point */}
          {activePoint && (
            <g className="pointer-events-none">
              <line
                x1={activePoint.x}
                y1={padding.top}
                x2={activePoint.x}
                y2={padding.top + plotHeight}
                stroke="#C9CDD4"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={activePoint.x}
                cy={activePoint.y}
                r="4.5"
                fill="#FFFFFF"
                stroke={strokeColor}
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {/* Floating Tooltip */}
        {activePoint && (
          <div
            style={{
              left:
                activePoint.x > width * 0.72
                  ? `${activePoint.x - 128}px`
                  : `${activePoint.x + 12}px`,
              top: `${Math.max(8, activePoint.y - 24)}px`,
            }}
            className="pointer-events-none absolute z-20 bg-white/95 backdrop-blur-xs border border-[#E5E6EB] rounded-[4px] shadow-md px-2.5 py-1.5 min-w-[114px]"
          >
            <div className="text-[11px] text-[#86909C] font-mono-num mb-0.5">{activePoint.time}</div>
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="flex items-center gap-1.5 text-[#4E5969]">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: strokeColor }}
                />
                <span>{title}</span>
              </span>
              <span className="font-semibold text-[#1D2129] font-mono-num">
                {activePoint.value}
                {unit ? ` ${unit}` : ''}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
