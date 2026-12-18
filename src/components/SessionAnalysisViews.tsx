import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  Download,
  Filter,
  GitBranch,
  Layers,
  LineChart,
  Monitor,
  PieChart,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import MetricAreaChart from './MetricAreaChart';
import StatusCodeAnalysis from './StatusCodeAnalysis';
import { DnsStatusCodePanel } from './DnsAnalysisSection';
import { ExactFilterModal, KpiColumnModal } from './SessionModals';
import {
  APP_SESSION_TREND,
  AppSessionRow,
  DNS_APP_SESSION_TREND,
  DNS_DEFAULT_KPI_KEYS,
  DNS_NETWORK_RATE_TREND,
  DnsStatusSeriesPoint,
  DnsStatusSummaryRow,
  ExactFilterCondition,
  FieldFilterCondition,
  FourTupleFilter,
  NETWORK_SESSION_RATE_TREND,
  NetworkSessionRow,
  ProtocolTab,
  SESSION_KPI_CATALOG,
  StatusCodeSeriesPoint,
  StatusCodeSummaryRow,
} from '../data/analyticsData';

interface SessionAnalysisViewsProps {
  mode: 'app-session' | 'network-session';
  protocol?: ProtocolTab;
  appSessions?: AppSessionRow[];
  networkSessions?: NetworkSessionRow[];
  statusCodeSeries?: StatusCodeSeriesPoint[];
  statusCodeSummary?: StatusCodeSummaryRow[];
  dnsStatusSeries?: DnsStatusSeriesPoint[];
  dnsStatusSummary?: DnsStatusSummaryRow[];
  fieldFilters?: FieldFilterCondition[];
  fourTupleFilter?: FourTupleFilter | null;
  onClearExternalFilters?: () => void;
  onSwitchToNetworkSession?: () => void;
}

const DEFAULT_KPI_KEYS = SESSION_KPI_CATALOG.filter((k) => k.defaultVisible).map((k) => k.key);

function simpleHashHex(input: string, len = 16): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const hex =
    ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0')).repeat(
      2
    );
  return hex.slice(0, len);
}

function getRowSeed(row: AppSessionRow): number {
  let sum = 0;
  for (let i = 0; i < row.id.length; i++) sum += row.id.charCodeAt(i) * (i + 1);
  return sum;
}

interface FieldValueResult {
  display: string;
  numeric?: number;
}

function getSessionFieldValue(row: AppSessionRow, keyOrLabel: string): FieldValueResult {
  const seed = getRowSeed(row);
  const clientTrafficMB = Number((row.trafficMB * 0.24).toFixed(2));
  const serverTrafficMB = Number((row.trafficMB * 0.76).toFixed(2));
  const clientPkts = Math.max(12, Math.round(row.trafficMB * 280 + (seed % 40)));
  const serverPkts = Math.max(18, Math.round(row.trafficMB * 620 + (seed % 65)));
  const totalPkts = clientPkts + serverPkts;
  const avgRespMs = Number((18.5 + (seed % 140) * 1.37).toFixed(2));
  const statusCodes = ['200', '200', '200', '200', '302', '304', '200', '404'];
  const returnCode = statusCodes[seed % statusCodes.length];
  const command = row.url.includes('/api/') || row.url.includes('/auth/') ? 'POST' : 'GET';
  const respBytes = Math.round(serverTrafficMB * 1024 * 128);
  const pageBytes = Math.round(respBytes * 0.92);

  switch (keyOrLabel) {
    case 'startTime':
    case '会话开始时间':
      return { display: row.startTime };
    case 'endTime':
    case '会话结束时间':
      return { display: row.endTime };
    case 'domain':
    case '域名':
      return { display: row.domain };
    case 'url':
    case 'URL':
      return { display: row.url };
    case 'xForwardedFor':
    case 'X-Forwarded-For':
      return { display: row.xForwardedFor };
    case 'clientIp':
    case '客户端IP':
      return { display: row.clientIp };
    case 'clientPort':
    case '客户端端口':
      return { display: String(row.clientPort), numeric: row.clientPort };
    case 'serverIp':
    case '服务器IP':
      return { display: row.serverIp };
    case 'serverPort':
    case '服务器端口':
      return { display: String(row.serverPort), numeric: row.serverPort };
    case 'linkName':
    case '链路标识':
      return { display: row.linkName };
    case 'trafficMB':
    case '流量':
      return {
        display: row.trafficLabel ?? `${row.trafficMB.toFixed(2)}MB`,
        numeric: row.trafficMB,
      };
    case 'avgResponseTime':
    case '平均响应时间':
      return { display: `${avgRespMs}ms`, numeric: avgRespMs };
    case 'clientTraffic':
    case '流量-客户端':
      return { display: `${clientTrafficMB.toFixed(2)}MB`, numeric: clientTrafficMB };
    case 'clientNetDelay':
    case '网络时延-客户端': {
      const v = Number((1.2 + (seed % 9) * 0.35).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'clientPackets':
    case '数据包数-客户端':
      return { display: String(clientPkts), numeric: clientPkts };
    case 'connStatus':
    case '连接状态':
      return { display: seed % 5 === 0 ? 'FIN_WAIT' : 'ESTABLISHED' };
    case 'timeoutMs':
    case '超时时间':
      return { display: '30000ms', numeric: 30000 };
    case 'firstRespTime':
    case '第一次响应时间': {
      const v = Number((avgRespMs * 0.62).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'pageTime':
    case '页面时间': {
      const v = Number((avgRespMs * 1.45).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'lastReqTime':
    case '最后一次请求时间':
      return { display: row.endTime };
    case 'pageTransferTime':
    case '页面传输时间': {
      const v = Number((avgRespMs * 0.38).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'clientSegDelay':
    case '客户端请求分段延时': {
      const v = Number((0.45 + (seed % 5) * 0.18).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'serverSegDelay':
    case '服务器响应分段延时': {
      const v = Number((2.1 + (seed % 11) * 0.42).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'serverTraffic':
    case '流量-服务器':
      return { display: `${serverTrafficMB.toFixed(2)}MB`, numeric: serverTrafficMB };
    case 'serverNetDelay':
    case '网络时延-服务器': {
      const v = Number((0.95 + (seed % 8) * 0.28).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'serverPackets':
    case '数据包数-服务器':
      return { display: String(serverPkts), numeric: serverPkts };
    case 'serverRespTime':
    case '响应时间-服务器':
      return { display: `${avgRespMs}ms`, numeric: avgRespMs };
    case 'packets':
    case '数据包数':
      return { display: String(totalPkts), numeric: totalPkts };
    case 'rate':
    case '速率': {
      const v = Number((row.trafficMB * 92.4).toFixed(2));
      return { display: `${v}Kbps`, numeric: v };
    }
    case 'totalRespTime':
    case '总响应时间': {
      const v = Number((avgRespMs * 1.12).toFixed(2));
      return { display: `${v}ms`, numeric: v };
    }
    case 'contentType':
    case '请求媒体类型':
      return { display: command === 'POST' ? 'application/json' : 'text/html' };
    case 'cacheControl':
    case '请求HTTP缓存相关':
      return { display: 'no-cache' };
    case 'authorization':
    case '认证凭证':
      return { display: row.url.includes('auth') ? 'Bearer ***' : 'N/A' };
    case 'referer':
    case '引用':
      return { display: `http://${row.domain}/index.html` };
    case 'contentTypeResp':
    case '响应媒体类型':
      return {
        display: row.url.endsWith('.js')
          ? 'application/javascript'
          : row.url.endsWith('.css')
            ? 'text/css'
            : 'application/json',
      };
    case 'contentLengthResp':
    case '响应长度':
      return { display: String(respBytes), numeric: respBytes };
    case 'cacheControlResp':
    case '响应HTTP缓存相关':
      return { display: 'max-age=3600' };
    case 'contentLength':
    case '页面大小':
      return { display: String(pageBytes), numeric: pageBytes };
    case 'returnCode':
    case '返回码':
    case '状态码': {
      const code = row.returnCode ?? returnCode;
      return { display: code, numeric: Number(code) || undefined };
    }
    case 'queryType':
    case '查询类型':
      return { display: row.queryType ?? 'A' };
    case 'command':
    case '请求方式':
      return { display: command };
    case 'userAgent':
    case 'User-Agent':
      return { display: 'Mozilla/5.0 Chrome/126.0' };
    case 'urlQueryPart':
    case 'UrlQuery': {
      const qIdx = row.url.indexOf('?');
      return { display: qIdx >= 0 ? row.url.slice(qIdx + 1) : 'N/A' };
    }
    case 'urlMd5':
    case 'URLMD5':
      return { display: simpleHashHex(row.url, 16) };
    case 'domainMd5':
    case '域名MD5':
      return { display: simpleHashHex(row.domain, 16) };
    case 'apptraceTraceId':
    case 'Apptrace-TraceID':
      return { display: `tr-${simpleHashHex(row.id + row.startTime, 12)}` };
    case 'apptraceSpanId':
    case 'Apptrace-SpanID':
      return { display: `sp-${simpleHashHex(row.id + row.url, 8)}` };
    case 'apptracePSpanId':
    case 'Apptrace-pSpanID':
      return { display: `psp-${simpleHashHex(row.domain + row.id, 8)}` };
    default:
      return { display: '-' };
  }
}

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let acc = 0;
  for (const p of parts) {
    const n = Number(p);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    acc = acc * 256 + n;
  }
  return acc;
}

function matchIpSpec(targetIp: string, spec: string): boolean {
  const cleaned = spec.trim();
  if (!cleaned) return true;
  const tokens = cleaned
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const targetNum = ipToInt(targetIp);

  return tokens.some((tok) => {
    if (tok.includes('/')) {
      const [baseIp, maskStr] = tok.split('/');
      const prefix = Number(maskStr);
      const baseNum = ipToInt(baseIp);
      if (baseNum !== null && targetNum !== null && prefix >= 0 && prefix <= 32) {
        const shift = 32 - prefix;
        return shift === 32 ? true : (baseNum >>> shift) === (targetNum >>> shift);
      }
    }
    if (tok.includes('-')) {
      const [startIp, endIp] = tok.split('-');
      const sNum = ipToInt(startIp);
      const eNum = ipToInt(endIp);
      if (sNum !== null && eNum !== null && targetNum !== null) {
        return targetNum >= Math.min(sNum, eNum) && targetNum <= Math.max(sNum, eNum);
      }
    }
    return targetIp === tok || targetIp.includes(tok);
  });
}

function matchPortSpec(targetPort: number, spec: string): boolean {
  const cleaned = spec.trim();
  if (!cleaned) return true;
  const tokens = cleaned
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  return tokens.some((tok) => {
    if (tok.includes('-')) {
      const [a, b] = tok.split('-').map(Number);
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        return targetPort >= Math.min(a, b) && targetPort <= Math.max(a, b);
      }
    }
    return String(targetPort) === tok;
  });
}

function matchCondition(
  row: AppSessionRow,
  field: string,
  operator: string,
  rawValue: string
): boolean {
  const target = rawValue.trim();
  if (!target) return true;
  const fv = getSessionFieldValue(row, field);
  const displayLower = fv.display.toLowerCase();
  const targetLower = target.toLowerCase();
  const targetNum = Number(target);

  switch (operator) {
    case '=':
      if (fv.numeric !== undefined && !Number.isNaN(targetNum)) {
        return fv.numeric === targetNum || displayLower === targetLower;
      }
      return displayLower === targetLower;
    case '!=':
      if (fv.numeric !== undefined && !Number.isNaN(targetNum)) {
        return fv.numeric !== targetNum && displayLower !== targetLower;
      }
      return displayLower !== targetLower;
    case '包含':
      return displayLower.includes(targetLower);
    case '不包含':
      return !displayLower.includes(targetLower);
    case '大于':
    case '>':
      if (fv.numeric !== undefined && !Number.isNaN(targetNum)) return fv.numeric > targetNum;
      return fv.display > target;
    case '大于等于':
    case '>=':
      if (fv.numeric !== undefined && !Number.isNaN(targetNum)) return fv.numeric >= targetNum;
      return fv.display >= target;
    case '小于':
    case '<':
      if (fv.numeric !== undefined && !Number.isNaN(targetNum)) return fv.numeric < targetNum;
      return fv.display < target;
    case '小于等于':
    case '<=':
      if (fv.numeric !== undefined && !Number.isNaN(targetNum)) return fv.numeric <= targetNum;
      return fv.display <= target;
    default:
      return displayLower.includes(targetLower);
  }
}

export function matchesSessionFilters(row: AppSessionRow, fieldFilters: FieldFilterCondition[], fourTupleFilter: FourTupleFilter | null) {
      // 2. Field filters from top FilterBar (字段过滤)
      for (const cond of fieldFilters) {
        if (!matchCondition(row, cond.field, cond.operator, cond.value)) {
          return false;
        }
      }

      // 3. Four-tuple filter (请求四元组)
      if (fourTupleFilter) {
        const hasTuple =
          fourTupleFilter.srcIp.trim() ||
          fourTupleFilter.srcPort.trim() ||
          fourTupleFilter.dstIp.trim() ||
          fourTupleFilter.dstPort.trim();
        if (hasTuple) {
          const forwardMatch =
            matchIpSpec(row.clientIp, fourTupleFilter.srcIp) &&
            matchPortSpec(row.clientPort, fourTupleFilter.srcPort) &&
            matchIpSpec(row.serverIp, fourTupleFilter.dstIp) &&
            matchPortSpec(row.serverPort, fourTupleFilter.dstPort);

          const reverseMatch =
            fourTupleFilter.bidirectional &&
            matchIpSpec(row.serverIp, fourTupleFilter.srcIp) &&
            matchPortSpec(row.serverPort, fourTupleFilter.srcPort) &&
            matchIpSpec(row.clientIp, fourTupleFilter.dstIp) &&
            matchPortSpec(row.clientPort, fourTupleFilter.dstPort);

          if (!forwardMatch && !reverseMatch) return false;
        }
      }

  return true;
}

export default function SessionAnalysisViews({
  mode,
  protocol = 'HTTP',
  appSessions = [],
  networkSessions = [],
  statusCodeSeries = [],
  statusCodeSummary = [],
  dnsStatusSeries = [],
  dnsStatusSummary = [],
  fieldFilters = [],
  fourTupleFilter = null,
  onClearExternalFilters,
  onSwitchToNetworkSession,
}: SessionAnalysisViewsProps) {
  const isDns = protocol === 'DNS';
  const [chartCollapsed, setChartCollapsed] = useState(false);
  const [precision, setPrecision] = useState<'分钟' | '秒级' | '小时'>('分钟');
  const [precisionOpen, setPrecisionOpen] = useState(false);
  const [viewType, setViewType] = useState<'应用指标视图' | '状态码分布图'>('应用指标视图');
  const [viewOpen, setViewOpen] = useState(false);
  const [statusChartMode, setStatusChartMode] = useState<'line' | 'pie'>('line');
  const [refreshFreq, setRefreshFreq] = useState(false);
  const [showPeak, setShowPeak] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFieldGuide, setShowFieldGuide] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [jumpPageInput, setJumpPageInput] = useState('1');
  const [menuDropdownOpen, setMenuDropdownOpen] = useState(false);

  // 选择KPI & 精确过滤 states (Images 6, 7, 8)
  const [httpKpiKeys, setHttpKpiKeys] = useState<string[]>(DEFAULT_KPI_KEYS);
  const [dnsKpiKeys, setDnsKpiKeys] = useState<string[]>(DNS_DEFAULT_KPI_KEYS);
  const selectedKpiKeys = isDns ? dnsKpiKeys : httpKpiKeys;
  const setSelectedKpiKeys = (keys: string[]) => {
    if (isDns) setDnsKpiKeys(keys);
    else setHttpKpiKeys(keys);
  };

  const [kpiModalOpen, setKpiModalOpen] = useState(false);
  const [exactModalOpen, setExactModalOpen] = useState(false);
  const [exactRelation, setExactRelation] = useState<'or' | 'and'>('or');
  const [exactConditions, setExactConditions] = useState<ExactFilterCondition[]>([]);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2400);
  };

  const kw = filterText.trim().toLowerCase();

  const visibleColumns = useMemo(() => {
    return selectedKpiKeys
      .map((key) => SESSION_KPI_CATALOG.find((item) => item.key === key))
      .filter((item): item is (typeof SESSION_KPI_CATALOG)[number] => Boolean(item));
  }, [selectedKpiKeys]);

  const filteredAppRows = useMemo(() => {
    return appSessions.filter((row) => {
      // 1. Quick inline text filter
      if (kw) {
        const matchesText =
          row.domain.toLowerCase().includes(kw) ||
          row.url.toLowerCase().includes(kw) ||
          row.clientIp.includes(kw) ||
          row.serverIp.includes(kw) ||
          row.linkName.toLowerCase().includes(kw);
        if (!matchesText) return false;
      }

      if (!matchesSessionFilters(row, fieldFilters, fourTupleFilter)) return false;

      // 4. Exact filter modal conditions (精确过滤 OR / AND)
      if (exactConditions.length > 0) {
        if (exactRelation === 'and') {
          const ok = exactConditions.every((c) => matchCondition(row, c.field, c.operator, c.value));
          if (!ok) return false;
        } else {
          const ok = exactConditions.some((c) => matchCondition(row, c.field, c.operator, c.value));
          if (!ok) return false;
        }
      }

      return true;
    });
  }, [appSessions, kw, fieldFilters, fourTupleFilter, exactConditions, exactRelation]);

  const filteredNetRows = useMemo(() => {
    if (!kw) return networkSessions;
    return networkSessions.filter(
      (r) =>
        r.clientIp.includes(kw) ||
        r.serverIp.includes(kw) ||
        r.linkName.toLowerCase().includes(kw) ||
        String(r.clientPort).includes(kw) ||
        String(r.serverPort).includes(kw)
    );
  }, [networkSessions, kw]);

  const currentIds =
    mode === 'app-session' ? filteredAppRows.map((r) => r.id) : filteredNetRows.map((r) => r.id);
  const allChecked = currentIds.length > 0 && currentIds.every((id) => selectedIds.includes(id));

  const toggleAll = () => {
    if (allChecked) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentIds);
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const hasActiveFilter =
    Boolean(kw) ||
    fieldFilters.length > 0 ||
    exactConditions.length > 0 ||
    Boolean(
      fourTupleFilter &&
        (fourTupleFilter.srcIp ||
          fourTupleFilter.srcPort ||
          fourTupleFilter.dstIp ||
          fourTupleFilter.dstPort)
    );

  const totalCountLabel =
    mode === 'app-session'
      ? hasActiveFilter
        ? filteredAppRows.length
        : isDns
          ? 178224
          : 38491
      : isDns
        ? 135638
        : 22007;
  const totalPages =
    mode === 'app-session'
      ? hasActiveFilter
        ? Math.max(1, Math.ceil(filteredAppRows.length / pageSize))
        : isDns
          ? 1783
          : 385
      : isDns
        ? 1357
        : 221;
  const shownCount = mode === 'app-session' ? filteredAppRows.length : filteredNetRows.length;

  const chartSeries = useMemo(() => {
    const base =
      mode === 'app-session'
        ? isDns
          ? DNS_APP_SESSION_TREND
          : APP_SESSION_TREND
        : isDns
          ? DNS_NETWORK_RATE_TREND
          : NETWORK_SESSION_RATE_TREND;
    const factor = precision === '小时' ? 1.25 : precision === '秒级' ? 0.65 : 1;
    return base.map((p) => ({
      time: p.time,
      value: Number((p.value * factor).toFixed(mode === 'app-session' ? 0 : 2)),
    }));
  }, [mode, isDns, precision]);

  return (
    <div className="space-y-4">
      {/* Top Chart Section */}
      <div className="bg-white">
        {(mode === 'app-session' || (mode === 'network-session' && isDns)) && (
          <div className="flex items-center justify-between pb-2.5">
            {mode === 'app-session' ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setViewOpen((o) => !o)}
                  className={`w-[152px] h-[28px] px-2.5 border rounded-[4px] bg-white flex items-center justify-between text-[12px] text-[#4E5969] cursor-pointer transition-colors ${
                    viewOpen ? 'border-[#2B85FF]' : 'border-[#DCE1EA] hover:border-[#2B85FF]'
                  }`}
                >
                  <span>{viewType}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#86909C] transition-transform ${
                      viewOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {viewOpen && (
                  <div className="absolute left-0 top-[31px] w-[152px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-md py-1 z-30">
                    {(['应用指标视图', '状态码分布图'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          setViewType(v);
                          setViewOpen(false);
                        }}
                        className={`w-full px-3 py-1.5 text-left text-[12px] cursor-pointer ${
                          viewType === v
                            ? 'bg-[#F0F6FF] text-[#2B85FF] font-medium'
                            : 'text-[#4E5969] hover:bg-[#F7F8FA]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-[152px] h-[28px] px-2.5 border border-[#DCE1EA] rounded-[4px] bg-white flex items-center justify-between text-[12px] text-[#4E5969]">
                <span>网络指标视图</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#86909C]" />
              </div>
            )}

            <button
              type="button"
              onClick={() => setChartCollapsed((c) => !c)}
              className="inline-flex items-center gap-1 text-[12px] text-[#4E5969] hover:text-[#2B85FF] cursor-pointer"
            >
              <ChevronsUp
                className={`w-3.5 h-3.5 transition-transform ${chartCollapsed ? 'rotate-180' : ''}`}
              />
              <span>{chartCollapsed ? '展开' : '收起'}</span>
            </button>
          </div>
        )}

        {!chartCollapsed && (
          <div>
            {/* Chart Sub-Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2 text-[12px] text-[#4E5969]">
              <div className="flex items-center gap-3 relative">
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
                            precision === p ? 'bg-[#F0F6FF] text-[#2B85FF]' : 'text-[#4E5969] hover:bg-[#F7F8FA]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {mode === 'app-session' && (
                  <>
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
                  </>
                )}
              </div>

              {mode === 'app-session' && viewType === '状态码分布图' ? (
                /* Image 2: 折线图 | 饼图 switcher */
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStatusChartMode('line')}
                    className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      statusChartMode === 'line'
                        ? 'text-[#2B85FF] font-medium'
                        : 'text-[#4E5969] hover:text-[#2B85FF]'
                    }`}
                  >
                    <LineChart className="w-3.5 h-3.5 text-[#2B85FF]" />
                    <span>折线图</span>
                  </button>
                  <span className="text-[#DCE1EA]">|</span>
                  <button
                    type="button"
                    onClick={() => setStatusChartMode('pie')}
                    className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      statusChartMode === 'pie'
                        ? 'text-[#2B85FF] font-medium'
                        : 'text-[#4E5969] hover:text-[#2B85FF]'
                    }`}
                  >
                    <PieChart className="w-3.5 h-3.5 text-[#2B85FF]" />
                    <span>饼图</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  {mode === 'app-session' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowPeak((p) => !p)}
                        className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          showPeak ? 'text-[#2B85FF] font-medium' : 'hover:text-[#2B85FF]'
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5 text-[#2B85FF]" />
                        <span>峰值</span>
                      </button>
                      <span className="text-[#DCE1EA]">|</span>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      mode === 'app-session'
                        ? setKpiModalOpen(true)
                        : triggerToast('当前展示默认核心趋势指标')
                    }
                    className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#2B85FF]" />
                    <span>自定义指标</span>
                  </button>
                </div>
              )}
            </div>

            {mode === 'app-session' && viewType === '状态码分布图' ? (
              isDns ? (
                <DnsStatusCodePanel
                  series={dnsStatusSeries}
                  summary={dnsStatusSummary}
                  viewMode={statusChartMode === 'line' ? 'line-only' : 'pie-only'}
                />
              ) : (
                <StatusCodeAnalysis
                  series={statusCodeSeries}
                  summary={statusCodeSummary}
                  viewMode={statusChartMode === 'line' ? 'line-only' : 'pie-only'}
                />
              )
            ) : (
              <MetricAreaChart
                title={
                  mode === 'app-session'
                    ? showPeak
                      ? isDns
                        ? '请求数 (峰值 3740)'
                        : '请求数 (峰值 2650)'
                      : '请求数'
                    : isDns
                      ? '速率 (Kbps)'
                      : '速率 (Mbps)'
                }
                unit={mode === 'app-session' ? '个' : isDns ? 'Kbps' : 'Mbps'}
                data={chartSeries}
                strokeColor="#38C100"
                yMax={mode === 'app-session' ? (isDns ? 4000 : 3000) : isDns ? 120 : 25}
                yStep={mode === 'app-session' ? (isDns ? 1000 : 500) : isDns ? 20 : 5}
              />
            )}
          </div>
        )}
      </div>

      {/* Bottom Session Table Section */}
      <div className="bg-white pt-1">
        {/* Section Tab Bar + 字段说明 */}
        <div className="border-b border-[#EAEDF3] flex items-center justify-between pb-0 mb-2.5">
          <div className="flex items-center gap-4">
            <span className="relative py-2 text-[13px] font-medium text-[#2B85FF]">
              {mode === 'app-session' ? '应用会话' : '网络会话'}
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2B85FF]" />
            </span>
            {toastMsg && (
              <span className="text-[12px] text-[#2B85FF] bg-[#F0F6FF] px-2.5 py-0.5 rounded-[3px]">
                {toastMsg}
              </span>
            )}
          </div>

          {mode === 'app-session' && (
            <button
              type="button"
              onClick={() => setShowFieldGuide((v) => !v)}
              className="mb-1.5 h-[28px] px-3 bg-[#2B85FF] hover:bg-[#1E75EB] text-white text-[12px] rounded-[4px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>字段说明</span>
            </button>
          )}
        </div>

        {/* Optional Field Guide Drawer */}
        {showFieldGuide && mode === 'app-session' && (
          <div className="mb-3 p-3 bg-[#F7FAFF] border border-[#D4E4FF] rounded-[4px] text-[12px] text-[#4E5969] flex items-start justify-between gap-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-1">
              <span>
                <strong className="text-[#1D2129]">会话开始/结束时间：</strong>微秒级协议事务起止时间戳
              </span>
              <span>
                <strong className="text-[#1D2129]">链路标识：</strong>会话所归属的采集设备与接口链路名称
              </span>
              <span>
                <strong className="text-[#1D2129]">47项KPI指标：</strong>可通过“选择KPI”自定义列展示与精确过滤
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowFieldGuide(false)}
              className="text-[#86909C] hover:text-[#1D2129] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5 text-[12px] text-[#4E5969]">
          <div className="flex flex-wrap items-center gap-3 relative">
            <button
              type="button"
              onClick={() =>
                triggerToast(
                  selectedIds.length
                    ? `已对选中的 ${selectedIds.length} 条会话启动快速解码`
                    : '请先勾选至少一条会话记录进行解码'
                )
              }
              className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2B85FF]" />
              <span>快速解码</span>
            </button>
            <span className="text-[#E5E6EB]">|</span>
            <button
              type="button"
              onClick={() =>
                triggerToast(
                  selectedIds.length
                    ? `正在打包导出 ${selectedIds.length} 条会话 PCAP 数据包`
                    : '正在打包导出当前列表 PCAP 数据包'
                )
              }
              className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#2B85FF]" />
              <span>数据包下载</span>
            </button>
            <span className="text-[#E5E6EB]">|</span>
            <button
              type="button"
              onClick={() =>
                mode === 'app-session' ? setExactModalOpen(true) : setFilterOpen(true)
              }
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                exactConditions.length > 0
                  ? 'text-[#2B85FF] font-medium'
                  : 'hover:text-[#2B85FF]'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-[#2B85FF]" />
              <span>
                精确过滤
                {exactConditions.length > 0 ? ` (${exactConditions.length})` : ''}
              </span>
            </button>
            <span className="text-[#E5E6EB]">|</span>
            <button
              type="button"
              onClick={() =>
                mode === 'app-session'
                  ? setKpiModalOpen(true)
                  : triggerToast('已应用默认会话 KPI 展示模板')
              }
              className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 text-[#2B85FF]" />
              <span>选择KPI</span>
            </button>

            {mode === 'app-session' && (
              <>
                <span className="text-[#E5E6EB]">|</span>
                <button
                  type="button"
                  onClick={() => onSwitchToNetworkSession?.()}
                  className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5 text-[#2B85FF]" />
                  <span>网络会话</span>
                </button>
                <span className="text-[#E5E6EB]">|</span>
                <button
                  type="button"
                  onClick={() => triggerToast('已关联上下游全息会话链路轨迹')}
                  className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[#2B85FF]" />
                  <span>全息会话关联</span>
                </button>
              </>
            )}

            <span className="text-[#E5E6EB]">|</span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuDropdownOpen((o) => !o)}
                className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#2B85FF]" />
                <span>菜单</span>
                <ChevronDown className="w-3 h-3 text-[#86909C]" />
              </button>
              {menuDropdownOpen && (
                <div className="absolute left-0 top-[24px] w-[148px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-md py-1 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuDropdownOpen(false);
                      triggerToast('已导出当前会话列表 CSV');
                    }}
                    className="w-full px-3 py-1.5 text-left text-[12px] text-[#4E5969] hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    导出会话列表
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuDropdownOpen(false);
                      setSelectedIds([]);
                      setFilterText('');
                      setExactConditions([]);
                      onClearExternalFilters?.();
                    }}
                    className="w-full px-3 py-1.5 text-left text-[12px] text-[#4E5969] hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    清空勾选与过滤
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            className={`h-[26px] px-3 border rounded-[4px] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              filterOpen || filterText
                ? 'border-[#2B85FF] text-[#2B85FF] bg-[#F0F7FF]'
                : 'border-[#DCE1EA] text-[#4E5969] hover:border-[#2B85FF]'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span>过滤</span>
          </button>
        </div>

        {/* Inline Filter Search Input */}
        {filterOpen && (
          <div className="mb-2.5 flex items-center gap-2">
            <div className="relative flex-1 max-w-[380px]">
              <Search className="w-3.5 h-3.5 text-[#86909C] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="输入客户端IP、服务器IP、URL、域名或链路标识过滤..."
                className="w-full h-[28px] pl-8 pr-7 text-[12px] border border-[#DCE1EA] rounded-[4px] focus:outline-none focus:border-[#2B85FF]"
              />
              {filterText && (
                <button
                  type="button"
                  onClick={() => setFilterText('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#86909C] hover:text-[#1D2129] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Exact Filter Summary Pill */}
        {mode === 'app-session' && exactConditions.length > 0 && (
          <div className="mb-2.5 flex flex-wrap items-center gap-2 text-[12px]">
            <span className="text-[#86909C]">
              精确过滤 ({exactRelation === 'and' ? '与' : '或'}):
            </span>
            {exactConditions.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1.5 bg-[#F0F7FF] border border-[#91CAFF] text-[#1D2129] px-2 py-0.5 rounded-[3px]"
              >
                <span>
                  {c.field} {c.operator} {c.value}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExactConditions((prev) => prev.filter((item) => item.id !== c.id))
                  }
                  className="text-[#86909C] hover:text-[#2B85FF] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => setExactConditions([])}
              className="text-[#2B85FF] hover:underline cursor-pointer"
            >
              清除全部
            </button>
          </div>
        )}

        {/* Data Table */}
        <div className="border-t border-b border-[#EAEDF3] overflow-x-auto">
          {mode === 'app-session' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFC] border-b border-[#EAEDF3] text-[12px] text-[#1D2129] font-medium whitespace-nowrap">
                  <th className="py-2.5 px-3 w-[36px]">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      aria-label="全选应用会话"
                      className="rounded border-[#C9CDD4] accent-[#2B85FF] cursor-pointer"
                    />
                  </th>
                  {visibleColumns.map((col) => (
                    <th key={col.key} className="py-2.5 px-3 border-l border-[#F0F2F5] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <span>{col.label}</span>
                        {col.key !== 'linkName' && (
                          <ArrowUpDown className="w-3 h-3 text-[#C9CDD4]" />
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5] text-[12px] whitespace-nowrap">
                {filteredAppRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={visibleColumns.length + 1}
                      className="py-10 text-center text-[#86909C]"
                    >
                      当前筛选条件下暂无应用会话记录
                    </td>
                  </tr>
                ) : (
                  filteredAppRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={`hover:bg-[#F0F7FF] transition-colors ${
                        idx % 2 === 1 ? 'bg-[#FAFBFD]' : 'bg-white'
                      }`}
                    >
                      <td className="py-2 px-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleRow(row.id)}
                          aria-label={`选择会话 ${row.domain}`}
                          className="rounded border-[#C9CDD4] accent-[#2B85FF] cursor-pointer"
                        />
                      </td>
                      {visibleColumns.map((col) => {
                        const val = getSessionFieldValue(row, col.key).display;
                        const isLink = col.key === 'linkName';
                        const isTruncatable =
                          col.key === 'domain' || col.key === 'url' || col.key === 'linkName';
                        return (
                          <td
                            key={col.key}
                            title={isTruncatable ? val : undefined}
                            className={`py-2 px-3 ${
                              isLink ? 'text-[#1D2129] max-w-[210px]' : 'font-mono-num text-[#4E5969]'
                            } ${
                              col.key === 'domain'
                                ? 'max-w-[160px] truncate'
                                : col.key === 'url'
                                  ? 'max-w-[180px] truncate'
                                  : isLink
                                    ? 'truncate'
                                    : ''
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFC] border-b border-[#EAEDF3] text-[12px] text-[#1D2129] font-medium whitespace-nowrap">
                  <th className="py-2.5 px-3 w-[36px]">
                    <input
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      aria-label="全选网络会话"
                      className="rounded border-[#C9CDD4] accent-[#2B85FF] cursor-pointer"
                    />
                  </th>
                  {[
                    '客户端IP',
                    '客户端端口',
                    '服务器IP',
                    '服务器端口',
                    '链路标识',
                    '流量',
                    '速率',
                    '数据包数',
                    '平均包长',
                    '零窗口包数',
                    '重传包数',
                    '重传率',
                    'RST包数-客户端',
                    'RST包数-服务器',
                    'SYN包数',
                  ].map((col) => (
                    <th key={col} className="py-2.5 px-3 border-l border-[#F0F2F5] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <span>{col}</span>
                        {col !== '链路标识' && <ArrowUpDown className="w-3 h-3 text-[#C9CDD4]" />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F2F5] text-[12px] whitespace-nowrap">
                {filteredNetRows.length === 0 ? (
                  <tr>
                    <td colSpan={16} className="py-10 text-center text-[#86909C]">
                      当前筛选条件下暂无网络会话记录
                    </td>
                  </tr>
                ) : (
                  filteredNetRows.map((row, idx) => (
                    <tr
                      key={row.id}
                      className={`hover:bg-[#F0F7FF] transition-colors ${
                        idx % 2 === 1 ? 'bg-[#FAFBFD]' : 'bg-white'
                      }`}
                    >
                      <td className="py-2 px-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleRow(row.id)}
                          aria-label={`选择网络会话 ${row.clientIp}`}
                          className="rounded border-[#C9CDD4] accent-[#2B85FF] cursor-pointer"
                        />
                      </td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.clientIp}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.clientPort}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.serverIp}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.serverPort}</td>
                      <td
                        className="py-2 px-3 text-[#1D2129] max-w-[180px] truncate"
                        title={row.linkName}
                      >
                        {row.linkName}
                      </td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">
                        {row.trafficLabel ?? `${row.trafficMB.toFixed(2)}MB`}
                      </td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.rateLabel}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.packets}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">
                        {row.avgPacketLabel}
                      </td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.zeroWindow}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">
                        {row.retransCount}
                      </td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">
                        {row.retransRate.toFixed(2)}%
                      </td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.rstClient}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.rstServer}</td>
                      <td className="py-2 px-3 font-mono-num text-[#4E5969]">{row.synCount}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="py-3 px-2 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#4E5969]">
          <div className="font-mono-num">
            本页记录从{shownCount > 0 ? 1 : 0}到{shownCount}, 总数 {totalCountLabel}条
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="h-[26px] px-2 border border-[#DCE1EA] rounded-[4px] bg-white text-[12px] text-[#4E5969] focus:outline-none focus:border-[#2B85FF]"
            >
              <option value={50}>50条/页</option>
              <option value={100}>100条/页</option>
              <option value={200}>200条/页</option>
            </select>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-[26px] h-[26px] border border-[#DCE1EA] rounded-[4px] flex items-center justify-center hover:border-[#2B85FF] hover:text-[#2B85FF] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {[1, 2, 3, 4, 5, 6]
                .filter((p) => p <= totalPages)
                .map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setCurrentPage(p);
                      setJumpPageInput(String(p));
                    }}
                    className={`w-[26px] h-[26px] rounded-[4px] text-[12px] font-mono-num cursor-pointer transition-colors ${
                      currentPage === p
                        ? 'bg-[#2B85FF] text-white font-medium'
                        : 'border border-transparent hover:border-[#DCE1EA] text-[#4E5969]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              {totalPages > 6 && (
                <>
                  <span className="px-1 text-[#86909C]">...</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage(totalPages);
                      setJumpPageInput(String(totalPages));
                    }}
                    className={`px-1.5 h-[26px] rounded-[4px] text-[12px] font-mono-num cursor-pointer ${
                      currentPage === totalPages
                        ? 'bg-[#2B85FF] text-white font-medium'
                        : 'text-[#4E5969] hover:text-[#2B85FF]'
                    }`}
                  >
                    {totalPages}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-[26px] h-[26px] border border-[#DCE1EA] rounded-[4px] flex items-center justify-center hover:border-[#2B85FF] hover:text-[#2B85FF] cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 ml-1">
              <span>前往</span>
              <input
                type="text"
                value={jumpPageInput}
                onChange={(e) => setJumpPageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const num = parseInt(jumpPageInput, 10);
                    if (!Number.isNaN(num) && num >= 1 && num <= totalPages) {
                      setCurrentPage(num);
                    }
                  }
                }}
                className="w-[42px] h-[26px] px-1.5 text-center border border-[#DCE1EA] rounded-[4px] font-mono-num focus:outline-none focus:border-[#2B85FF]"
              />
              <span>页</span>
            </div>
          </div>
        </div>
      </div>

      {/* 选择KPI Modal (Image 6 & 7) */}
      {kpiModalOpen && (
        <KpiColumnModal
          selectedKeys={selectedKpiKeys}
          onClose={() => setKpiModalOpen(false)}
          onConfirm={(keys) => {
            setSelectedKpiKeys(keys);
            triggerToast(`已更新查询列展示 (${keys.length}个指标)`);
          }}
          onOpenFieldGuide={() => setShowFieldGuide(true)}
        />
      )}

      {/* 精确过滤 Modal (Image 8) */}
      {exactModalOpen && (
        <ExactFilterModal
          relation={exactRelation}
          conditions={exactConditions}
          onClose={() => setExactModalOpen(false)}
          onConfirm={(rel, conds) => {
            setExactRelation(rel);
            setExactConditions(conds);
          }}
        />
      )}
    </div>
  );
}
