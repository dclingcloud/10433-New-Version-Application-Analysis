import { ArrowRight, ArrowUp } from 'lucide-react';
import { KpiSummary } from '../data/analyticsData';

interface KpiCardsProps {
  kpi: KpiSummary;
  onSelectMetric?: (metricKey: 'requests' | 'successRate' | 'responseRate' | 'responseTime') => void;
  highlightedMetric?: string | null;
  highlightRequestsArrow?: boolean;
}

function RequestsBadgeIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[46px] h-[46px] shrink-0" fill="none">
      <rect x="7" y="4" width="37" height="37" rx="6" fill="#B5D1FF" opacity="0.7" />
      <rect x="4" y="7" width="37" height="37" rx="6" fill="url(#kpiBlueGrad1)" />
      <rect x="11" y="15" width="23" height="16" rx="2" stroke="#FFFFFF" strokeWidth="1.7" fill="rgba(255,255,255,0.16)" />
      <path d="M18 34h9M22.5 31v3" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="15.5" y="22.5" width="2.5" height="5" rx="0.6" fill="#FFFFFF" />
      <rect x="19.5" y="19.5" width="2.5" height="8" rx="0.6" fill="#FFFFFF" />
      <rect x="23.5" y="21" width="2.5" height="6.5" rx="0.6" fill="#FFFFFF" />
      <rect x="27.5" y="18.5" width="2.5" height="9" rx="0.6" fill="#FFFFFF" />
      <defs>
        <linearGradient id="kpiBlueGrad1" x1="4" y1="7" x2="41" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6AA7FF" />
          <stop offset="1" stopColor="#2684FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function SuccessBadgeIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[46px] h-[46px] shrink-0" fill="none">
      <rect x="7" y="4" width="37" height="37" rx="6" fill="#B5D1FF" opacity="0.7" />
      <rect x="4" y="7" width="37" height="37" rx="6" fill="url(#kpiBlueGrad2)" />
      <rect x="11" y="15" width="21" height="20" rx="2" stroke="#FFFFFF" strokeWidth="1.7" fill="rgba(255,255,255,0.14)" />
      <text x="13.5" y="22.5" fill="#FFFFFF" fontSize="6" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        SUCC
      </text>
      <path d="M14 26h9M14 29.5h6" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="29.5" cy="30" r="5" fill="#FFFFFF" />
      <path d="M27.3 30l1.5 1.5 3-3" stroke="#2684FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="kpiBlueGrad2" x1="4" y1="7" x2="41" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6AA7FF" />
          <stop offset="1" stopColor="#2684FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function ResponseBadgeIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[46px] h-[46px] shrink-0" fill="none">
      <rect x="7" y="4" width="37" height="37" rx="6" fill="#B5D1FF" opacity="0.7" />
      <rect x="4" y="7" width="37" height="37" rx="6" fill="url(#kpiBlueGrad3)" />
      <rect x="11" y="15" width="21" height="20" rx="2" stroke="#FFFFFF" strokeWidth="1.7" fill="rgba(255,255,255,0.14)" />
      <text x="13.5" y="22.5" fill="#FFFFFF" fontSize="6" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        RESP
      </text>
      <path d="M14 26h8M14 29.5h6" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="29.5" cy="30" r="5" fill="#FFFFFF" />
      <path d="M27.2 30l4.3-1.8-1.4 4.1-1-1.3-1.9-1z" fill="#2684FF" />
      <defs>
        <linearGradient id="kpiBlueGrad3" x1="4" y1="7" x2="41" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6AA7FF" />
          <stop offset="1" stopColor="#2684FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function LatencyBadgeIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-[46px] h-[46px] shrink-0" fill="none">
      <rect x="7" y="4" width="37" height="37" rx="6" fill="#B5D1FF" opacity="0.7" />
      <rect x="4" y="7" width="37" height="37" rx="6" fill="url(#kpiBlueGrad4)" />
      <rect x="11" y="15" width="23" height="16" rx="2" stroke="#FFFFFF" strokeWidth="1.7" fill="rgba(255,255,255,0.14)" />
      <path d="M18 34h8M22 31v3" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
      <text x="14.5" y="24.5" fill="#FFFFFF" fontSize="6.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
        AVG
      </text>
      <circle cx="30" cy="30" r="5" fill="#FFFFFF" />
      <path d="M30 27.6V30l1.8 1.2" stroke="#2684FF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="kpiBlueGrad4" x1="4" y1="7" x2="41" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6AA7FF" />
          <stop offset="1" stopColor="#2684FF" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function KpiCards({
  kpi,
  onSelectMetric,
  highlightedMetric,
  highlightRequestsArrow = false,
}: KpiCardsProps) {
  const cards = [
    {
      key: 'requests' as const,
      label: '请求数',
      value: String(kpi.requests),
      unit: '个',
      icon: <RequestsBadgeIcon />,
    },
    {
      key: 'successRate' as const,
      label: '成功率',
      value: kpi.successRate.toFixed(2),
      unit: '%',
      icon: <SuccessBadgeIcon />,
    },
    {
      key: 'responseRate' as const,
      label: '响应率',
      value: kpi.responseRate.toFixed(2),
      unit: '%',
      icon: <ResponseBadgeIcon />,
    },
    {
      key: 'responseTime' as const,
      label: '平均响应时间',
      value: kpi.responseTime.toFixed(2),
      unit: 'ms',
      icon: <LatencyBadgeIcon />,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const isHighlighted = highlightedMetric === card.key;
        const isDnsReqStyle = highlightRequestsArrow && card.key === 'requests';
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectMetric?.(card.key)}
            className={`text-left bg-white border rounded-[6px] px-5 py-4 flex items-center justify-between transition-all duration-150 cursor-pointer ${
              isHighlighted || isDnsReqStyle
                ? 'border-[#2B85FF]/60 shadow-[0_2px_10px_rgba(43,133,255,0.12)]'
                : 'border-[#EAEDF3] shadow-[0_1px_2px_rgba(16,24,40,0.03)] hover:border-[#CFD7E3]'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[13px] text-[#4E5969] font-normal mb-2.5 whitespace-nowrap">
                {card.label}
              </div>
              <div className="flex items-baseline gap-1.5">
                <span
                  className={`text-[25px] leading-none font-semibold font-mono-num tracking-tight ${
                    isDnsReqStyle ? 'text-[#2B85FF]' : 'text-[#1D2129]'
                  }`}
                >
                  {card.value}
                </span>
                {isDnsReqStyle ? (
                  <ArrowUp className="w-3.5 h-3.5 text-[#86909C] inline-block ml-0.5" />
                ) : (
                  <span className="text-[12px] text-[#86909C] font-normal">{card.unit}</span>
                )}
              </div>
            </div>
            {isDnsReqStyle ? (
              <div className="w-[46px] h-[46px] flex items-center justify-center shrink-0">
                <ArrowRight className="w-6 h-6 text-[#2B85FF]" />
              </div>
            ) : (
              card.icon
            )}
          </button>
        );
      })}
    </div>
  );
}
