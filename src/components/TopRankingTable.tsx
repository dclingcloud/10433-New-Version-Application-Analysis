import { useMemo, useState } from 'react';
import {
  AreaChart,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  Download,
  SlidersHorizontal,
} from 'lucide-react';
import { DnsDomainMetricRow, DomainMetricRow, UrlMetricRow } from '../data/analyticsData';

type Mode = 'url' | 'domain' | 'dns-domain';

interface TopRankingTableProps {
  mode: Mode;
  urlRows?: UrlMetricRow[];
  domainRows?: DomainMetricRow[];
  dnsDomainRows?: DnsDomainMetricRow[];
  onSelectPrimaryItem?: (value: string) => void;
}

type SortKey =
  | 'primary'
  | 'serverIp'
  | 'rateKbps'
  | 'trafficMB'
  | 'responses'
  | 'requests'
  | 'code404'
  | 'failRate'
  | 'successRate'
  | 'avgTimeMs';

const HTTP_COLUMNS: { key: SortKey; labelUrl: string; labelDomain: string }[] = [
  { key: 'primary', labelUrl: 'URL', labelDomain: '域名' },
  { key: 'serverIp', labelUrl: '服务器IP', labelDomain: '服务器IP' },
  { key: 'rateKbps', labelUrl: '速率', labelDomain: '速率' },
  { key: 'trafficMB', labelUrl: '流量-服务器', labelDomain: '流量-服务器' },
  { key: 'requests', labelUrl: '请求数', labelDomain: '请求数' },
  { key: 'code404', labelUrl: '返回码404', labelDomain: '返回码404' },
  { key: 'failRate', labelUrl: '失败率', labelDomain: '失败率' },
  { key: 'successRate', labelUrl: '成功率', labelDomain: '成功率' },
  { key: 'avgTimeMs', labelUrl: '平均响应时间', labelDomain: '平均响应时间' },
];

const DNS_COLUMNS: { key: SortKey; label: string }[] = [
  { key: 'primary', label: '域名' },
  { key: 'serverIp', label: '服务器IP' },
  { key: 'trafficMB', label: '流量-服务器' },
  { key: 'rateKbps', label: '速率' },
  { key: 'responses', label: '响应数' },
  { key: 'requests', label: '请求数' },
  { key: 'avgTimeMs', label: '平均响应时间' },
  { key: 'successRate', label: '成功率' },
  { key: 'failRate', label: '失败率' },
  { key: 'code404', label: '成功(0)' },
];

export default function TopRankingTable({
  mode,
  urlRows = [],
  domainRows = [],
  dnsDomainRows = [],
  onSelectPrimaryItem,
}: TopRankingTableProps) {
  const [topN, setTopN] = useState<number>(50);
  const [topMenuOpen, setTopMenuOpen] = useState(false);
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [visibleCols, setVisibleCols] = useState<SortKey[]>([
    'primary',
    'serverIp',
    'rateKbps',
    'trafficMB',
    'responses',
    'requests',
    'code404',
    'failRate',
    'successRate',
    'avgTimeMs',
  ]);
  const [sortKey, setSortKey] = useState<SortKey>('rateKbps');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [activeNotice, setActiveNotice] = useState<string | null>(null);

  const activeColumnMeta = useMemo(() => {
    if (mode === 'dns-domain') {
      return DNS_COLUMNS.map((c) => ({ key: c.key, label: c.label }));
    }
    return HTTP_COLUMNS.map((c) => ({
      key: c.key,
      label: mode === 'url' ? c.labelUrl : c.labelDomain,
    }));
  }, [mode]);

  const normalizedRows = useMemo(() => {
    const base =
      mode === 'url'
        ? urlRows.map((r) => ({
            id: r.id,
            primary: r.url,
            serverIp: r.serverIp,
            rateKbps: r.rateKbps,
            rateLabel: r.rateLabel,
            trafficMB: r.trafficMB,
            trafficLabel: `${r.trafficMB.toFixed(2)}MB`,
            responses: r.requests,
            requests: r.requests,
            code404: r.code404,
            failRate: r.failRate,
            successRate: r.successRate,
            avgTimeMs: r.avgTimeMs,
            avgTimeLabel: r.avgTimeLabel,
          }))
        : mode === 'dns-domain'
          ? dnsDomainRows.map((r) => ({
              id: r.id,
              primary: r.domain,
              serverIp: r.serverIp,
              rateKbps: r.rateBps,
              rateLabel: r.rateLabel,
              trafficMB: r.trafficBytes,
              trafficLabel: r.trafficLabel,
              responses: r.responses,
              requests: r.requests,
              code404: r.successZeroLabel,
              failRate: r.failRate,
              successRate: r.successRate,
              avgTimeMs: r.avgTimeMs,
              avgTimeLabel: r.avgTimeLabel,
            }))
          : domainRows.map((r) => ({
              id: r.id,
              primary: r.domain,
              serverIp: r.serverIp,
              rateKbps: r.rateKbps,
              rateLabel: r.rateLabel,
              trafficMB: r.trafficMB,
              trafficLabel: r.trafficLabel,
              responses: r.requests,
              requests: r.requests,
              code404: r.code404,
              failRate: r.failRate,
              successRate: r.successRate,
              avgTimeMs: r.avgTimeMs,
              avgTimeLabel: r.avgTimeLabel,
            }));

    const sorted = [...base].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      let cmp = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA).localeCompare(String(valB));
      }
      return sortAsc ? cmp : -cmp;
    });

    return sorted.slice(0, topN);
  }, [mode, urlRows, domainRows, dnsDomainRows, sortKey, sortAsc, topN]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  const handleExportCsv = () => {
    const cols = activeColumnMeta.filter((c) => visibleCols.includes(c.key));
    const headers = cols.map((c) => c.label);
    const lines = [headers.join(',')];
    for (const r of normalizedRows) {
      const cells = cols.map((c) => {
        if (c.key === 'rateKbps') return r.rateLabel;
        if (c.key === 'trafficMB') return r.trafficLabel;
        if (c.key === 'failRate') return `${r.failRate.toFixed(2)}%`;
        if (c.key === 'successRate') return `${r.successRate.toFixed(2)}%`;
        if (c.key === 'avgTimeMs') return r.avgTimeLabel;
        return `"${String(r[c.key]).replace(/"/g, '""')}"`;
      });
      lines.push(cells.join(','));
    }
    const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download =
      mode === 'url' ? 'url_analysis.csv' : mode === 'dns-domain' ? 'dns_domain_analysis.csv' : 'domain_stats.csv';
    link.click();
    URL.revokeObjectURL(url);
    setActiveNotice(
      `已导出 ${normalizedRows.length} 条${
        mode === 'url' ? 'URL分析' : mode === 'dns-domain' ? '域名分析' : '域名统计'
      }数据`
    );
    setTimeout(() => setActiveNotice(null), 2600);
  };

  const toggleColumn = (key: SortKey) => {
    if (key === 'primary') return;
    setVisibleCols((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const displayedCols = activeColumnMeta.filter((c) => visibleCols.includes(c.key));

  return (
    <div className="bg-white border border-[#EAEDF3] rounded-[4px]">
      {/* Toolbar */}
      <div className="px-3.5 py-2.5 border-b border-[#EAEDF3] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 relative">
          <span className="text-[12.5px] text-[#4E5969]">Top</span>
          <div className="relative">
            <button
              type="button"
              onClick={() => setTopMenuOpen((o) => !o)}
              className="w-[104px] h-[28px] px-2.5 border border-[#DCE1EA] rounded-[4px] bg-white hover:border-[#2B85FF] flex items-center justify-between text-[12px] text-[#1D2129] cursor-pointer"
            >
              <span className="font-mono-num">{topN}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#86909C]" />
            </button>
            {topMenuOpen && (
              <div className="absolute left-0 top-[31px] w-[104px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-md py-1 z-30">
                {[20, 50, 100].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setTopN(n);
                      setTopMenuOpen(false);
                    }}
                    className={`w-full px-3 py-1.5 text-left text-[12px] font-mono-num cursor-pointer ${
                      topN === n ? 'bg-[#F0F6FF] text-[#2B85FF] font-medium' : 'text-[#4E5969] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
          {activeNotice && (
            <span className="text-[12px] text-[#2B85FF] bg-[#F0F6FF] px-2 py-0.5 rounded-[3px]">
              {activeNotice}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-[12px] text-[#4E5969] relative">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#2B85FF]" />
            <span>导出</span>
          </button>
          <span className="text-[#DCE1EA]">|</span>
          <div className="relative">
            <button
              type="button"
              onClick={() => setColMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#2B85FF]" />
              <span>自定义指标</span>
            </button>
            {colMenuOpen && (
              <div className="absolute right-0 top-[26px] w-[160px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1 z-30">
                {activeColumnMeta.map((col) => {
                  const checked = visibleCols.includes(col.key);
                  return (
                    <button
                      key={col.key}
                      type="button"
                      disabled={col.key === 'primary'}
                      onClick={() => toggleColumn(col.key)}
                      className={`w-full px-3 py-1.5 text-[12px] flex items-center justify-between ${
                        col.key === 'primary'
                          ? 'text-[#86909C] cursor-not-allowed'
                          : 'text-[#4E5969] hover:bg-[#F7F8FA] cursor-pointer'
                      }`}
                    >
                      <span>{col.label}</span>
                      {checked && <Check className="w-3.5 h-3.5 text-[#2B85FF]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dense Sortable Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#FAFAFC] border-b border-[#EAEDF3] text-[12px] text-[#1D2129] font-medium">
              {mode === 'dns-domain' && (
                <th className="py-2.5 px-3 font-medium whitespace-nowrap w-[52px]">操作</th>
              )}
              {displayedCols.map((col, idx) => {
                const isSorted = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    className={`py-2.5 px-3 font-medium whitespace-nowrap ${
                      idx > 0 || mode === 'dns-domain' ? 'border-l border-[#F0F2F5]' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-[#2B85FF] transition-colors cursor-pointer"
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortAsc ? (
                          <ArrowUp className="w-3 h-3 text-[#2B85FF]" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-[#2B85FF]" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3 h-3 text-[#C9CDD4]" />
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F2F5] text-[12px]">
            {normalizedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={displayedCols.length + (mode === 'dns-domain' ? 1 : 0)}
                  className="py-10 text-center text-[#86909C]"
                >
                  当前应用筛选条件下暂无记录
                </td>
              </tr>
            ) : (
              normalizedRows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={`transition-colors hover:bg-[#F0F7FF] ${
                    idx % 2 === 1 ? 'bg-[#FAFBFD]' : 'bg-white'
                  }`}
                >
                  {mode === 'dns-domain' && (
                    <td className="py-2 px-3">
                      <button
                        type="button"
                        title={`查看 ${row.primary} 会话趋势`}
                        onClick={() => {
                          if (onSelectPrimaryItem) {
                            onSelectPrimaryItem(row.primary);
                          }
                        }}
                        className="w-6 h-5 rounded-[3px] bg-[#EEF5FF] hover:bg-[#D9EAFF] text-[#2B85FF] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <AreaChart className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                  {displayedCols.map((col) => {
                    if (col.key === 'primary') {
                      return (
                        <td key={col.key} className="py-2 px-3 max-w-[230px]">
                          <button
                            type="button"
                            title={row.primary}
                            onClick={() => {
                              if (onSelectPrimaryItem) {
                                onSelectPrimaryItem(row.primary);
                              } else {
                                setActiveNotice(`已选中: ${row.primary}`);
                                setTimeout(() => setActiveNotice(null), 2200);
                              }
                            }}
                            className="text-left text-[#2B85FF] hover:underline truncate block max-w-full font-mono-num cursor-pointer"
                          >
                            {row.primary}
                          </button>
                        </td>
                      );
                    }
                    if (col.key === 'serverIp') {
                      return (
                        <td
                          key={col.key}
                          title={row.serverIp}
                          className="py-2 px-3 max-w-[170px] truncate text-[#4E5969] font-mono-num"
                        >
                          {row.serverIp}
                        </td>
                      );
                    }
                    if (col.key === 'trafficMB') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.trafficLabel}
                        </td>
                      );
                    }
                    if (col.key === 'rateKbps') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.rateLabel}
                        </td>
                      );
                    }
                    if (col.key === 'responses') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.responses}
                        </td>
                      );
                    }
                    if (col.key === 'requests') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.requests}
                        </td>
                      );
                    }
                    if (col.key === 'avgTimeMs') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.avgTimeLabel}
                        </td>
                      );
                    }
                    if (col.key === 'successRate') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.successRate.toFixed(2)}%
                        </td>
                      );
                    }
                    if (col.key === 'failRate') {
                      return (
                        <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                          {row.failRate.toFixed(2)}%
                        </td>
                      );
                    }
                    return (
                      <td key={col.key} className="py-2 px-3 whitespace-nowrap text-[#4E5969] font-mono-num">
                        {row.code404}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
