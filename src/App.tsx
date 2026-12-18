import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import FilterBar from './components/FilterBar';
import KpiCards from './components/KpiCards';
import MetricAreaChart from './components/MetricAreaChart';
import StatusCodeAnalysis from './components/StatusCodeAnalysis';
import DnsAnalysisSection from './components/DnsAnalysisSection';
import SubViews from './components/SubViews';
import {
  AnalysisMode,
  AVAILABLE_APPS,
  buildAnalyticsSeries,
  buildDnsAnalytics,
  buildDnsStatusCodeAnalysis,
  buildStatusCodeAnalysis,
  CATEGORY_PROTOCOL_MAP,
  DATABASE_OPTIONS,
  DnsAnalysisViewOption,
  FieldFilterCondition,
  FilterScheme,
  FourTupleFilter,
  getAppsForSelectedLinks,
  getAssociatedLinksForApps,
  ProtocolTab,
  SidebarModule,
  SUB_TABS_BY_PROTOCOL,
} from './data/analyticsData';

type MetricKey = 'requests' | 'successRate' | 'responseRate' | 'responseTime';

const METRIC_META: {
  key: MetricKey;
  title: string;
  unit: string;
  strokeColor: string;
  yMax: number;
  yStep: number;
}[] = [
  { key: 'requests', title: '请求数', unit: '个', strokeColor: '#3EB5F7', yMax: 3000, yStep: 500 },
  { key: 'successRate', title: '成功率', unit: '%', strokeColor: '#52C41A', yMax: 100, yStep: 20 },
  { key: 'responseRate', title: '响应率', unit: '%', strokeColor: '#F59E0B', yMax: 100, yStep: 20 },
  { key: 'responseTime', title: '平均响应时间', unit: 'ms', strokeColor: '#EC4899', yMax: 4000, yStep: 800 },
];

const ANALYSIS_MODES: AnalysisMode[] = ['指标分析', '状态码分析'];

const DEFAULT_APPS = ['HTTP1'];
const DEFAULT_LINKS = getAssociatedLinksForApps(DEFAULT_APPS);
const SCHEME2_DEFAULT_LINKS: string[] = [];
const SCHEME2_DEFAULT_APPS: string[] = [];

export default function App() {
  const [activeModule, setActiveModule] = useState<SidebarModule>('app-analysis');
  const [filterScheme, setFilterScheme] = useState<FilterScheme>('scheme1');
  const [activeProtocol, setActiveProtocol] = useState<ProtocolTab>('HTTP');
  const [selectedSubProtocol, setSelectedSubProtocol] = useState<string>('');
  const [activeSubTab, setActiveSubTab] = useState<string>('HTTP分析');
  const [timePresetIndex, setTimePresetIndex] = useState<number>(0);

  // Draft & applied filter state (App <-> Link associated)
  const [draftApps, setDraftApps] = useState<string[]>(DEFAULT_APPS);
  const [draftLinks, setDraftLinks] = useState<string[]>(DEFAULT_LINKS);

  const [appliedApps, setAppliedApps] = useState<string[]>(DEFAULT_APPS);
  const [appliedLinks, setAppliedLinks] = useState<string[]>(DEFAULT_LINKS);

  // 应用会话 字段过滤 & 请求四元组 state
  const [fieldFilters, setFieldFilters] = useState<FieldFilterCondition[]>([]);
  const [fourTupleFilter, setFourTupleFilter] = useState<FourTupleFilter | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [highlightedMetric, setHighlightedMetric] = useState<MetricKey | null>(null);
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('指标分析');
  const [dnsAnalysisView, setDnsAnalysisView] = useState<DnsAnalysisViewOption>('应用概览');
  const [analysisMenuOpen, setAnalysisMenuOpen] = useState(false);
  const analysisMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (analysisMenuRef.current && !analysisMenuRef.current.contains(e.target as Node)) {
        setAnalysisMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelectProtocol = (tab: ProtocolTab, subProtocol?: string) => {
    if (tab !== activeProtocol) {
      const apps = tab === 'DNS' ? ['DNS_L7'] : tab === 'HTTP' ? DEFAULT_APPS : [];
      handleChangeApps(apps);
      setFieldFilters([]);
      setFourTupleFilter(null);
    }
    setActiveProtocol(tab);
    let resolvedSub = subProtocol ?? '';
    if (!resolvedSub) {
      if (tab === '数据库') resolvedSub = DATABASE_OPTIONS[0];
      else if (tab === '工控类' || tab === 'IT 类' || tab === '音视频类') {
        resolvedSub = CATEGORY_PROTOCOL_MAP[tab][0];
      }
    }
    setSelectedSubProtocol(resolvedSub);
    const defaultSubTab = resolvedSub ? `${resolvedSub}分析` : SUB_TABS_BY_PROTOCOL[tab][0];
    setActiveSubTab(defaultSubTab);
  };

  const handleChangeFilterScheme = (nextScheme: FilterScheme) => {
    setFilterScheme(nextScheme);
    if (nextScheme === 'scheme2') {
      setDraftLinks(SCHEME2_DEFAULT_LINKS);
      setAppliedLinks(SCHEME2_DEFAULT_LINKS);
      setDraftApps(SCHEME2_DEFAULT_APPS);
      setAppliedApps(SCHEME2_DEFAULT_APPS);
    } else {
      setDraftApps(DEFAULT_APPS);
      setAppliedApps(DEFAULT_APPS);
      setDraftLinks(DEFAULT_LINKS);
      setAppliedLinks(DEFAULT_LINKS);
    }
  };

  const handleChangeApps = (nextApps: string[]) => {
    if (filterScheme === 'scheme2') {
      setDraftApps(nextApps);
      setAppliedApps(nextApps);
      return;
    }
    const nextLinks = getAssociatedLinksForApps(nextApps);
    setDraftApps(nextApps);
    setDraftLinks(nextLinks);
    setAppliedApps(nextApps);
    setAppliedLinks(nextLinks);
  };

  const handleChangeLinks = (nextLinks: string[]) => {
    setDraftLinks(nextLinks);
    setAppliedLinks(nextLinks);
    if (filterScheme === 'scheme2') {
      const allowedApps =
        nextLinks.length > 0 ? getAppsForSelectedLinks(nextLinks) : AVAILABLE_APPS;
      setDraftApps((prev) => prev.filter((app) => allowedApps.includes(app)));
      setAppliedApps((prev) => prev.filter((app) => allowedApps.includes(app)));
    }
  };

  const handleQuery = () => {
    setAppliedApps(draftApps);
    setAppliedLinks(draftLinks);
  };

  const handleReset = () => {
    const resetApps = activeProtocol === 'DNS' ? ['DNS_L7'] : activeProtocol === 'HTTP' ? DEFAULT_APPS : [];
    if (filterScheme === 'scheme2') {
      setDraftLinks(SCHEME2_DEFAULT_LINKS);
      setAppliedLinks(SCHEME2_DEFAULT_LINKS);
      setDraftApps(SCHEME2_DEFAULT_APPS);
      setAppliedApps(SCHEME2_DEFAULT_APPS);
    } else {
      setDraftApps(resetApps);
      setDraftLinks(getAssociatedLinksForApps(resetApps));
      setAppliedApps(resetApps);
      setAppliedLinks(getAssociatedLinksForApps(resetApps));
    }
    setFieldFilters([]);
    setFourTupleFilter(null);
    setTimePresetIndex(0);
    setHighlightedMetric(null);
    setAnalysisMode('指标分析');
    setDnsAnalysisView('应用概览');
  };

  const handleDrillDownToAppSession = (field: 'URL' | '域名', value: string) => {
    setFieldFilters([
      {
        id: `drill-${field}-${Date.now()}`,
        field,
        operator: '=',
        value,
      },
    ]);
    setFourTupleFilter(null);
    setActiveSubTab('应用会话');
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 450);
  };

  const effectiveAppliedApps = useMemo(() => {
    if (filterScheme === 'scheme2' && appliedLinks.length > 0 && appliedApps.length === 0) {
      return getAppsForSelectedLinks(appliedLinks);
    }
    return appliedApps;
  }, [filterScheme, appliedLinks, appliedApps]);

  const { kpi, series } = useMemo(
    () =>
      buildAnalyticsSeries({
        apps: effectiveAppliedApps,
        links: appliedLinks,
        protocol: activeProtocol,
        subProtocol: selectedSubProtocol,
        timePresetIndex,
      }),
    [effectiveAppliedApps, appliedLinks, activeProtocol, selectedSubProtocol, timePresetIndex]
  );

  const statusCodeData = useMemo(
    () =>
      buildStatusCodeAnalysis({
        apps: effectiveAppliedApps,
        links: appliedLinks,
        timePresetIndex,
      }),
    [effectiveAppliedApps, appliedLinks, timePresetIndex]
  );

  const dnsAnalytics = useMemo(
    () =>
      buildDnsAnalytics({
        viewOption: dnsAnalysisView,
        apps: effectiveAppliedApps,
        links: appliedLinks,
        timePresetIndex,
      }),
    [dnsAnalysisView, effectiveAppliedApps, appliedLinks, timePresetIndex]
  );

  const dnsStatusData = useMemo(
    () =>
      buildDnsStatusCodeAnalysis({
        viewOption: dnsAnalysisView,
        timePresetIndex,
        apps: effectiveAppliedApps,
        links: appliedLinks,
      }),
    [dnsAnalysisView, timePresetIndex, effectiveAppliedApps, appliedLinks]
  );

  const isTrendView =
    activeSubTab.endsWith('分析') && activeSubTab !== 'URL分析' && activeSubTab !== '域名分析';

  return (
    <div className="min-h-screen w-full flex bg-[#FFFFFF] text-[#1D2129]">
      {/* Left Navigation Rail */}
      <Sidebar activeModule={activeModule} onSelectModule={setActiveModule} />

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#FFFFFF]">
        {activeModule === 'app-analysis' ? (
          <>
            <TopNav
              activeProtocol={activeProtocol}
              selectedSubProtocol={selectedSubProtocol}
              onSelectProtocol={handleSelectProtocol}
              activeSubTab={activeSubTab}
              onSelectSubTab={setActiveSubTab}
              timePresetIndex={timePresetIndex}
              onSelectTimePreset={setTimePresetIndex}
              onRefresh={handleRefresh}
              isRefreshing={isRefreshing}
              filterScheme={filterScheme}
              onChangeFilterScheme={handleChangeFilterScheme}
            />

            <main className="flex-1 px-4 py-3.5 space-y-4 overflow-y-auto bg-[#FFFFFF]">
              {/* Filter Bar (方案一: 应用 <-> 链路; 方案二: 链路 -> 应用) */}
              <FilterBar protocol={selectedSubProtocol || activeProtocol}
                filterScheme={filterScheme}
                selectedApps={draftApps}
                onChangeApps={handleChangeApps}
                selectedLinks={draftLinks}
                onChangeLinks={handleChangeLinks}
                onQuery={handleQuery}
                onReset={handleReset}
                showFieldFilter={['应用会话','会话追踪','URL分析','域名统计','域名分析'].includes(activeSubTab)}
                fieldFilters={fieldFilters}
                onChangeFieldFilters={setFieldFilters}
                fourTupleFilter={fourTupleFilter}
                onChangeFourTupleFilter={setFourTupleFilter}
              />

              {isTrendView ? (
                <>
                  {/* KPI Cards Row */}
                  <KpiCards
                    kpi={activeProtocol === 'DNS' ? dnsAnalytics.kpi : kpi}
                    highlightedMetric={highlightedMetric}
                    highlightRequestsArrow={
                      activeProtocol === 'DNS' &&
                      (highlightedMetric === null || highlightedMetric === 'requests')
                    }
                    onSelectMetric={(key) => {
                      setAnalysisMode('指标分析');
                      setHighlightedMetric((prev) => (prev === key ? null : key));
                    }}
                  />

                  {activeProtocol === 'DNS' ? (
                    <DnsAnalysisSection
                      viewOption={dnsAnalysisView}
                      onChangeViewOption={setDnsAnalysisView}
                      series={dnsAnalytics.series}
                      statusSeries={dnsStatusData.series}
                      statusSummary={dnsStatusData.summary}
                      highlightedMetric={highlightedMetric}
                    />
                  ) : (
                    <section aria-label={analysisMode} className="pt-1">
                      {/* Analysis Mode Select Box (Image 5 style) */}
                      <div ref={analysisMenuRef} className="relative inline-block mb-4">
                        <button
                          type="button"
                          onClick={() => setAnalysisMenuOpen((o) => !o)}
                          className={`w-[160px] h-[30px] px-3 bg-white border rounded-[4px] flex items-center justify-between text-[12.5px] text-[#4E5969] transition-colors cursor-pointer ${
                            analysisMenuOpen
                              ? 'border-[#2B85FF]'
                              : 'border-[#DCE1EA] hover:border-[#B6C0D0]'
                          }`}
                        >
                          <span>{analysisMode}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-[#86909C] transition-transform duration-150 ${
                              analysisMenuOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {analysisMenuOpen && (
                          <div className="absolute left-0 top-[35px] w-[160px] bg-white border border-[#E5E6EB] rounded-[4px] shadow-lg py-1 z-30">
                            {ANALYSIS_MODES.map((mode) => {
                              const isSelected = analysisMode === mode;
                              return (
                                <button
                                  key={mode}
                                  type="button"
                                  onClick={() => {
                                    setAnalysisMode(mode);
                                    setAnalysisMenuOpen(false);
                                  }}
                                  className={`w-full px-3 py-2 text-left text-[12.5px] transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#F7F8FA] text-[#2B85FF] font-medium'
                                      : 'text-[#4E5969] hover:bg-[#F7F8FA] hover:text-[#1D2129]'
                                  }`}
                                >
                                  {mode}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {analysisMode === '指标分析' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6">
                          {METRIC_META.map((meta) => {
                            const chartData = series.map((pt) => ({
                              time: pt.time,
                              value: pt[meta.key],
                            }));
                            const peak = Math.max(...chartData.map((d) => d.value), 0);
                            let maxVal = meta.yMax;
                            let stepVal = meta.yStep;

                            if (meta.key === 'requests') {
                              maxVal = Math.max(500, Math.ceil(peak / 500) * 500);
                              stepVal = Math.max(100, maxVal / 6);
                            } else if (meta.key === 'responseTime') {
                              maxVal = Math.max(500, Math.ceil(peak / 500) * 500);
                              stepVal = maxVal / 5;
                            }

                            return (
                              <MetricAreaChart
                                key={meta.key}
                                title={meta.title}
                                unit={meta.unit}
                                data={chartData}
                                strokeColor={meta.strokeColor}
                                yMax={maxVal}
                                yStep={stepVal}
                                isHighlighted={highlightedMetric === meta.key}
                              />
                            );
                          })}
                        </div>
                      ) : (
                        <StatusCodeAnalysis
                          series={statusCodeData.series}
                          summary={statusCodeData.summary}
                          protocolLabel={selectedSubProtocol || activeProtocol}
                        />
                      )}
                    </section>
                  )}
                </>
              ) : (
                <SubViews
                  activeProtocol={activeProtocol}
                  activeSubTab={activeSubTab}
                  selectedApps={effectiveAppliedApps}
                  selectedLinks={appliedLinks}
                  statusCodeSeries={statusCodeData.series}
                  statusCodeSummary={statusCodeData.summary}
                  dnsStatusSeries={dnsStatusData.series}
                  dnsStatusSummary={dnsStatusData.summary}
                  fieldFilters={fieldFilters}
                  fourTupleFilter={fourTupleFilter}
                  onClearFieldFilters={() => {
                    setFieldFilters([]);
                    setFourTupleFilter(null);
                  }}
                  onDrillDownToAppSession={handleDrillDownToAppSession}
                  onSwitchSubTab={setActiveSubTab}
                />
              )}
            </main>
          </>
        ) : (
          <div className="flex-1 flex flex-col">
            <header className="h-[46px] px-5 border-b border-[#EAEDF3] flex items-center justify-between bg-white">
              <span className="text-[15px] font-semibold text-[#1D2129]">
                {activeModule === 'search'
                  ? '全局检索'
                  : activeModule === 'reports'
                    ? '报表中心'
                    : activeModule === 'alerts'
                      ? '告警中心'
                      : '系统配置'}
              </span>
              <button
                type="button"
                onClick={() => setActiveModule('app-analysis')}
                className="px-3 py-1.5 text-[12px] font-medium bg-[#2B85FF] hover:bg-[#1E75EB] text-white rounded-[4px] transition-colors cursor-pointer"
              >
                返回应用分析
              </button>
            </header>
            <div className="p-6 flex-1 bg-[#F7F8FA]">
              <div className="bg-white border border-[#EAEDF3] rounded-[6px] p-6 max-w-3xl">
                <h2 className="text-[15px] font-semibold text-[#1D2129] mb-2">
                  {activeModule === 'search'
                    ? '跨协议全链路会话检索'
                    : activeModule === 'reports'
                      ? '定期性能巡检报表'
                      : activeModule === 'alerts'
                        ? '交易响应与成功率告警策略'
                        : '探针采集与应用分组配置'}
                </h2>
                <p className="text-[13px] text-[#4E5969] mb-4">
                  当前已同步监控应用组：HTTP1、HTTP2（默认全部链路，请求数 33,711 个，成功率 92.26%）。
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModule('app-analysis')}
                  className="px-4 py-1.5 text-[12px] font-medium bg-[#F0F6FF] text-[#2B85FF] hover:bg-[#E1EDFF] rounded-[4px] transition-colors cursor-pointer"
                >
                  查看 HTTP 指标分析看板
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
