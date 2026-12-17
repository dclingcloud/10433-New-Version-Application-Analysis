import TopRankingTable from './TopRankingTable';
import SessionAnalysisViews from './SessionAnalysisViews';
import {
  APP_SESSION_DATA,
  DNS_APP_SESSION_DATA,
  DNS_DOMAIN_METRICS_DATA,
  DNS_NETWORK_SESSION_DATA,
  DnsStatusSeriesPoint,
  DnsStatusSummaryRow,
  doesSessionLinkMatchFilter,
  DOMAIN_METRICS_DATA,
  FieldFilterCondition,
  FourTupleFilter,
  NETWORK_SESSION_DATA,
  ProtocolTab,
  StatusCodeSeriesPoint,
  StatusCodeSummaryRow,
  URL_METRICS_DATA,
} from '../data/analyticsData';

interface SubViewsProps {
  activeProtocol: ProtocolTab;
  activeSubTab: string;
  selectedApps: string[];
  selectedLinks: string[];
  statusCodeSeries: StatusCodeSeriesPoint[];
  statusCodeSummary: StatusCodeSummaryRow[];
  dnsStatusSeries: DnsStatusSeriesPoint[];
  dnsStatusSummary: DnsStatusSummaryRow[];
  fieldFilters: FieldFilterCondition[];
  fourTupleFilter: FourTupleFilter | null;
  onClearFieldFilters: () => void;
  onDrillDownToAppSession: (field: 'URL' | '域名', value: string) => void;
  onSwitchSubTab: (sub: string) => void;
}

export default function SubViews({
  activeProtocol,
  activeSubTab,
  selectedApps,
  selectedLinks,
  statusCodeSeries,
  statusCodeSummary,
  dnsStatusSeries,
  dnsStatusSummary,
  fieldFilters,
  fourTupleFilter,
  onClearFieldFilters,
  onDrillDownToAppSession,
  onSwitchSubTab,
}: SubViewsProps) {
  const matchesApp = (appName: string) =>
    selectedApps.length === 0 || selectedApps.includes(appName);

  const matchesLink = (linkName: string) =>
    doesSessionLinkMatchFilter(linkName, selectedLinks);

  if (activeSubTab === 'URL分析') {
    const rows = URL_METRICS_DATA.filter((r) => matchesApp(r.app));
    return (
      <TopRankingTable
        mode="url"
        urlRows={rows.length > 0 ? rows : URL_METRICS_DATA}
        onSelectPrimaryItem={(url) => onDrillDownToAppSession('URL', url)}
      />
    );
  }

  if (activeSubTab === '域名分析') {
    return (
      <TopRankingTable
        mode="dns-domain"
        dnsDomainRows={DNS_DOMAIN_METRICS_DATA}
        onSelectPrimaryItem={(domain) => onDrillDownToAppSession('域名', domain)}
      />
    );
  }

  if (activeSubTab === '域名统计') {
    return (
      <TopRankingTable
        mode="domain"
        domainRows={DOMAIN_METRICS_DATA}
        onSelectPrimaryItem={(domain) => onDrillDownToAppSession('域名', domain)}
      />
    );
  }

  if (activeSubTab === '应用会话' || activeSubTab === '会话追踪') {
    const sourceRows = activeProtocol === 'DNS' ? DNS_APP_SESSION_DATA : APP_SESSION_DATA;
    const hasDrillOrFieldFilter = fieldFilters.length > 0 || Boolean(fourTupleFilter);
    const linkFiltered = sourceRows.filter((r) => matchesLink(r.linkName));
    const appAndLinkFiltered = linkFiltered.filter((r) => matchesApp(r.app));
    const baseSessions = hasDrillOrFieldFilter
      ? sourceRows
      : selectedLinks.length > 0
        ? appAndLinkFiltered.length > 0
          ? appAndLinkFiltered
          : linkFiltered
        : appAndLinkFiltered.length > 0
          ? appAndLinkFiltered
          : sourceRows;

    return (
      <SessionAnalysisViews
        mode="app-session"
        protocol={activeProtocol}
        appSessions={baseSessions}
        statusCodeSeries={statusCodeSeries}
        statusCodeSummary={statusCodeSummary}
        dnsStatusSeries={dnsStatusSeries}
        dnsStatusSummary={dnsStatusSummary}
        fieldFilters={fieldFilters}
        fourTupleFilter={fourTupleFilter}
        onClearExternalFilters={onClearFieldFilters}
        onSwitchToNetworkSession={() => onSwitchSubTab('网络会话')}
      />
    );
  }

  // 网络会话 or other protocol detail tabs
  const sourceNet = activeProtocol === 'DNS' ? DNS_NETWORK_SESSION_DATA : NETWORK_SESSION_DATA;
  const filteredNet = sourceNet.filter((r) => matchesLink(r.linkName));
  return (
    <SessionAnalysisViews
      mode="network-session"
      protocol={activeProtocol}
      networkSessions={selectedLinks.length > 0 ? filteredNet : sourceNet}
    />
  );
}
