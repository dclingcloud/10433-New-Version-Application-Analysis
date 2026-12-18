import TopRankingTable from './TopRankingTable';
import SessionAnalysisViews, { matchesSessionFilters } from './SessionAnalysisViews';
import {
  APP_SESSION_DATA,
  DNS_APP_SESSION_DATA,
  DNS_DOMAIN_METRICS_DATA,
  DNS_NETWORK_SESSION_DATA,
  DnsStatusSeriesPoint,
  DnsStatusSummaryRow,
  doesSessionLinkMatchFilter,
  getAssociatedLinksForApps,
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

  const sessions = activeProtocol === 'DNS' ? DNS_APP_SESSION_DATA : APP_SESSION_DATA;
  const matchesSummary = (row: { url?: string; domain?: string; serverIp: string; app?: string }) => {
    const direct = fieldFilters.filter(c =>
      (row.url !== undefined && ['URL','url'].includes(c.field)) ||
      (row.domain !== undefined && ['域名','domain'].includes(c.field)) ||
      ['服务端IP','服务器IP','serverIp'].includes(c.field));
    const remaining = fieldFilters.filter(c => !direct.includes(c));
    if (direct.length && !row.serverIp.split(',').some(serverIp =>
      matchesSessionFilters({...sessions[0], ...row, serverIp: serverIp.trim()}, direct, null))) return false;
    // Summary rows have no interface column. All bound interfaces cover the full application.
    const bound = getAssociatedLinksForApps(row.app ? [row.app] : selectedApps);
    const covered = !selectedLinks.length || (bound.length > 0 && bound.every(name => selectedLinks.includes(name)));
    if (!remaining.length && !fourTupleFilter && covered) return true;
    return sessions.some(session =>
      (row.url !== undefined ? session.url === row.url : session.domain === row.domain) &&
      (!row.app || row.app === session.app) && matchesApp(session.app) && matchesLink(session.linkName) &&
      matchesSessionFilters(session, remaining, fourTupleFilter));
  };

  if (activeSubTab === 'URL分析') {
    const rows = URL_METRICS_DATA.filter((r) => matchesApp(r.app) && matchesSummary(r));
    return (
      <TopRankingTable
        mode="url"
        urlRows={rows}
        onSelectPrimaryItem={(url) => onDrillDownToAppSession('URL', url)}
      />
    );
  }

  if (activeSubTab === '域名分析') {
    return (
      <TopRankingTable
        mode="dns-domain"
        dnsDomainRows={DNS_DOMAIN_METRICS_DATA.filter(matchesSummary)}
        onSelectPrimaryItem={(domain) => onDrillDownToAppSession('域名', domain)}
      />
    );
  }

  if (activeSubTab === '域名统计') {
    return (
      <TopRankingTable
        mode="domain"
        domainRows={DOMAIN_METRICS_DATA.filter(matchesSummary)}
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
