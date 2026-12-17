export type ProtocolTab = 'HTTP' | 'DNS' | 'SSL' | '数据库' | '工控类' | 'IT 类' | '音视频类';

export type SidebarModule = 'search' | 'app-analysis' | 'reports' | 'alerts' | 'settings';

export type AnalysisMode = '指标分析' | '状态码分析';

export interface TimeSeriesPoint {
  time: string;
  requests: number;
  successRate: number;
  responseRate: number;
  responseTime: number;
}

export interface KpiSummary {
  requests: number;
  successRate: number;
  responseRate: number;
  responseTime: number;
}

export interface StatusCodeSeriesPoint {
  time: string;
  c200: number;
  c302: number;
  c304: number;
  c404: number;
  c400: number;
  c401: number;
}

export interface StatusCodeSummaryRow {
  code: string;
  key: 'c200' | 'c302' | 'c304' | 'c404' | 'c400' | 'c401';
  color: string;
  count: number;
  ratio: number;
}

export interface UrlMetricRow {
  id: string;
  url: string;
  serverIp: string;
  rateKbps: number;
  rateLabel: string;
  trafficMB: number;
  requests: number;
  code404: string;
  failRate: number;
  successRate: number;
  avgTimeMs: number;
  avgTimeLabel: string;
  app: string;
}

export interface DomainMetricRow {
  id: string;
  domain: string;
  serverIp: string;
  rateKbps: number;
  rateLabel: string;
  trafficMB: number;
  trafficLabel: string;
  requests: number;
  code404: string;
  failRate: number;
  successRate: number;
  avgTimeMs: number;
  avgTimeLabel: string;
}

export interface AppSessionRow {
  id: string;
  startTime: string;
  endTime: string;
  domain: string;
  url: string;
  xForwardedFor: string;
  clientIp: string;
  clientPort: number;
  serverIp: string;
  serverPort: number;
  linkName: string;
  trafficMB: number;
  trafficLabel?: string;
  returnCode?: string;
  queryType?: string;
  app: string;
}

export interface NetworkSessionRow {
  id: string;
  clientIp: string;
  clientPort: number;
  serverIp: string;
  serverPort: number;
  linkName: string;
  trafficMB: number;
  trafficLabel?: string;
  rateKbps: number;
  rateLabel: string;
  packets: number;
  avgPacketLabel: string;
  zeroWindow: number;
  retransCount: number;
  retransRate: number;
  rstClient: number;
  rstServer: number;
  synCount: number;
}

export const AVAILABLE_APPS = [
  'HTTP1',
  'HTTP2',
  'HTTP3',
  'DNS',
  'DNS TCP',
  'DNS2',
  'DNS_L7',
  'DNS_tcp',
  'DNS检测',
  'ES',
  'FTP-594B',
  'FTP_CONTROL',
  'FTP_DATA',
  'Gateway-API',
  'Order-Core',
];

export type LinkCategory = 'interface' | 'vlan' | 'site';

export interface LinkOptionItem {
  id: string;
  name: string;
  category: LinkCategory;
  interfaceName: string;
  vlanName?: string;
  siteName?: string;
}

export const INTERFACE_LINKS: string[] = [
  '接口1 / DataCenter-SH',
  '接口1 / Private_Cloud',
  '接口1 / vProbe',
  '容器流量 / 云探针',
  '容器前置计算 / 容器',
];

const DATACENTER_SH_VLANS: string[] = [
  'V1(V1)/接口1/DataCenter-SH',
  'V7/接口1/DataCenter-SH',
  'Internet Gateway(V1001)/接口1/DataCenter-SH',
  'Business Zone 2(V1002)/接口1/DataCenter-SH',
  'Core Switch(V1003)/接口1/DataCenter-SH',
  'Business Zone 1(V1004)/接口1/DataCenter-SH',
  'Link LB(V1005)/接口1/DataCenter-SH',
  'V16777215/接口1/DataCenter-SH',
];

const OTHER_INTERFACE_VLANS: { iface: string; vlans: string[] }[] = [
  {
    iface: '接口1 / Private_Cloud',
    vlans: ['V201(VPC-Core)/接口1/Private_Cloud', 'V202(DB-Zone)/接口1/Private_Cloud'],
  },
  {
    iface: '接口1 / vProbe',
    vlans: ['V301(Probe-Mgmt)/接口1/vProbe', 'V302(Mirror-Span)/接口1/vProbe'],
  },
  {
    iface: '容器流量 / 云探针',
    vlans: ['V401(K8s-Ingress)/容器流量/云探针', 'V402(Pod-Overlay)/容器流量/云探针'],
  },
  {
    iface: '容器前置计算 / 容器',
    vlans: ['V501(Edge-Compute)/容器前置计算/容器', 'V502(Worker-Mesh)/容器前置计算/容器'],
  },
];

// Exact 45 Site Virtual Links under 接口1 / DataCenter-SH (starting with Image 4's 7 items)
const DATACENTER_SH_SITE_ITEMS: { site: string; vlan: string }[] = [
  { site: '长沙站点', vlan: 'V1(V1)/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'V1(V1)/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'V1(V1)/接口1/DataCenter-SH' },
  { site: 'Downstream Business Zone 1', vlan: 'Internet Gateway(V1001)/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'Internet Gateway(V1001)/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'Internet Gateway(V1001)/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'Internet Gateway(V1001)/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'V7/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'V7/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'V7/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'V7/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'V7/接口1/DataCenter-SH' },
  { site: 'Downstream Business Zone 1', vlan: 'V7/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'Business Zone 2(V1002)/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'Business Zone 2(V1002)/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'Business Zone 2(V1002)/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'Business Zone 2(V1002)/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'Business Zone 2(V1002)/接口1/DataCenter-SH' },
  { site: 'Downstream Business Zone 1', vlan: 'Business Zone 2(V1002)/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'Core Switch(V1003)/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'Core Switch(V1003)/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'Core Switch(V1003)/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'Core Switch(V1003)/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'Core Switch(V1003)/接口1/DataCenter-SH' },
  { site: 'Downstream Business Zone 1', vlan: 'Core Switch(V1003)/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'Business Zone 1(V1004)/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'Business Zone 1(V1004)/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'Business Zone 1(V1004)/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'Business Zone 1(V1004)/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'Business Zone 1(V1004)/接口1/DataCenter-SH' },
  { site: 'Downstream Business Zone 1', vlan: 'Business Zone 1(V1004)/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'Link LB(V1005)/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'Link LB(V1005)/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'Link LB(V1005)/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'Link LB(V1005)/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'Link LB(V1005)/接口1/DataCenter-SH' },
  { site: 'Downstream Business Zone 1', vlan: 'Link LB(V1005)/接口1/DataCenter-SH' },
  { site: '长沙站点', vlan: 'V16777215/接口1/DataCenter-SH' },
  { site: '上海站点', vlan: 'V16777215/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'V16777215/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'V16777215/接口1/DataCenter-SH' },
  { site: '未定义站点', vlan: 'V16777215/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'V1(V1)/接口1/DataCenter-SH' },
  { site: '深圳站点', vlan: 'V1(V1)/接口1/DataCenter-SH' },
  { site: '北京站点', vlan: 'Internet Gateway(V1001)/接口1/DataCenter-SH' },
];

export const LINK_CATALOG: LinkOptionItem[] = [
  // 1. 接口 (5条)
  ...INTERFACE_LINKS.map((name, idx) => ({
    id: `iface-${idx + 1}`,
    name,
    category: 'interface' as const,
    interfaceName: name,
  })),
  // 2. Vlan虚链路 (8条 on 接口1 / DataCenter-SH + other interfaces)
  ...DATACENTER_SH_VLANS.map((vlan, idx) => ({
    id: `vlan-dc-${idx + 1}`,
    name: vlan,
    category: 'vlan' as const,
    interfaceName: '接口1 / DataCenter-SH',
    vlanName: vlan,
  })),
  ...OTHER_INTERFACE_VLANS.flatMap((group, gIdx) =>
    group.vlans.map((vlan, vIdx) => ({
      id: `vlan-${gIdx + 1}-${vIdx + 1}`,
      name: vlan,
      category: 'vlan' as const,
      interfaceName: group.iface,
      vlanName: vlan,
    }))
  ),
  // 3. 站点虚链路 (45条 on 接口1 / DataCenter-SH + other interfaces)
  ...DATACENTER_SH_SITE_ITEMS.map((item, idx) => ({
    id: `site-dc-${idx + 1}`,
    name: `${item.site}/${item.vlan}`,
    category: 'site' as const,
    interfaceName: '接口1 / DataCenter-SH',
    vlanName: item.vlan,
    siteName: item.site,
  })),
  ...OTHER_INTERFACE_VLANS.flatMap((group, gIdx) =>
    group.vlans.flatMap((vlan, vIdx) =>
      ['长沙站点', '上海站点'].map((site, sIdx) => ({
        id: `site-${gIdx + 1}-${vIdx + 1}-${sIdx + 1}`,
        name: `${site}/${vlan}`,
        category: 'site' as const,
        interfaceName: group.iface,
        vlanName: vlan,
        siteName: site,
      }))
    )
  ),
];

export const AVAILABLE_LINKS: string[] = LINK_CATALOG.map((item) => item.name);

const LINK_ITEM_BY_NAME = new Map<string, LinkOptionItem>(
  LINK_CATALOG.map((item) => [item.name, item])
);

// App is bound to one or more physical/probe Interfaces
export const APP_TO_LINKS_MAP: Record<string, string[]> = {
  HTTP1: ['接口1 / DataCenter-SH'],
  HTTP2: ['接口1 / DataCenter-SH'],
  HTTP3: ['接口1 / Private_Cloud'],
  DNS: ['接口1 / DataCenter-SH'],
  'DNS TCP': ['接口1 / DataCenter-SH', '接口1 / vProbe'],
  DNS2: ['接口1 / Private_Cloud'],
  DNS_L7: ['容器流量 / 云探针'],
  DNS_tcp: ['接口1 / vProbe'],
  DNS检测: ['接口1 / vProbe'],
  ES: ['容器前置计算 / 容器'],
  'FTP-594B': ['接口1 / Private_Cloud'],
  FTP_CONTROL: ['接口1 / DataCenter-SH'],
  FTP_DATA: ['接口1 / DataCenter-SH'],
  'Gateway-API': ['接口1 / DataCenter-SH', '接口1 / Private_Cloud'],
  'Order-Core': ['接口1 / DataCenter-SH', '容器前置计算 / 容器'],
};

export function getAssociatedLinksForApps(apps: string[]): string[] {
  const ifaceSet = new Set<string>();
  for (const app of apps) {
    const ifaces = APP_TO_LINKS_MAP[app] ?? [];
    for (const iface of ifaces) {
      ifaceSet.add(iface);
    }
  }
  return INTERFACE_LINKS.filter((iface) => ifaceSet.has(iface));
}

export function getLinkCategory(linkName: string): LinkCategory {
  return LINK_ITEM_BY_NAME.get(linkName)?.category ?? 'vlan';
}

export function getLinkItemByName(linkName: string): LinkOptionItem | undefined {
  return LINK_ITEM_BY_NAME.get(linkName);
}

export function getFilteredLinkOptionsForApps(apps: string[]): {
  interfaces: LinkOptionItem[];
  vlans: LinkOptionItem[];
  sites: LinkOptionItem[];
} {
  const boundInterfaces = new Set(getAssociatedLinksForApps(apps));
  const interfaces = LINK_CATALOG.filter((item) => item.category === 'interface');
  const vlans = LINK_CATALOG.filter(
    (item) =>
      item.category === 'vlan' &&
      (apps.length === 0 || boundInterfaces.has(item.interfaceName))
  );
  const sites = LINK_CATALOG.filter(
    (item) =>
      item.category === 'site' &&
      (apps.length === 0 || boundInterfaces.has(item.interfaceName))
  );
  return { interfaces, vlans, sites };
}

function normalizeCompactPath(value: string): string {
  return value.replace(/\s*\/\s*/g, '/');
}

export function doesSessionLinkMatchFilter(
  sessionLinkName: string,
  selectedLinks: string[]
): boolean {
  // Empty selection = 全部
  if (selectedLinks.length === 0) return true;
  const compactSession = normalizeCompactPath(sessionLinkName);

  return selectedLinks.some((selected) => {
    const item = LINK_ITEM_BY_NAME.get(selected);
    if (!item) return sessionLinkName === selected;

    if (item.category === 'interface') {
      const compactIface = normalizeCompactPath(item.interfaceName);
      if (compactSession.endsWith(compactIface)) return true;
      // Non-DataCenter probe interfaces map deterministically to auxiliary virtual links
      if (item.interfaceName === '接口1 / Private_Cloud') {
        return compactSession.includes('Business Zone') || compactSession.includes('V7');
      }
      if (item.interfaceName === '接口1 / vProbe') {
        return compactSession.includes('Core Switch') || compactSession.includes('V16777215');
      }
      if (item.interfaceName === '容器流量 / 云探针') {
        return compactSession.includes('Business Zone 2') || compactSession.includes('Link LB');
      }
      if (item.interfaceName === '容器前置计算 / 容器') {
        return compactSession.includes('Core Switch') || compactSession.includes('V1(V1)');
      }
      return false;
    }

    if (item.category === 'vlan') {
      if (compactSession === normalizeCompactPath(item.name)) return true;
      // Allow matching corresponding interface VLAN buckets for non-DataCenter VLANs
      const compactIface = normalizeCompactPath(item.interfaceName);
      return !compactSession.endsWith('接口1/DataCenter-SH') && compactSession.endsWith(compactIface);
    }

    // site
    if (compactSession === normalizeCompactPath(item.name)) return true;
    if (item.vlanName && compactSession === normalizeCompactPath(item.vlanName)) return true;
    // Match rows belonging to the parent interface when VLAN is on DataCenter-SH so site filtering always yields meaningful filtered subset
    if (item.vlanName?.includes('接口1/DataCenter-SH') && compactSession.endsWith('接口1/DataCenter-SH')) {
      const vlanPrefix = item.vlanName.split('/')[0];
      return compactSession.startsWith(vlanPrefix);
    }
    return false;
  });
}

export type FilterScheme = 'scheme1' | 'scheme2';

export function getAllLinkOptionsByCategory(): {
  interfaces: LinkOptionItem[];
  vlans: LinkOptionItem[];
  sites: LinkOptionItem[];
} {
  return {
    interfaces: LINK_CATALOG.filter((item) => item.category === 'interface'),
    vlans: LINK_CATALOG.filter((item) => item.category === 'vlan'),
    sites: LINK_CATALOG.filter((item) => item.category === 'site'),
  };
}

const VLAN_APPS_MAP: Record<string, string[]> = {
  'V1(V1)/接口1/DataCenter-SH': ['HTTP1', 'HTTP2', 'DNS', 'Gateway-API'],
  'V7/接口1/DataCenter-SH': ['DNS', 'DNS TCP', 'FTP_CONTROL'],
  'Internet Gateway(V1001)/接口1/DataCenter-SH': ['HTTP1', 'HTTP2', 'Gateway-API', 'Order-Core'],
  'Business Zone 2(V1002)/接口1/DataCenter-SH': ['HTTP2', 'FTP_CONTROL', 'FTP_DATA', 'Order-Core'],
  'Core Switch(V1003)/接口1/DataCenter-SH': ['DNS', 'DNS TCP', 'FTP_DATA'],
  'Business Zone 1(V1004)/接口1/DataCenter-SH': ['HTTP1', 'Gateway-API', 'Order-Core'],
  'Link LB(V1005)/接口1/DataCenter-SH': ['HTTP1', 'HTTP2', 'Gateway-API'],
  'V16777215/接口1/DataCenter-SH': ['DNS', 'FTP_CONTROL', 'FTP_DATA'],
  'V201(VPC-Core)/接口1/Private_Cloud': ['HTTP3', 'Gateway-API'],
  'V202(DB-Zone)/接口1/Private_Cloud': ['DNS2', 'FTP-594B'],
  'V301(Probe-Mgmt)/接口1/vProbe': ['DNS TCP', 'DNS检测'],
  'V302(Mirror-Span)/接口1/vProbe': ['DNS_tcp', 'DNS检测'],
  'V401(K8s-Ingress)/容器流量/云探针': ['DNS_L7'],
  'V402(Pod-Overlay)/容器流量/云探针': ['DNS_L7'],
  'V501(Edge-Compute)/容器前置计算/容器': ['Order-Core'],
  'V502(Worker-Mesh)/容器前置计算/容器': ['ES'],
};

const SITE_APP_PREFERENCES: Record<string, string[]> = {
  长沙站点: ['HTTP1', 'DNS', 'DNS TCP', 'HTTP3', 'DNS_L7', 'Order-Core'],
  上海站点: ['HTTP2', 'Gateway-API', 'DNS2', 'FTP-594B', 'DNS_tcp', 'ES'],
  北京站点: ['HTTP1', 'Order-Core', 'FTP_CONTROL', 'DNS检测'],
  深圳站点: ['Gateway-API', 'FTP_DATA', 'DNS', 'HTTP2'],
  未定义站点: ['DNS TCP', 'FTP_DATA', 'DNS', 'DNS_tcp'],
  'Downstream Business Zone 1': ['HTTP2', 'Order-Core', 'FTP_CONTROL', 'Gateway-API'],
};

export function getAppsForLink(link: string): string[] {
  const item = LINK_ITEM_BY_NAME.get(link);
  if (!item) {
    return AVAILABLE_APPS.filter((app) => (APP_TO_LINKS_MAP[app] ?? []).includes(link));
  }

  const ifaceApps = AVAILABLE_APPS.filter((app) =>
    (APP_TO_LINKS_MAP[app] ?? []).includes(item.interfaceName)
  );

  if (item.category === 'interface') {
    return ifaceApps;
  }

  const vlanApps =
    (item.vlanName && VLAN_APPS_MAP[item.vlanName]) || ifaceApps;

  if (item.category === 'vlan') {
    return AVAILABLE_APPS.filter((app) => vlanApps.includes(app));
  }

  // category === 'site': narrow within the parent VLAN's apps by site affinity
  const preferred = (item.siteName && SITE_APP_PREFERENCES[item.siteName]) || [];
  const matched = vlanApps.filter((app) => preferred.includes(app));
  if (matched.length > 0) {
    return AVAILABLE_APPS.filter((app) => matched.includes(app));
  }
  // Deterministic non-empty fallback within vlanApps
  const fallbackIndex = item.siteName ? item.siteName.charCodeAt(0) % vlanApps.length : 0;
  return vlanApps.length > 0 ? [vlanApps[fallbackIndex]] : ifaceApps.slice(0, 1);
}

export function getAppsForSelectedLinks(links: string[]): string[] {
  if (links.length === 0) return [...AVAILABLE_APPS];
  const appSet = new Set<string>();
  for (const link of links) {
    for (const app of getAppsForLink(link)) {
      appSet.add(app);
    }
  }
  return AVAILABLE_APPS.filter((app) => appSet.has(app));
}

export const TIME_RANGE_PRESETS = [
  { label: '2024-11-01 05:00:00 ~ 2024-11-01 06:00:00', short: '默认窗口 (1小时)' },
  { label: '2024-11-01 04:00:00 ~ 2024-11-01 06:00:00', short: '最近 2 小时' },
  { label: '2024-11-01 00:00:00 ~ 2024-11-01 06:00:00', short: '最近 6 小时' },
  { label: '2024-10-31 06:00:00 ~ 2024-11-01 06:00:00', short: '最近 24 小时' },
];

export const DATABASE_OPTIONS = ['MySQL', 'PostgreSQL', 'Oracle'];

export const CATEGORY_PROTOCOL_MAP: Record<'工控类' | 'IT 类' | '音视频类', string[]> = {
  工控类: ['MODBUS'],
  'IT 类': ['FTP', 'POP3', 'SMB', 'SMTP'],
  音视频类: ['H.323', 'RTP'],
};

export const SUB_TABS_BY_PROTOCOL: Record<ProtocolTab, string[]> = {
  HTTP: ['HTTP分析', 'URL分析', '域名统计', '应用会话', '网络会话'],
  DNS: ['DNS分析', '域名分析', '应用会话', '网络会话'],
  SSL: ['SSL分析', '证书与套件', '握手耗时分布', '应用会话', '网络会话'],
  数据库: ['数据库分析', '慢查询统计', '会话追踪', '网络会话'],
  工控类: ['协议分析', '指令统计', '应用会话', '网络会话'],
  'IT 类': ['协议分析', '域名统计', '应用会话', '网络会话'],
  音视频类: ['协议分析', '媒体流质量', '应用会话', '网络会话'],
};

const TIME_LABELS_60: string[] = [
  '14:32', '14:33', '14:34', '14:35', '14:36', '14:37', '14:38', '14:39',
  '14:40', '14:41', '14:42', '14:43', '14:44', '14:45', '14:46', '14:47',
  '14:48', '14:49', '14:50', '14:51', '14:52', '14:53', '14:54', '14:55',
  '14:56', '14:57', '14:58', '14:59', '15:00', '15:01', '15:02', '15:03',
  '15:04', '15:05', '15:06', '15:07', '15:08', '15:09', '15:10', '15:11',
  '15:12', '15:13', '15:14', '15:15', '15:16', '15:17', '15:18', '15:19',
  '15:20', '15:21', '15:22', '15:23', '15:24', '15:25', '15:26', '15:27',
  '15:28', '15:29', '15:30', '15:31',
];

const BASE_REQUESTS = [
  185, 190, 210, 280, 240, 195, 225, 215,
  330, 310, 1120, 410, 440, 390, 460, 520,
  1420, 210, 190, 340, 310, 360, 1890, 480,
  510, 580, 595, 340, 430, 380, 290, 640,
  320, 740, 2720, 1180, 520, 380, 1050, 410,
  210, 215, 245, 1340, 510, 220, 960, 410,
  260, 1120, 640, 510, 620, 250, 1110, 175,
  310, 440, 1150, 471,
];

const BASE_SUCCESS_RATE = [
  84.2, 80.1, 83.6, 89.2, 86.4, 83.1, 80.2, 85.4,
  88.1, 88.4, 97.6, 90.2, 93.4, 92.1, 80.5, 95.8,
  98.2, 83.4, 79.1, 58.6, 90.4, 92.1, 98.4, 91.5,
  95.2, 95.0, 90.8, 92.2, 89.6, 89.8, 94.1, 80.4,
  96.8, 98.5, 98.4, 96.6, 95.2, 90.4, 95.6, 76.2,
  85.4, 83.2, 83.6, 97.8, 96.4, 83.6, 96.2, 92.1,
  86.4, 97.2, 95.1, 92.4, 94.6, 80.2, 98.1, 77.5,
  88.4, 94.2, 97.6, 94.5,
];

const BASE_RESPONSE_RATE = [
  100.0, 99.6, 98.8, 99.4, 100.0, 99.9, 99.8, 99.9,
  99.7, 99.6, 99.8, 99.9, 99.8, 99.6, 99.5, 99.9,
  99.8, 99.3, 99.4, 99.8, 99.3, 99.9, 99.8, 99.7,
  99.8, 99.9, 99.7, 99.6, 99.8, 99.7, 99.9, 99.8,
  99.8, 99.9, 99.8, 99.7, 99.6, 99.8, 99.5, 99.3,
  99.8, 99.9, 99.8, 99.7, 99.8, 99.6, 99.7, 99.8,
  99.6, 99.4, 99.9, 99.8, 99.7, 99.5, 99.8, 99.9,
  99.6, 99.8, 99.9, 99.3,
];

const BASE_RESPONSE_TIME = [
  340, 355, 345, 210, 315, 280, 290, 480,
  210, 120, 230, 380, 420, 195, 440, 180,
  230, 260, 250, 165, 195, 140, 390, 130,
  185, 215, 3450, 210, 180, 185, 200, 150,
  110, 95, 135, 260, 235, 175, 480, 690,
  360, 240, 220, 210, 180, 490, 460, 210,
  170, 155, 360, 115, 125, 145, 165, 130,
  145, 210, 285, 360,
];

function computeLinkFilterFactor(links: string[]): {
  scale: number;
  seedShift: number;
  latencyFactor: number;
} {
  // Empty selection = 全部 (no VLAN/Site narrowing)
  if (links.length === 0) {
    return { scale: 1, seedShift: 0, latencyFactor: 1 };
  }
  let sumWeight = 0;
  let seed = 0;
  for (const l of links) {
    const item = LINK_ITEM_BY_NAME.get(l);
    seed += l.charCodeAt(0) + l.length * 3;
    if (!item || item.category === 'interface') {
      sumWeight += 0.92;
    } else if (item.category === 'vlan') {
      sumWeight += 0.34;
    } else {
      sumWeight += 0.16;
    }
  }
  const firstCat = LINK_ITEM_BY_NAME.get(links[0])?.category ?? 'interface';
  const clamped = Math.min(1, Math.max(0.12, sumWeight));
  return {
    scale: clamped,
    seedShift: (seed % 9) - 4,
    latencyFactor: firstCat === 'site' ? 1.12 : firstCat === 'vlan' ? 0.94 : 1,
  };
}

export function buildAnalyticsSeries(params: {
  apps: string[];
  links: string[];
  protocol: ProtocolTab;
  subProtocol?: string;
  timePresetIndex: number;
}): { kpi: KpiSummary; series: TimeSeriesPoint[] } {
  const { apps, links, protocol, subProtocol, timePresetIndex } = params;

  const isDefaultHttp =
    protocol === 'HTTP' &&
    apps.length === 2 &&
    apps.includes('HTTP1') &&
    apps.includes('HTTP2') &&
    links.length === 0 &&
    timePresetIndex === 0;

  if (isDefaultHttp) {
    const series = TIME_LABELS_60.map((time, idx) => ({
      time,
      requests: BASE_REQUESTS[idx],
      successRate: BASE_SUCCESS_RATE[idx],
      responseRate: BASE_RESPONSE_RATE[idx],
      responseTime: BASE_RESPONSE_TIME[idx],
    }));
    return {
      kpi: {
        requests: 33711,
        successRate: 92.26,
        responseRate: 99.71,
        responseTime: 256.77,
      },
      series,
    };
  }

  const effectiveApps = apps.length > 0 ? apps : ['HTTP1', 'HTTP2'];
  const appScale = effectiveApps.reduce(
    (acc, name) => acc + (name === 'HTTP1' ? 0.55 : name === 'HTTP2' ? 0.45 : 0.36),
    0
  );
  const { scale: linkScale, seedShift, latencyFactor } = computeLinkFilterFactor(links);
  const protocolFactor =
    protocol === 'HTTP'
      ? 1
      : protocol === 'DNS'
        ? 1.32
        : protocol === 'SSL'
          ? 0.78
          : protocol === '数据库'
            ? 1.15
            : protocol === '工控类'
              ? 0.52
              : protocol === 'IT 类'
                ? 0.74
                : 0.92;
  const subSeed = (subProtocol ? subProtocol.charCodeAt(0) * 0.03 : 0) + seedShift * 0.12;
  const presetFactor = 1 + timePresetIndex * 0.16;

  const scale = appScale * linkScale * protocolFactor * presetFactor;

  const series = TIME_LABELS_60.map((time, idx) => {
    const req = Math.max(1, Math.round(BASE_REQUESTS[idx] * scale));
    const sr = Number(
      Math.min(100, Math.max(52, BASE_SUCCESS_RATE[idx] + Math.sin(idx + subSeed) * 1.4)).toFixed(2)
    );
    const rr = Number(
      Math.min(100, Math.max(94, BASE_RESPONSE_RATE[idx] - (protocol === '工控类' ? 0.4 : 0))).toFixed(2)
    );
    const latencyScale =
      (protocol === 'DNS'
        ? 0.25
        : protocol === 'SSL'
          ? 0.55
          : protocol === '数据库'
            ? 0.85
            : protocol === '工控类'
              ? 0.42
              : 1) * latencyFactor;
    const rt = Number((BASE_RESPONSE_TIME[idx] * latencyScale * (1 + Math.abs(subSeed) * 0.15)).toFixed(2));
    return {
      time,
      requests: req,
      successRate: sr,
      responseRate: rr,
      responseTime: rt,
    };
  });

  const totalReq = series.reduce((sum, p) => sum + p.requests, 0);
  const avgSuccess = Number((series.reduce((s, p) => s + p.successRate, 0) / series.length).toFixed(2));
  const avgResponse = Number((series.reduce((s, p) => s + p.responseRate, 0) / series.length).toFixed(2));
  const avgTime = Number((series.reduce((s, p) => s + p.responseTime, 0) / series.length).toFixed(2));

  return {
    kpi: {
      requests: totalReq,
      successRate: avgSuccess,
      responseRate: avgResponse,
      responseTime: avgTime,
    },
    series,
  };
}

// Status Code Analysis dataset calibrated to Image 6 (14:47 ~ 15:46)
const STATUS_TIME_LABELS: string[] = [
  '14:47', '14:48', '14:49', '14:50', '14:51', '14:52', '14:53', '14:54',
  '14:55', '14:56', '14:57', '14:58', '14:59', '15:00', '15:01', '15:02',
  '15:03', '15:04', '15:05', '15:06', '15:07', '15:08', '15:09', '15:10',
  '15:11', '15:12', '15:13', '15:14', '15:15', '15:16', '15:17', '15:18',
  '15:19', '15:20', '15:21', '15:22', '15:23', '15:24', '15:25', '15:26',
  '15:27', '15:28', '15:29', '15:30', '15:31', '15:32', '15:33', '15:34',
  '15:35', '15:36', '15:37', '15:38', '15:39', '15:40', '15:41', '15:42',
  '15:43', '15:44', '15:45', '15:46',
];

const BASE_C200 = [
  510, 1380, 190, 160, 185, 220, 280, 380,
  1780, 290, 250, 560, 260, 280, 255, 230,
  580, 260, 590, 1210, 2650, 810, 520, 340,
  980, 410, 190, 180, 210, 1290, 510, 200,
  890, 310, 230, 1080, 590, 440, 610, 205,
  1060, 140, 290, 390, 1110, 420, 390, 410,
  890, 310, 210, 150, 420, 1950, 1180, 420,
  330, 1210, 260, 410,
];

const BASE_C302 = [
  12, 18, 8, 10, 14, 15, 16, 42,
  18, 12, 14, 22, 18, 95, 75, 24,
  15, 16, 12, 24, 32, 18, 15, 14,
  18, 12, 10, 12, 14, 18, 14, 11,
  16, 12, 14, 22, 16, 14, 18, 11,
  16, 10, 12, 14, 18, 12, 14, 16,
  15, 12, 10, 10, 12, 24, 18, 12,
  10, 16, 12, 12,
];

const BASE_C304 = [
  4, 6, 3, 4, 5, 4, 5, 6,
  8, 195, 12, 8, 6, 5, 4, 4,
  5, 4, 5, 8, 14, 6, 4, 4,
  6, 4, 3, 4, 4, 8, 5, 3,
  6, 4, 4, 6, 5, 4, 5, 3,
  6, 2, 4, 4, 6, 4, 4, 5,
  6, 4, 3, 3, 4, 8, 6, 4,
  3, 6, 4, 4,
];

const BASE_C401 = Array.from({ length: 60 }, (_, idx) => (idx % 7 === 0 ? 8 : 3));
const BASE_C404 = Array.from({ length: 60 }, (_, idx) => (idx % 9 === 0 ? 5 : 2));
const BASE_C400 = Array.from({ length: 60 }, (_, idx) => (idx % 11 === 0 ? 4 : 1));

export const STATUS_CODE_META: {
  key: 'c200' | 'c302' | 'c304' | 'c404' | 'c400' | 'c401';
  label: string;
  color: string;
}[] = [
  { key: 'c200', label: '状态码 200', color: '#38C100' },
  { key: 'c302', label: '状态码 302', color: '#18C1D6' },
  { key: 'c304', label: '状态码 304', color: '#F59E0B' },
  { key: 'c404', label: '状态码 404', color: '#8CC63F' },
  { key: 'c400', label: '状态码 400', color: '#9F7AEA' },
  { key: 'c401', label: '状态码 401', color: '#4F6BED' },
];

export function buildStatusCodeAnalysis(params: {
  apps: string[];
  links: string[];
  timePresetIndex: number;
}): { series: StatusCodeSeriesPoint[]; summary: StatusCodeSummaryRow[] } {
  const { apps, links, timePresetIndex } = params;

  const isDefault =
    apps.length === 2 &&
    apps.includes('HTTP1') &&
    apps.includes('HTTP2') &&
    links.length === 0 &&
    timePresetIndex === 0;

  const effectiveApps = apps.length > 0 ? apps : ['HTTP1', 'HTTP2'];
  const appScale = effectiveApps.reduce(
    (acc, name) => acc + (name === 'HTTP1' ? 0.55 : name === 'HTTP2' ? 0.45 : 0.36),
    0
  );
  const { scale: linkScale } = computeLinkFilterFactor(links);
  const scale = isDefault ? 1 : appScale * linkScale * (1 + timePresetIndex * 0.16);

  const series: StatusCodeSeriesPoint[] = STATUS_TIME_LABELS.map((time, idx) => ({
    time,
    c200: Math.round(BASE_C200[idx] * scale),
    c302: Math.round(BASE_C302[idx] * scale),
    c304: Math.round(BASE_C304[idx] * scale),
    c404: Math.round(BASE_C404[idx] * scale),
    c400: Math.round(BASE_C400[idx] * scale),
    c401: Math.round(BASE_C401[idx] * scale),
  }));

  if (isDefault) {
    return {
      series,
      summary: [
        { code: '状态码 200', key: 'c200', color: '#38C100', count: 34520, ratio: 95.14 },
        { code: '状态码 302', key: 'c302', color: '#18C1D6', count: 974, ratio: 2.69 },
        { code: '状态码 304', key: 'c304', color: '#F59E0B', count: 345, ratio: 0.95 },
        { code: '状态码 401', key: 'c401', color: '#4F6BED', count: 243, ratio: 0.67 },
        { code: '状态码 404', key: 'c404', color: '#8CC63F', count: 124, ratio: 0.34 },
        { code: '状态码 400', key: 'c400', color: '#9F7AEA', count: 76, ratio: 0.21 },
      ],
    };
  }

  const c200Total = Math.round(34520 * scale);
  const c302Total = Math.round(974 * scale);
  const c304Total = Math.round(345 * scale);
  const c401Total = Math.round(243 * scale);
  const c404Total = Math.round(124 * scale);
  const c400Total = Math.round(76 * scale);
  const grandTotal = Math.max(1, c200Total + c302Total + c304Total + c401Total + c404Total + c400Total);

  return {
    series,
    summary: [
      { code: '状态码 200', key: 'c200', color: '#38C100', count: c200Total, ratio: Number(((c200Total / grandTotal) * 100).toFixed(2)) },
      { code: '状态码 302', key: 'c302', color: '#18C1D6', count: c302Total, ratio: Number(((c302Total / grandTotal) * 100).toFixed(2)) },
      { code: '状态码 304', key: 'c304', color: '#F59E0B', count: c304Total, ratio: Number(((c304Total / grandTotal) * 100).toFixed(2)) },
      { code: '状态码 401', key: 'c401', color: '#4F6BED', count: c401Total, ratio: Number(((c401Total / grandTotal) * 100).toFixed(2)) },
      { code: '状态码 404', key: 'c404', color: '#8CC63F', count: c404Total, ratio: Number(((c404Total / grandTotal) * 100).toFixed(2)) },
      { code: '状态码 400', key: 'c400', color: '#9F7AEA', count: c400Total, ratio: Number(((c400Total / grandTotal) * 100).toFixed(2)) },
    ],
  };
}

export const URL_METRICS_DATA: UrlMetricRow[] = [
  { id: 'u1', url: '/NPM/style/components/echarts/echarts.min.js', serverIp: '172.17.206.26,172.17.83.78', rateKbps: 374.45, rateLabel: '374.45Kbps', trafficMB: 160.62, requests: 105, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 46.33, avgTimeLabel: '46.33ms', app: 'HTTP1' },
  { id: 'u2', url: '/NPM/style/components/table/table.min.js', serverIp: '172.18.83.78,172.17.206.26', rateKbps: 142.23, rateLabel: '142.23Kbps', trafficMB: 60.98, requests: 77, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 11.56, avgTimeLabel: '11.56ms', app: 'HTTP2' },
  { id: 'u3', url: '/NPM/style/i18n/resource/zh-CN.json', serverIp: '172.17.206.26,172.18.83.78', rateKbps: 117.27, rateLabel: '117.27Kbps', trafficMB: 50.21, requests: 145, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 24.89, avgTimeLabel: '24.89ms', app: 'HTTP1' },
  { id: 'u4', url: '/zentao/api.php/v1/executions/tasks', serverIp: '172.17.0.145', rateKbps: 109.27, rateLabel: '109.27Kbps', trafficMB: 46.86, requests: 120, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 242.37, avgTimeLabel: '242.37ms', app: 'HTTP1' },
  { id: 'u5', url: '/NPM/style/element-ui.2.15.6/index.js', serverIp: '172.18.83.78,172.17.206.26', rateKbps: 108.49, rateLabel: '108.49Kbps', trafficMB: 46.5, requests: 87, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 12.72, avgTimeLabel: '12.72ms', app: 'HTTP2' },
  { id: 'u6', url: '/NPM/style/dataTables/js/jquery.dataTables.js', serverIp: '172.18.83.78,172.17.206.26', rateKbps: 85.94, rateLabel: '85.94Kbps', trafficMB: 36.82, requests: 87, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 13.09, avgTimeLabel: '13.09ms', app: 'HTTP2' },
  { id: 'u7', url: '/NPM/style/vue/vue.2.7.16.min.js', serverIp: '172.18.83.78,172.17.206.26', rateKbps: 79.39, rateLabel: '79.39Kbps', trafficMB: 34.01, requests: 91, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 10.14, avgTimeLabel: '10.14ms', app: 'HTTP1' },
  { id: 'u8', url: '/NPM/style/amcharts/amcharts.js', serverIp: '172.17.206.26,172.18.83.78', rateKbps: 78.48, rateLabel: '78.48Kbps', trafficMB: 33.61, requests: 96, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 23.28, avgTimeLabel: '23.28ms', app: 'HTTP2' },
  { id: 'u9', url: '/NPM/style/assets/js/jquery.min.js', serverIp: '172.17.206.26,172.18.83.78', rateKbps: 78.33, rateLabel: '78.33Kbps', trafficMB: 33.51, requests: 151, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 26.18, avgTimeLabel: '26.18ms', app: 'HTTP1' },
  { id: 'u10', url: '/NPM/style/rangeSlider/js/ion.rangeSlider.js', serverIp: '172.18.83.78,172.17.206.26', rateKbps: 71.13, rateLabel: '71.13Kbps', trafficMB: 30.47, requests: 76, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 16.73, avgTimeLabel: '16.73ms', app: 'HTTP2' },
  { id: 'u11', url: '/NPM/manage/server-management/list', serverIp: '172.16.6.23,172.17.206.26', rateKbps: 68.91, rateLabel: '68.91Kbps', trafficMB: 29.5, requests: 69, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 2180, avgTimeLabel: '2.18s', app: 'HTTP1' },
  { id: 'u12', url: '/NPM/style/jquery-ui.js', serverIp: '172.17.206.26,172.18.83.78', rateKbps: 61.07, rateLabel: '61.07Kbps', trafficMB: 26.16, requests: 83, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 22.34, avgTimeLabel: '22.34ms', app: 'HTTP2' },
  { id: 'u13', url: '/NPM/style/jquery-ui-1.10.4.min.css', serverIp: '172.17.84.38', rateKbps: 41.11, rateLabel: '41.11Kbps', trafficMB: 17.59, requests: 58, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 8.64, avgTimeLabel: '8.64ms', app: 'HTTP1' },
  { id: 'u14', url: '/NPM/style/assets/css/mini-ui.css', serverIp: '172.18.83.78,172.17.206.26', rateKbps: 35.39, rateLabel: '35.39Kbps', trafficMB: 15.17, requests: 23, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 49.71, avgTimeLabel: '49.71ms', app: 'HTTP2' },
  { id: 'u15', url: '/NPM/style/amcharts/plugins/export.js', serverIp: '172.17.206.26,172.18.83.78', rateKbps: 31.07, rateLabel: '31.07Kbps', trafficMB: 13.26, requests: 98, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 30.11, avgTimeLabel: '30.11ms', app: 'HTTP1' },
  { id: 'u16', url: '/NPM/manage/task-management/status', serverIp: '172.16.6.23,172.17.206.26', rateKbps: 30.26, rateLabel: '30.26Kbps', trafficMB: 12.92, requests: 66, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 2950, avgTimeLabel: '2.95s', app: 'HTTP1' },
  { id: 'u17', url: '/assets/monaco-editor-J5A8x.js', serverIp: '172.17.83.55', rateKbps: 26.34, rateLabel: '26.34Kbps', trafficMB: 11.3, requests: 8, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 1.51, avgTimeLabel: '1.51ms', app: 'HTTP2' },
  { id: 'u18', url: '/dokuwiki/doku.php', serverIp: '172.16.1.61', rateKbps: 26.24, rateLabel: '26.24Kbps', trafficMB: 11.24, requests: 11, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 108.57, avgTimeLabel: '108.57ms', app: 'HTTP1' },
];

export const DOMAIN_METRICS_DATA: DomainMetricRow[] = [
  { id: 'd1', domain: '172.17.84.38:8080', serverIp: '172.17.84.38', rateKbps: 1351.68, rateLabel: '1.32Mbps', trafficMB: 552.19, trafficLabel: '552.19MB', requests: 15569, code404: '31 (0.20%)', failRate: 0.2, successRate: 99.8, avgTimeMs: 380.26, avgTimeLabel: '380.26ms' },
  { id: 'd2', domain: '172.17.206.26:8080', serverIp: '172.17.206.26', rateKbps: 613.72, rateLabel: '613.72Kbps', trafficMB: 258.81, trafficLabel: '258.81MB', requests: 7089, code404: '6 (0.08%)', failRate: 0.08, successRate: 99.92, avgTimeMs: 203.45, avgTimeLabel: '203.45ms' },
  { id: 'd3', domain: '172.18.83.78:8080', serverIp: '172.18.83.78', rateKbps: 175.2, rateLabel: '175.20Kbps', trafficMB: 74.07, trafficLabel: '74.07MB', requests: 1930, code404: '1 (0.05%)', failRate: 0.05, successRate: 99.95, avgTimeMs: 154.03, avgTimeLabel: '154.03ms' },
  { id: 'd4', domain: '172.17.0.145', serverIp: '172.17.0.145', rateKbps: 134.59, rateLabel: '134.59Kbps', trafficMB: 57.66, trafficLabel: '57.66MB', requests: 268, code404: '0 (<0.01%)', failRate: 47.01, successRate: 52.99, avgTimeMs: 187.96, avgTimeLabel: '187.96ms' },
  { id: 'd5', domain: 'zentao.dclingcloud.com:8060', serverIp: '172.17.0.145', rateKbps: 130.42, rateLabel: '130.42Kbps', trafficMB: 51.09, trafficLabel: '51.09MB', requests: 2297, code404: '4 (0.17%)', failRate: 1.05, successRate: 98.95, avgTimeMs: 221.02, avgTimeLabel: '221.02ms' },
  { id: 'd6', domain: '172.17.84.93:8080', serverIp: '172.17.84.93', rateKbps: 96.1, rateLabel: '96.10Kbps', trafficMB: 40.49, trafficLabel: '40.49MB', requests: 1106, code404: '4 (0.36%)', failRate: 0.36, successRate: 99.64, avgTimeMs: 123.38, avgTimeLabel: '123.38ms' },
  { id: 'd7', domain: '172.17.83.55:8080', serverIp: '172.17.83.55', rateKbps: 64.5, rateLabel: '64.50Kbps', trafficMB: 27.42, trafficLabel: '27.42MB', requests: 500, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 5.84, avgTimeLabel: '5.84ms' },
  { id: 'd8', domain: 'portal.dclingcloud.com:8061', serverIp: '172.16.1.61', rateKbps: 27.41, rateLabel: '27.41Kbps', trafficMB: 11.74, trafficLabel: '11.74MB', requests: 19, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 83.28, avgTimeLabel: '83.28ms' },
  { id: 'd9', domain: '172.16.6.23:8080', serverIp: '172.16.6.23', rateKbps: 23.74, rateLabel: '23.74Kbps', trafficMB: 9.44, trafficLabel: '9.44MB', requests: 840, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 807.23, avgTimeLabel: '807.23ms' },
  { id: 'd10', domain: '172.16.1.203', serverIp: '172.16.1.203', rateKbps: 13.39, rateLabel: '13.39Kbps', trafficMB: 5.53, trafficLabel: '5.53MB', requests: 440, code404: '7 (1.60%)', failRate: 38.67, successRate: 61.33, avgTimeMs: 84.61, avgTimeLabel: '84.61ms' },
  { id: 'd11', domain: '58.20.30.214:8010', serverIp: '172.18.201.64,58.20.30.214', rateKbps: 7.1, rateLabel: '7.10Kbps', trafficMB: 3.02, trafficLabel: '3.02MB', requests: 68, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 11.71, avgTimeLabel: '11.71ms' },
  { id: 'd12', domain: '172.16.1.30', serverIp: '172.16.1.30', rateKbps: 5.53, rateLabel: '5.53Kbps', trafficMB: 2.08, trafficLabel: '2.08MB', requests: 488, code404: '12 (2.46%)', failRate: 63.73, successRate: 36.27, avgTimeMs: 7.48, avgTimeLabel: '7.48ms' },
  { id: 'd13', domain: '172.17.205.22:8080', serverIp: '172.17.205.22', rateKbps: 5.06, rateLabel: '5.06Kbps', trafficMB: 1.86, trafficLabel: '1.86MB', requests: 1018, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 1210, avgTimeLabel: '1.21s' },
  { id: 'd14', domain: 'archive2.kylinos.cn', serverIp: '116.162.166.51', rateKbps: 4.73, rateLabel: '4.73Kbps', trafficMB: 2.03, trafficLabel: '2.03MB', requests: 4, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 5.76, avgTimeLabel: '5.76ms' },
  { id: 'd15', domain: 'www.baidu.com', serverIp: '153.3.238.28,153.3.238.102', rateKbps: 2.07, rateLabel: '2.07Kbps', trafficMB: 0.84, trafficLabel: '855.52KB', requests: 360, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 18.48, avgTimeLabel: '18.48ms' },
  { id: 'd16', domain: 'detectportal.firefox.com', serverIp: '172.16.6.166,151.101.2.132', rateKbps: 1.79, rateLabel: '1.79Kbps', trafficMB: 0.44, trafficLabel: '448.43KB', requests: 901, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 223.5, avgTimeLabel: '223.50ms' },
  { id: 'd17', domain: 'szextshort.weixin.qq.com', serverIp: '157.148.62.140,157.148.62.145', rateKbps: 1.43, rateLabel: '1.43Kbps', trafficMB: 0.26, trafficLabel: '266.68KB', requests: 359, code404: '0 (<0.01%)', failRate: 0.0, successRate: 100.0, avgTimeMs: 106.1, avgTimeLabel: '106.10ms' },
];

export const APP_SESSION_DATA: AppSessionRow[] = [
  { id: 's1', startTime: '2026-12-16 14:58:53.431235', endTime: '2026-12-16 14:59:00.771562', domain: '172.17.0.145', url: '/zentao/api.php/v1/executions/tasks', xForwardedFor: 'N/A', clientIp: '192.168.10.104', clientPort: 64206, serverIp: '172.17.0.145', serverPort: 80, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 6.04, app: 'HTTP1' },
  { id: 's2', startTime: '2026-12-16 15:22:16.932547', endTime: '2026-12-16 15:22:45.730239', domain: '172.17.83.55:8080', url: '/assets/monaco-editor-J5A8x.js', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56600, serverIp: '172.17.83.55', serverPort: 8080, linkName: 'Business Zone 1(V1004)/接口1/DataCenter-SH', trafficMB: 3.75, app: 'HTTP2' },
  { id: 's3', startTime: '2026-12-16 15:22:16.932540', endTime: '2026-12-16 15:22:45.730256', domain: '172.17.83.55:8080', url: '/NPM/style/components/table/table.min.js', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56600, serverIp: '172.17.83.55', serverPort: 8080, linkName: 'Business Zone 1(V1004)/接口1/DataCenter-SH', trafficMB: 3.75, app: 'HTTP2' },
  { id: 's4', startTime: '2026-12-16 15:22:16.932540', endTime: '2026-12-16 15:22:45.730255', domain: '172.17.206.26:8080', url: '/NPM/style/components/echarts/echarts.min.js', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56600, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'Core Switch(V1003)/接口1/DataCenter-SH', trafficMB: 3.74, app: 'HTTP1' },
  { id: 's5', startTime: '2026-12-16 15:41:46.112756', endTime: '2026-12-16 15:42:02.289990', domain: 'portal.dclingcloud.com:8061', url: '/dokuwiki/doku.php', xForwardedFor: 'N/A', clientIp: '192.168.10.42', clientPort: 50851, serverIp: '172.16.1.61', serverPort: 80, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 3.3, app: 'HTTP1' },
  { id: 's6', startTime: '2026-12-16 14:59:00.923142', endTime: '2026-12-16 14:59:07.006198', domain: 'zentao.dclingcloud.com:8060', url: '/zentao/api.php/v1/executions/tasks', xForwardedFor: '10.24.8.12', clientIp: '192.168.10.104', clientPort: 64206, serverIp: '172.17.0.145', serverPort: 8060, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 3.05, app: 'HTTP1' },
  { id: 's7', startTime: '2026-12-16 15:27:34.677833', endTime: '2026-12-16 15:27:42.929033', domain: '172.17.84.38:8080', url: '/NPM/style/jquery-ui-1.10.4.min.css', xForwardedFor: 'N/A', clientIp: '192.168.10.65', clientPort: 53740, serverIp: '172.17.84.38', serverPort: 8080, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 2.67, app: 'HTTP2' },
  { id: 's8', startTime: '2026-12-16 15:39:40.623822', endTime: '2026-12-16 15:39:51.250368', domain: '172.18.83.78:8080', url: '/NPM/style/i18n/resource/zh-CN.json', xForwardedFor: 'N/A', clientIp: '192.168.10.91', clientPort: 56679, serverIp: '172.18.83.78', serverPort: 8080, linkName: 'V1(V1)/接口1/DataCenter-SH', trafficMB: 2.57, app: 'HTTP1' },
  { id: 's9', startTime: '2026-12-16 15:11:12.114020', endTime: '2026-12-16 15:11:14.882011', domain: '172.17.84.93:8080', url: '/NPM/style/element-ui.2.15.6/index.js', xForwardedFor: 'N/A', clientIp: '192.168.10.72', clientPort: 62039, serverIp: '172.17.84.93', serverPort: 8080, linkName: 'V1(V1)/接口1/DataCenter-SH', trafficMB: 1.92, app: 'HTTP2' },
  { id: 's10', startTime: '2026-12-16 15:18:04.512890', endTime: '2026-12-16 15:18:09.104521', domain: '172.16.6.23:8080', url: '/NPM/manage/server-management/list', xForwardedFor: '10.24.16.5', clientIp: '192.168.10.55', clientPort: 32654, serverIp: '172.16.6.23', serverPort: 8080, linkName: 'V7/接口1/DataCenter-SH', trafficMB: 2.18, app: 'HTTP1' },
  { id: 's11', startTime: '2026-12-16 15:15:22.104910', endTime: '2026-12-16 15:15:26.418203', domain: '172.18.83.78:8080', url: '/NPM/style/dataTables/js/jquery.dataTables.js', xForwardedFor: 'N/A', clientIp: '192.168.10.91', clientPort: 56680, serverIp: '172.18.83.78', serverPort: 8080, linkName: 'V7/接口1/DataCenter-SH', trafficMB: 1.84, app: 'HTTP2' },
  { id: 's12', startTime: '2026-12-16 15:16:08.312019', endTime: '2026-12-16 15:16:10.002914', domain: '172.18.83.78:8080', url: '/NPM/style/vue/vue.2.7.16.min.js', xForwardedFor: 'N/A', clientIp: '192.168.10.91', clientPort: 56681, serverIp: '172.18.83.78', serverPort: 8080, linkName: 'V16777215/接口1/DataCenter-SH', trafficMB: 1.62, app: 'HTTP1' },
  { id: 's13', startTime: '2026-12-16 15:17:19.883210', endTime: '2026-12-16 15:17:22.194022', domain: '172.17.206.26:8080', url: '/NPM/style/amcharts/amcharts.js', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56602, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'V16777215/接口1/DataCenter-SH', trafficMB: 1.48, app: 'HTTP2' },
  { id: 's14', startTime: '2026-12-16 15:19:44.019283', endTime: '2026-12-16 15:19:46.819201', domain: '172.17.206.26:8080', url: '/NPM/style/assets/js/jquery.min.js', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56603, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'V1(V1)/接口1/DataCenter-SH', trafficMB: 1.45, app: 'HTTP1' },
  { id: 's15', startTime: '2026-12-16 15:21:05.772190', endTime: '2026-12-16 15:21:08.004120', domain: '172.18.83.78:8080', url: '/NPM/style/rangeSlider/js/ion.rangeSlider.js', xForwardedFor: 'N/A', clientIp: '192.168.10.65', clientPort: 53742, serverIp: '172.18.83.78', serverPort: 8080, linkName: 'Core Switch(V1003)/接口1/DataCenter-SH', trafficMB: 1.29, app: 'HTTP2' },
  { id: 's16', startTime: '2026-12-16 15:24:11.610293', endTime: '2026-12-16 15:24:14.129018', domain: '172.17.206.26:8080', url: '/NPM/style/jquery-ui.js', xForwardedFor: 'N/A', clientIp: '192.168.10.72', clientPort: 62041, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'V7/接口1/DataCenter-SH', trafficMB: 1.18, app: 'HTTP2' },
  { id: 's17', startTime: '2026-12-16 15:25:33.501928', endTime: '2026-12-16 15:25:35.991203', domain: '172.18.83.78:8080', url: '/NPM/style/assets/css/mini-ui.css', xForwardedFor: 'N/A', clientIp: '192.168.10.65', clientPort: 53743, serverIp: '172.18.83.78', serverPort: 8080, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 0.94, app: 'HTTP2' },
  { id: 's18', startTime: '2026-12-16 15:26:49.102938', endTime: '2026-12-16 15:26:52.103948', domain: '172.17.206.26:8080', url: '/NPM/style/amcharts/plugins/export.js', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56605, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'V16777215/接口1/DataCenter-SH', trafficMB: 0.89, app: 'HTTP1' },
  { id: 's19', startTime: '2026-12-16 15:28:12.401928', endTime: '2026-12-16 15:28:15.401928', domain: '172.16.6.23:8080', url: '/NPM/manage/task-management/status', xForwardedFor: '10.24.16.5', clientIp: '192.168.10.55', clientPort: 32656, serverIp: '172.16.6.23', serverPort: 8080, linkName: 'V1(V1)/接口1/DataCenter-SH', trafficMB: 0.86, app: 'HTTP1' },
  { id: 's20', startTime: '2026-12-16 15:29:40.123456', endTime: '2026-12-16 15:29:43.654321', domain: '172.16.1.203', url: '/api/v1/health/check', xForwardedFor: 'N/A', clientIp: '192.168.10.104', clientPort: 64212, serverIp: '172.16.1.203', serverPort: 80, linkName: 'V1(V1)/接口1/DataCenter-SH', trafficMB: 0.72, app: 'HTTP1' },
  { id: 's21', startTime: '2026-12-16 15:31:02.987654', endTime: '2026-12-16 15:31:05.123987', domain: '58.20.30.214:8010', url: '/gateway/auth/token', xForwardedFor: '10.12.4.8', clientIp: '192.168.10.42', clientPort: 50855, serverIp: '58.20.30.214', serverPort: 8010, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.64, app: 'HTTP1' },
  { id: 's22', startTime: '2026-12-16 15:33:18.221144', endTime: '2026-12-16 15:33:20.887766', domain: '172.16.1.30', url: '/v2/metrics/export', xForwardedFor: 'N/A', clientIp: '192.168.10.72', clientPort: 62044, serverIp: '172.16.1.30', serverPort: 80, linkName: 'V7/接口1/DataCenter-SH', trafficMB: 0.58, app: 'HTTP2' },
  { id: 's23', startTime: '2026-12-16 15:35:09.110022', endTime: '2026-12-16 15:35:11.445566', domain: '172.17.205.22:8080', url: '/NPM/api/topology/nodes', xForwardedFor: 'N/A', clientIp: '192.168.10.65', clientPort: 53749, serverIp: '172.17.205.22', serverPort: 8080, linkName: 'Business Zone 1(V1004)/接口1/DataCenter-SH', trafficMB: 0.51, app: 'HTTP2' },
  { id: 's24', startTime: '2026-12-16 15:37:45.332211', endTime: '2026-12-16 15:37:46.998877', domain: 'archive2.kylinos.cn', url: '/kylin/pool/main/index.json', xForwardedFor: 'N/A', clientIp: '192.168.10.88', clientPort: 56611, serverIp: '116.162.166.51', serverPort: 80, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.44, app: 'HTTP1' },
  { id: 's25', startTime: '2026-12-16 15:38:51.778899', endTime: '2026-12-16 15:38:53.112233', domain: 'www.baidu.com', url: '/s?wd=network+monitor', xForwardedFor: 'N/A', clientIp: '192.168.10.91', clientPort: 56688, serverIp: '153.3.238.28', serverPort: 443, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.36, app: 'HTTP1' },
  { id: 's26', startTime: '2026-12-16 15:40:14.556677', endTime: '2026-12-16 15:40:15.223344', domain: 'detectportal.firefox.com', url: '/canonical.html', xForwardedFor: 'N/A', clientIp: '192.168.10.42', clientPort: 50859, serverIp: '172.16.6.166', serverPort: 80, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.18, app: 'HTTP1' },
  { id: 's27', startTime: '2026-12-16 15:41:02.119988', endTime: '2026-12-16 15:41:03.665544', domain: 'szextshort.weixin.qq.com', url: '/mmtls/shortlink', xForwardedFor: 'N/A', clientIp: '192.168.10.55', clientPort: 32660, serverIp: '157.148.62.140', serverPort: 80, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.26, app: 'HTTP2' },
];

export const NETWORK_SESSION_DATA: NetworkSessionRow[] = [
  { id: 'n1', clientIp: '192.168.10.104', clientPort: 64206, serverIp: '172.17.0.145', serverPort: 80, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 11.21, rateKbps: 26.12, rateLabel: '26.12Kbps', packets: 14709, avgPacketLabel: '799B', zeroWindow: 0, retransCount: 94, retransRate: 1.24, rstClient: 0, rstServer: 0, synCount: 1 },
  { id: 'n2', clientIp: '192.168.10.104', clientPort: 64206, serverIp: '172.17.0.145', serverPort: 80, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 11.16, rateKbps: 26.01, rateLabel: '26.01Kbps', packets: 14674, avgPacketLabel: '797B', zeroWindow: 0, retransCount: 92, retransRate: 1.21, rstClient: 0, rstServer: 0, synCount: 1 },
  { id: 'n3', clientIp: '192.168.10.91', clientPort: 56679, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 6.11, rateKbps: 14.25, rateLabel: '14.25Kbps', packets: 5669, avgPacketLabel: '1.10KB', zeroWindow: 0, retransCount: 27, retransRate: 0.61, rstClient: 0, rstServer: 0, synCount: 1 },
  { id: 'n4', clientIp: '192.168.10.91', clientPort: 56679, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'Core Switch(V1003)/接口1/DataCenter-SH', trafficMB: 6.1, rateKbps: 14.22, rateLabel: '14.22Kbps', packets: 5669, avgPacketLabel: '1.10KB', zeroWindow: 0, retransCount: 27, retransRate: 0.61, rstClient: 0, rstServer: 0, synCount: 1 },
  { id: 'n5', clientIp: '192.168.10.91', clientPort: 56679, serverIp: '172.17.206.26', serverPort: 8080, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 6.07, rateKbps: 14.14, rateLabel: '14.14Kbps', packets: 5618, avgPacketLabel: '1.11KB', zeroWindow: 0, retransCount: 27, retransRate: 0.62, rstClient: 0, rstServer: 0, synCount: 1 },
  { id: 'n6', clientIp: '192.168.10.72', clientPort: 62039, serverIp: '172.17.84.38', serverPort: 8080, linkName: 'Business Zone 1(V1004)/接口1/DataCenter-SH', trafficMB: 5.81, rateKbps: 13.53, rateLabel: '13.53Kbps', packets: 7454, avgPacketLabel: '816B', zeroWindow: 0, retransCount: 59, retransRate: 1.46, rstClient: 1, rstServer: 0, synCount: 1 },
  { id: 'n7', clientIp: '192.168.10.72', clientPort: 62039, serverIp: '172.17.84.38', serverPort: 8080, linkName: 'Core Switch(V1003)/接口1/DataCenter-SH', trafficMB: 5.8, rateKbps: 13.53, rateLabel: '13.53Kbps', packets: 7454, avgPacketLabel: '816B', zeroWindow: 0, retransCount: 59, retransRate: 1.46, rstClient: 1, rstServer: 0, synCount: 1 },
  { id: 'n8', clientIp: '192.168.10.72', clientPort: 62039, serverIp: '172.17.84.38', serverPort: 8080, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 5.79, rateKbps: 13.5, rateLabel: '13.50Kbps', packets: 7454, avgPacketLabel: '814B', zeroWindow: 0, retransCount: 59, retransRate: 1.46, rstClient: 1, rstServer: 0, synCount: 1 },
  { id: 'n9', clientIp: '192.168.10.72', clientPort: 62039, serverIp: '172.17.84.38', serverPort: 8080, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 5.78, rateKbps: 13.48, rateLabel: '13.48Kbps', packets: 7445, avgPacketLabel: '814B', zeroWindow: 0, retransCount: 59, retransRate: 1.46, rstClient: 1, rstServer: 0, synCount: 1 },
  { id: 'n10', clientIp: '192.168.10.55', clientPort: 32654, serverIp: '172.18.83.78', serverPort: 8080, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 5.58, rateKbps: 13.0, rateLabel: '13.00Kbps', packets: 6523, avgPacketLabel: '896B', zeroWindow: 0, retransCount: 97, retransRate: 2.46, rstClient: 1, rstServer: 0, synCount: 1 },
];

export const APP_SESSION_TREND = STATUS_TIME_LABELS.map((time, idx) => ({
  time,
  value: BASE_C200[idx],
}));

const BASE_NET_RATE_MBPS = [
  3.6, 9.4, 1.4, 0.5, 0.6, 3.4, 1.1, 13.5,
  1.3, 1.0, 1.5, 2.2, 3.0, 2.6, 1.1, 1.3,
  1.4, 1.8, 3.2, 22.8, 6.4, 4.1, 0.9, 4.3,
  1.6, 0.6, 0.7, 0.8, 10.2, 5.1, 1.1, 5.2,
  1.1, 1.4, 9.8, 4.5, 5.2, 4.8, 3.8, 6.5,
  0.8, 1.3, 1.6, 11.7, 2.1, 1.2, 1.4, 4.1,
  4.0, 1.1, 0.6, 0.9, 17.2, 7.6, 1.5, 2.4,
  10.1, 2.1, 0.6, 0.9,
];

export const NETWORK_SESSION_RATE_TREND = STATUS_TIME_LABELS.map((time, idx) => ({
  time,
  value: BASE_NET_RATE_MBPS[idx],
}));

// Image 3 & Image 4: Field Filter definitions for 应用会话
export interface FieldFilterDefinition {
  label: string;
  fieldKey: string;
  inputType: 'textField' | 'numberField' | 'select';
  operators: string[];
  selectOptions?: string[];
}

export interface FieldFilterCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface FourTupleFilter {
  srcIp: string;
  srcPort: string;
  dstIp: string;
  dstPort: string;
  bidirectional: boolean;
}

export interface ExactFilterCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export const FIELD_FILTER_CATALOG: FieldFilterDefinition[] = [
  { label: '流量-客户端', fieldKey: 'clientTraffic', inputType: 'numberField', operators: ['=', '大于', '小于', '大于等于', '小于等于'] },
  { label: '数据包数-客户端', fieldKey: 'clientPackets', inputType: 'numberField', operators: ['=', '大于', '小于', '大于等于', '小于等于'] },
  { label: '服务器IP', fieldKey: 'dstIp', inputType: 'textField', operators: ['=', '包含'] },
  { label: '服务器端口', fieldKey: 'dstPort', inputType: 'textField', operators: ['=', '包含'] },
  { label: '状态码', fieldKey: 'returnCode', inputType: 'select', operators: ['='], selectOptions: ['200', '302', '304', '400', '401', '404', '500', '502'] },
  { label: '流量-服务器', fieldKey: 'serverTraffic', inputType: 'numberField', operators: ['=', '大于', '小于', '大于等于', '小于等于'] },
  { label: '数据包数-服务器', fieldKey: 'serverPackets', inputType: 'numberField', operators: ['=', '大于', '小于', '大于等于', '小于等于'] },
  { label: '客户端IP', fieldKey: 'srcIp', inputType: 'textField', operators: ['=', '包含'] },
  { label: '客户端端口', fieldKey: 'srcPort', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'URL', fieldKey: 'url', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'URLMD5', fieldKey: 'urlMd5', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'UrlQuery', fieldKey: 'urlQueryPart', inputType: 'textField', operators: ['=', '包含'] },
  { label: '域名', fieldKey: 'domainName', inputType: 'textField', operators: ['=', '包含'] },
  { label: '域名MD5', fieldKey: 'domainMd5', inputType: 'textField', operators: ['=', '包含'] },
  { label: '请求方式', fieldKey: 'command', inputType: 'select', operators: ['='], selectOptions: ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'] },
  { label: '引用', fieldKey: 'referer', inputType: 'textField', operators: ['=', '包含'] },
  { label: '页面大小', fieldKey: 'contentLength', inputType: 'numberField', operators: ['大于', '小于', '大于等于', '小于等于'] },
  { label: '响应长度', fieldKey: 'contentLengthResp', inputType: 'numberField', operators: ['大于', '小于', '大于等于', '小于等于'] },
  { label: '请求媒体类型', fieldKey: 'contentType', inputType: 'textField', operators: ['=', '包含'] },
  { label: '响应媒体类型', fieldKey: 'contentTypeResp', inputType: 'textField', operators: ['=', '包含'] },
  { label: '认证凭证', fieldKey: 'authorization', inputType: 'textField', operators: ['=', '包含'] },
  { label: '请求HTTP缓存相关', fieldKey: 'cacheControl', inputType: 'textField', operators: ['=', '包含'] },
  { label: '响应HTTP缓存相关', fieldKey: 'cacheControlResp', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'User-Agent', fieldKey: 'userAgent', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'X-Forwarded-For', fieldKey: 'xForwardedFor', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'Apptrace-TraceID', fieldKey: 'apptraceTraceId', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'Apptrace-SpanID', fieldKey: 'apptraceSpanId', inputType: 'textField', operators: ['=', '包含'] },
  { label: 'Apptrace-pSpanID', fieldKey: 'apptracePSpanId', inputType: 'textField', operators: ['=', '包含'] },
];

// Image 6 & Image 7: 47 KPI columns for 应用会话 选择KPI & 精确过滤
export interface SessionKpiItem {
  key: string;
  label: string;
  defaultVisible?: boolean;
}

export const SESSION_KPI_CATALOG: SessionKpiItem[] = [
  { key: 'startTime', label: '会话开始时间', defaultVisible: true },
  { key: 'endTime', label: '会话结束时间', defaultVisible: true },
  { key: 'domain', label: '域名', defaultVisible: true },
  { key: 'url', label: 'URL', defaultVisible: true },
  { key: 'xForwardedFor', label: 'X-Forwarded-For', defaultVisible: true },
  { key: 'clientIp', label: '客户端IP', defaultVisible: true },
  { key: 'clientPort', label: '客户端端口', defaultVisible: true },
  { key: 'serverIp', label: '服务器IP', defaultVisible: true },
  { key: 'serverPort', label: '服务器端口', defaultVisible: true },
  { key: 'linkName', label: '链路标识', defaultVisible: true },
  { key: 'trafficMB', label: '流量', defaultVisible: true },
  { key: 'avgResponseTime', label: '平均响应时间' },
  { key: 'clientTraffic', label: '流量-客户端' },
  { key: 'clientNetDelay', label: '网络时延-客户端' },
  { key: 'clientPackets', label: '数据包数-客户端' },
  { key: 'connStatus', label: '连接状态' },
  { key: 'timeoutMs', label: '超时时间' },
  { key: 'firstRespTime', label: '第一次响应时间' },
  { key: 'pageTime', label: '页面时间' },
  { key: 'lastReqTime', label: '最后一次请求时间' },
  { key: 'pageTransferTime', label: '页面传输时间' },
  { key: 'clientSegDelay', label: '客户端请求分段延时' },
  { key: 'serverSegDelay', label: '服务器响应分段延时' },
  { key: 'serverTraffic', label: '流量-服务器' },
  { key: 'serverNetDelay', label: '网络时延-服务器' },
  { key: 'serverPackets', label: '数据包数-服务器' },
  { key: 'serverRespTime', label: '响应时间-服务器' },
  { key: 'packets', label: '数据包数' },
  { key: 'rate', label: '速率' },
  { key: 'totalRespTime', label: '总响应时间' },
  { key: 'contentType', label: '请求媒体类型' },
  { key: 'cacheControl', label: '请求HTTP缓存相关' },
  { key: 'authorization', label: '认证凭证' },
  { key: 'referer', label: '引用' },
  { key: 'contentTypeResp', label: '响应媒体类型' },
  { key: 'contentLengthResp', label: '响应长度' },
  { key: 'cacheControlResp', label: '响应HTTP缓存相关' },
  { key: 'contentLength', label: '页面大小' },
  { key: 'returnCode', label: '返回码' },
  { key: 'queryType', label: '查询类型' },
  { key: 'command', label: '请求方式' },
  { key: 'userAgent', label: 'User-Agent' },
  { key: 'urlQueryPart', label: 'UrlQuery' },
  { key: 'urlMd5', label: 'URLMD5' },
  { key: 'domainMd5', label: '域名MD5' },
  { key: 'apptraceTraceId', label: 'Apptrace-TraceID' },
  { key: 'apptraceSpanId', label: 'Apptrace-SpanID' },
  { key: 'apptracePSpanId', label: 'Apptrace-pSpanID' },
];

// =========================================================================
// DNS Protocol Datasets (Images 1, 2, 3, 6, 7, 8)
// =========================================================================

export const DNS_ANALYSIS_VIEW_OPTIONS = [
  '应用概览',
  'A 查询分析',
  'AAAA 查询分析',
  'NS 查询分析',
  'MX 查询分析',
  'SOA 查询分析',
  'CNAME 查询分析',
  'PTR 查询分析',
  'SPF 查询分析',
  'TXT 查询分析',
] as const;

export type DnsAnalysisViewOption = (typeof DNS_ANALYSIS_VIEW_OPTIONS)[number];

export interface DnsStatusSeriesPoint {
  time: string;
  success0: number;
  serverErr2: number;
  nxDomain3: number;
}

export interface DnsStatusSummaryRow {
  code: string;
  key: 'nxDomain3' | 'success0' | 'serverErr2';
  lineColor: string;
  donutColor: string;
  count: number;
  ratio: number;
}

export interface DnsDomainMetricRow {
  id: string;
  domain: string;
  serverIp: string;
  trafficBytes: number;
  trafficLabel: string;
  rateBps: number;
  rateLabel: string;
  responses: number;
  requests: number;
  avgTimeMs: number;
  avgTimeLabel: string;
  successRate: number;
  failRate: number;
  successZeroLabel: string;
}

const DNS_BASE_REQUESTS = [
  3360, 2940, 2710, 2720, 3310, 2780, 2930, 2960,
  3020, 3380, 2810, 2720, 2890, 2650, 3260, 2990,
  2890, 3090, 3060, 2810, 2830, 3240, 2910, 2780,
  2770, 3250, 3300, 2870, 2930, 2760, 3220, 2740,
  3040, 2750, 3090, 2910, 2900, 2890, 3050, 2720,
  3540, 2910, 2870, 2980, 2880, 3010, 2610, 3220,
  2780, 3080, 3340, 3580, 2810, 3740, 3120, 2890,
  3020, 3190, 2950, 3680,
];

const DNS_BASE_SUCCESS_RATE = [
  22.8, 23.1, 21.2, 20.8, 22.9, 20.9, 21.8, 27.5,
  21.4, 24.4, 22.4, 20.2, 21.2, 19.3, 21.4, 26.8,
  28.9, 21.8, 20.6, 25.1, 21.4, 21.2, 19.6, 20.2,
  25.6, 25.2, 21.8, 17.6, 21.6, 22.8, 23.8, 25.5,
  21.3, 22.1, 22.8, 23.6, 22.2, 22.8, 19.3, 24.1,
  24.5, 20.2, 17.8, 18.1, 24.0, 19.4, 23.2, 22.5,
  28.6, 25.4, 22.6, 21.4, 19.3, 22.8, 34.7, 24.8,
  38.5, 19.6, 22.1, 24.2,
];

const DNS_BASE_RESPONSE_RATE = [
  91.2, 94.6, 95.3, 94.4, 94.5, 93.8, 94.9, 93.1,
  94.8, 94.1, 95.8, 95.4, 93.5, 93.8, 92.6, 94.2,
  94.8, 94.6, 93.9, 92.8, 93.6, 94.4, 94.8, 95.9,
  94.5, 91.2, 92.8, 93.4, 95.2, 95.6, 92.1, 94.5,
  93.2, 94.1, 91.4, 93.9, 93.8, 93.6, 91.1, 93.8,
  90.1, 94.5, 94.8, 90.2, 95.4, 94.6, 93.5, 94.9,
  95.8, 94.2, 94.1, 95.0, 94.6, 92.2, 93.5, 94.1,
  94.8, 93.9, 94.2, 93.7,
];

const DNS_BASE_LATENCY = [
  39.8, 43.8, 40.5, 60.2, 51.0, 41.2, 41.5, 50.6,
  45.2, 46.1, 40.8, 44.5, 40.2, 46.2, 47.0, 46.8,
  39.2, 42.1, 39.5, 42.5, 37.2, 43.1, 41.2, 47.5,
  38.8, 43.2, 36.8, 44.8, 44.1, 50.4, 41.2, 52.3,
  39.1, 43.2, 42.1, 38.8, 42.5, 38.6, 44.1, 41.2,
  40.8, 39.2, 45.2, 43.4, 48.8, 48.1, 40.2, 45.1,
  39.8, 42.2, 40.6, 44.8, 41.8, 42.2, 47.1, 38.8,
  37.2, 43.1, 42.5, 43.5,
];

const DNS_QUERY_SCALE: Record<
  DnsAnalysisViewOption,
  { reqFactor: number; succShift: number; latFactor: number; totalReq: number; succRate: number; respRate: number; avgLat: number }
> = {
  应用概览: { reqFactor: 1, succShift: 0, latFactor: 1, totalReq: 178224, succRate: 22.98, respRate: 93.77, avgLat: 43.54 },
  'A 查询分析': { reqFactor: 0.54, succShift: 18.4, latFactor: 0.88, totalReq: 96241, succRate: 41.38, respRate: 96.12, avgLat: 38.31 },
  'AAAA 查询分析': { reqFactor: 0.31, succShift: -6.2, latFactor: 1.06, totalReq: 55249, succRate: 16.78, respRate: 91.85, avgLat: 46.15 },
  'NS 查询分析': { reqFactor: 0.05, succShift: 62.5, latFactor: 0.64, totalReq: 8911, succRate: 85.48, respRate: 98.40, avgLat: 27.86 },
  'MX 查询分析': { reqFactor: 0.025, succShift: 54.0, latFactor: 1.18, totalReq: 4456, succRate: 76.98, respRate: 97.20, avgLat: 51.38 },
  'SOA 查询分析': { reqFactor: 0.018, succShift: 44.0, latFactor: 0.72, totalReq: 3208, succRate: 66.98, respRate: 95.80, avgLat: 31.35 },
  'CNAME 查询分析': { reqFactor: 0.032, succShift: 48.2, latFactor: 0.92, totalReq: 5703, succRate: 71.18, respRate: 96.45, avgLat: 40.06 },
  'PTR 查询分析': { reqFactor: 0.078, succShift: -14.5, latFactor: 0.82, totalReq: 13901, succRate: 8.48, respRate: 89.62, avgLat: 35.70 },
  'SPF 查询分析': { reqFactor: 0.008, succShift: 36.0, latFactor: 1.25, totalReq: 1425, succRate: 58.98, respRate: 94.15, avgLat: 54.42 },
  'TXT 查询分析': { reqFactor: 0.038, succShift: 51.4, latFactor: 1.12, totalReq: 6772, succRate: 74.38, respRate: 96.90, avgLat: 48.76 },
};

export function buildDnsAnalytics(params: {
  viewOption: DnsAnalysisViewOption;
  apps: string[];
  links: string[];
  timePresetIndex: number;
}): { kpi: KpiSummary; series: TimeSeriesPoint[] } {
  const { viewOption, apps, links, timePresetIndex } = params;
  const preset = DNS_QUERY_SCALE[viewOption];
  const { scale: linkScale, seedShift, latencyFactor } = computeLinkFilterFactor(links);
  const appScale =
    apps.length === 0 || (apps.length === 2 && apps.includes('HTTP1') && apps.includes('HTTP2'))
      ? 1
      : Math.max(0.35, Math.min(1.45, apps.length * 0.45));
  const timeFactor = (1 + timePresetIndex * 0.14) * linkScale * appScale;
  const seedOffset = (viewOption.charCodeAt(0) + Math.abs(seedShift)) % 7;

  const series: TimeSeriesPoint[] = STATUS_TIME_LABELS.map((time, idx) => {
    const req = Math.max(1, Math.round(DNS_BASE_REQUESTS[idx] * preset.reqFactor * timeFactor));
    const sr = Number(
      Math.min(99.5, Math.max(2.0, DNS_BASE_SUCCESS_RATE[idx] + preset.succShift + Math.sin(idx + seedOffset) * 1.6)).toFixed(2)
    );
    const rr = Number(
      Math.min(100, Math.max(82, preset.respRate + (DNS_BASE_RESPONSE_RATE[idx] - 93.77) * 0.65)).toFixed(2)
    );
    const rt = Number(
      Math.max(4, DNS_BASE_LATENCY[idx] * preset.latFactor * latencyFactor * (1 + Math.cos(idx + seedOffset) * 0.04)).toFixed(2)
    );
    return { time, requests: req, successRate: sr, responseRate: rr, responseTime: rt };
  });

  return {
    kpi: {
      requests: Math.round(preset.totalReq * timeFactor),
      successRate: preset.succRate,
      responseRate: preset.respRate,
      responseTime: Number((preset.avgLat * latencyFactor).toFixed(2)),
    },
    series,
  };
}

export const DNS_STATUS_CODE_META: {
  key: 'success0' | 'serverErr2' | 'nxDomain3';
  label: string;
  color: string;
}[] = [
  { key: 'success0', label: '成功(0)', color: '#38C100' },
  { key: 'serverErr2', label: '服务器错误(2)', color: '#18C1D6' },
  { key: 'nxDomain3', label: '域名未找到(3)', color: '#F59E0B' },
];

export function buildDnsStatusCodeAnalysis(params: {
  viewOption: DnsAnalysisViewOption;
  timePresetIndex: number;
  apps?: string[];
  links?: string[];
}): { series: DnsStatusSeriesPoint[]; summary: DnsStatusSummaryRow[] } {
  const { viewOption, timePresetIndex, apps = [], links = [] } = params;
  const preset = DNS_QUERY_SCALE[viewOption];
  const { scale: linkScale } = computeLinkFilterFactor(links);
  const appScale =
    apps.length === 0 || (apps.length === 2 && apps.includes('HTTP1') && apps.includes('HTTP2'))
      ? 1
      : Math.max(0.35, Math.min(1.45, apps.length * 0.45));
  const scale = preset.reqFactor * (1 + timePresetIndex * 0.14) * linkScale * appScale;

  const series: DnsStatusSeriesPoint[] = STATUS_TIME_LABELS.map((time, idx) => {
    const total = DNS_BASE_REQUESTS[idx] * scale;
    const succRatio = Math.min(0.95, Math.max(0.05, (DNS_BASE_SUCCESS_RATE[idx] + preset.succShift) / 100));
    const nxRatio = Math.max(0.03, 0.998 - succRatio);
    return {
      time,
      success0: Math.round(total * succRatio),
      serverErr2: Math.max(0, Math.round(total * 0.002)),
      nxDomain3: Math.round(total * nxRatio),
    };
  });

  if (viewOption === '应用概览' && timePresetIndex === 0 && links.length === 0 && appScale === 1) {
    return {
      series,
      summary: [
        { code: '域名未找到(3)', key: 'nxDomain3', lineColor: '#F59E0B', donutColor: '#38C100', count: 128701, ratio: 77.01 },
        { code: '成功(0)', key: 'success0', lineColor: '#38C100', donutColor: '#18C1D6', count: 38396, ratio: 22.98 },
        { code: '服务器错误(2)', key: 'serverErr2', lineColor: '#18C1D6', donutColor: '#F59E0B', count: 22, ratio: 0.01 },
      ],
    };
  }

  const totalCount = Math.max(10, Math.round(167119 * scale));
  const succCount = Math.round((totalCount * preset.succRate) / 100);
  const errCount = Math.max(1, Math.round(totalCount * 0.002));
  const nxCount = Math.max(0, totalCount - succCount - errCount);
  const grand = Math.max(1, nxCount + succCount + errCount);

  return {
    series,
    summary: [
      { code: '域名未找到(3)', key: 'nxDomain3', lineColor: '#F59E0B', donutColor: '#38C100', count: nxCount, ratio: Number(((nxCount / grand) * 100).toFixed(2)) },
      { code: '成功(0)', key: 'success0', lineColor: '#38C100', donutColor: '#18C1D6', count: succCount, ratio: Number(((succCount / grand) * 100).toFixed(2)) },
      { code: '服务器错误(2)', key: 'serverErr2', lineColor: '#18C1D6', donutColor: '#F59E0B', count: errCount, ratio: Number(((errCount / grand) * 100).toFixed(2)) },
    ],
  };
}

export const DNS_DOMAIN_METRICS_DATA: DnsDomainMetricRow[] = [
  { id: 'dd1', domain: 'reg.kylinos.cn.localdomain', serverIp: '114.114.114.114', trafficBytes: 4257218, trafficLabel: '4.06MB', rateBps: 14700, rateLabel: '14.70Kbps', responses: 25670, requests: 25946, avgTimeMs: 57.23, avgTimeLabel: '57.23ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd2', domain: 'reg.kylinos.cn', serverIp: '114.114.114.114', trafficBytes: 3470786, trafficLabel: '3.31MB', rateBps: 12270, rateLabel: '12.27Kbps', responses: 25678, requests: 25911, avgTimeMs: 54.48, avgTimeLabel: '54.48ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd3', domain: 'host32', serverIp: '223.5.5.5', trafficBytes: 3512729, trafficLabel: '3.35MB', rateBps: 11590, rateLabel: '11.59Kbps', responses: 23922, requests: 23933, avgTimeMs: 27.69, avgTimeLabel: '27.69ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd4', domain: 'host33', serverIp: '223.5.5.5', trafficBytes: 3229614, trafficLabel: '3.08MB', rateBps: 10640, rateLabel: '10.64Kbps', responses: 21955, requests: 21977, avgTimeMs: 29.65, avgTimeLabel: '29.65ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd5', domain: '172-17-3-2', serverIp: '223.5.5.5', trafficBytes: 714383, trafficLabel: '697.64KB', rateBps: 2380, rateLabel: '2.38Kbps', responses: 4731, requests: 4733, avgTimeMs: 30.74, avgTimeLabel: '30.74ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd6', domain: 'detectportal.firefox.com', serverIp: '223.5.5.5,233.5.5.5', trafficBytes: 639283, trafficLabel: '624.30KB', rateBps: 2310, rateLabel: '2.31Kbps', responses: 4382, requests: 4506, avgTimeMs: 32.46, avgTimeLabel: '32.46ms', successRate: 97.25, failRate: 2.75, successZeroLabel: '4382 (100.00%)' },
  { id: 'dd7', domain: '252.3.17.172.in-addr.arpa', serverIp: '223.5.5.5', trafficBytes: 585185, trafficLabel: '571.47KB', rateBps: 2090, rateLabel: '2.09Kbps', responses: 3972, requests: 3974, avgTimeMs: 28.02, avgTimeLabel: '28.02ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd8', domain: 'open.feishu.cn', serverIp: '223.5.5.5', trafficBytes: 737976, trafficLabel: '720.68KB', rateBps: 2060, rateLabel: '2.06Kbps', responses: 2396, requests: 2397, avgTimeMs: 36.85, avgTimeLabel: '36.85ms', successRate: 99.96, failRate: 0.04, successZeroLabel: '2396 (100.00%)' },
  { id: 'dd9', domain: 'play.googleapis.com', serverIp: '114.114.114.114,223.5.5.5', trafficBytes: 650219, trafficLabel: '634.98KB', rateBps: 1980, rateLabel: '1.98Kbps', responses: 2443, requests: 2532, avgTimeMs: 220.75, avgTimeLabel: '220.75ms', successRate: 96.17, failRate: 3.83, successZeroLabel: '2435 (99.67%)' },
  { id: 'dd10', domain: 'firefox-settings-attachments.cdn.mozilla.net', serverIp: '223.5.5.5,8.8.8.8', trafficBytes: 316712, trafficLabel: '309.29KB', rateBps: 1150, rateLabel: '1.15Kbps', responses: 1832, requests: 1858, avgTimeMs: 75.03, avgTimeLabel: '75.03ms', successRate: 98.6, failRate: 1.4, successZeroLabel: '1832 (100.00%)' },
  { id: 'dd11', domain: 'stun-heyuan-v6.easytier.cn', serverIp: '114.114.114.114', trafficBytes: 234414, trafficLabel: '228.92KB', rateBps: 1110, rateLabel: '1.11Kbps', responses: 1456, requests: 2914, avgTimeMs: 10.07, avgTimeLabel: '10.07ms', successRate: 49.97, failRate: 50.03, successZeroLabel: '1456 (100.00%)' },
  { id: 'dd12', domain: 'ipv4only.arpa', serverIp: '223.5.5.5', trafficBytes: 259471, trafficLabel: '253.39KB', rateBps: 929.63, rateLabel: '929.63bps', responses: 2027, requests: 2028, avgTimeMs: 26.82, avgTimeLabel: '26.82ms', successRate: 99.95, failRate: 0.05, successZeroLabel: '2027 (100.00%)' },
  { id: 'dd13', domain: 'stun.225284.xyz', serverIp: '114.114.114.114', trafficBytes: 155432, trafficLabel: '151.79KB', rateBps: 922.12, rateLabel: '922.12bps', responses: 1619, requests: 3244, avgTimeMs: 10.01, avgTimeLabel: '10.01ms', successRate: 49.91, failRate: 50.09, successZeroLabel: '1619 (100.00%)' },
  { id: 'dd14', domain: 'redis-master.redis.svc.cluster.local', serverIp: '114.114.114.114', trafficBytes: 146903, trafficLabel: '143.46KB', rateBps: 788.6, rateLabel: '788.60bps', responses: 774, requests: 1799, avgTimeMs: 8.71, avgTimeLabel: '8.71ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd15', domain: 'registry-1.docker.io', serverIp: '114.114.114.114,114.114.115.115', trafficBytes: 131153, trafficLabel: '128.08KB', rateBps: 765.83, rateLabel: '765.83bps', responses: 1292, requests: 2488, avgTimeMs: 10.89, avgTimeLabel: '10.89ms', successRate: 51.93, failRate: 48.07, successZeroLabel: '1292 (100.00%)' },
  { id: 'dd16', domain: 'firefox.settings.services.mozilla.com', serverIp: '223.5.5.5,8.8.8.8', trafficBytes: 209664, trafficLabel: '204.75KB', rateBps: 756.48, rateLabel: '756.48bps', responses: 1275, requests: 1281, avgTimeMs: 49.37, avgTimeLabel: '49.37ms', successRate: 99.53, failRate: 0.47, successZeroLabel: '1275 (100.00%)' },
  { id: 'dd17', domain: 'apptrace55', serverIp: '114.114.114.114', trafficBytes: 212172, trafficLabel: '207.20KB', rateBps: 711.74, rateLabel: '711.74bps', responses: 1424, requests: 1435, avgTimeMs: 20.02, avgTimeLabel: '20.02ms', successRate: 0.0, failRate: 100.0, successZeroLabel: '0 (<0.01%)' },
  { id: 'dd18', domain: 'cn.pool.ntp.org', serverIp: '223.5.5.5', trafficBytes: 176015, trafficLabel: '171.89KB', rateBps: 603.95, rateLabel: '603.95bps', responses: 1199, requests: 1200, avgTimeMs: 27.44, avgTimeLabel: '27.44ms', successRate: 99.92, failRate: 0.08, successZeroLabel: '1199 (100.00%)' },
  { id: 'dd19', domain: 'content-signature-2.cdn.mozilla.net', serverIp: '223.5.5.5,8.8.8.8', trafficBytes: 143441, trafficLabel: '140.08KB', rateBps: 582.58, rateLabel: '582.58bps', responses: 1181, requests: 1186, avgTimeMs: 40.04, avgTimeLabel: '40.04ms', successRate: 99.58, failRate: 0.42, successZeroLabel: '1181 (100.00%)' },
];

export const DNS_APP_SESSION_DATA: AppSessionRow[] = [
  { id: 'ds1', startTime: '2026-12-16 15:16:03.494618', endTime: '2026-12-16 15:16:03.500032', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 53765, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '708B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds2', startTime: '2026-12-16 15:16:03.494619', endTime: '2026-12-16 15:16:03.500032', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 53765, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Core Switch(V1003)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '708B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds3', startTime: '2026-12-16 15:41:44.489197', endTime: '2026-12-16 15:41:44.494470', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 55560, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Core Switch(V1003)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '708B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds4', startTime: '2026-12-16 15:41:44.489197', endTime: '2026-12-16 15:41:44.494470', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 55560, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Business Zone 2(V1002)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '708B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds5', startTime: '2026-12-16 15:16:03.494615', endTime: '2026-12-16 15:16:03.500040', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 53765, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Business Zone 1(V1004)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '704B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds6', startTime: '2026-12-16 15:16:03.494623', endTime: '2026-12-16 15:16:03.500024', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 53765, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '704B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds7', startTime: '2026-12-16 15:41:44.489193', endTime: '2026-12-16 15:41:44.494477', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 55560, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Business Zone 1(V1004)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '704B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds8', startTime: '2026-12-16 15:41:44.489201', endTime: '2026-12-16 15:41:44.494462', domain: 'dockerauth.cn-hangzhou.aliyuncs.com', url: '/', xForwardedFor: 'N/A', clientIp: '172.17.91.43', clientPort: 55560, serverIp: '172.19.1.2', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0007, trafficLabel: '704B', returnCode: '成功(0)', queryType: 'AAAA', app: 'DNS_L7' },
  { id: 'ds9', startTime: '2026-12-16 15:12:02.770140', endTime: '2026-12-16 15:12:02.771288', domain: 'internal-api-security-tenant.cn', url: '/', xForwardedFor: 'N/A', clientIp: '58.20.30.214', clientPort: 50536, serverIp: '58.20.127.1', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0006, trafficLabel: '628B', returnCode: '成功(0)', queryType: 'A', app: 'DNS_L7' },
  { id: 'ds10', startTime: '2026-12-16 15:27:02.715333', endTime: '2026-12-16 15:27:02.716867', domain: 'internal-api-security-tenant.cn', url: '/', xForwardedFor: 'N/A', clientIp: '58.20.30.214', clientPort: 55970, serverIp: '58.20.127.1', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0006, trafficLabel: '628B', returnCode: '成功(0)', queryType: 'A', app: 'DNS_L7' },
  ...DNS_DOMAIN_METRICS_DATA.map((d, idx) => ({
    id: `ds-dom-${idx + 1}`,
    startTime: `2026-12-16 15:${String(10 + idx).padStart(2, '0')}:11.204120`,
    endTime: `2026-12-16 15:${String(10 + idx).padStart(2, '0')}:11.258910`,
    domain: d.domain,
    url: '/',
    xForwardedFor: 'N/A',
    clientIp: idx % 2 === 0 ? '172.17.91.43' : '58.20.30.214',
    clientPort: 51200 + idx * 17,
    serverIp: d.serverIp.split(',')[0],
    serverPort: 53,
    linkName: DATACENTER_SH_VLANS[idx % DATACENTER_SH_VLANS.length],
    trafficMB: Number((d.trafficBytes / 1024 / 1024).toFixed(4)),
    trafficLabel: idx % 2 === 0 ? '512B' : '468B',
    returnCode: d.successRate > 0 ? '成功(0)' : '域名未找到(3)',
    queryType: d.domain.includes('in-addr.arpa') ? 'PTR' : idx % 3 === 0 ? 'AAAA' : 'A',
    app: 'DNS',
  })),
];

export const DNS_NETWORK_SESSION_DATA: NetworkSessionRow[] = [
  { id: 'dn1', clientIp: '172.16.8.195', clientPort: 35966, serverIp: '223.6.6.6', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0046, trafficLabel: '4.69KB', rateKbps: 0.01, rateLabel: '10.67bps', packets: 40, avgPacketLabel: '120B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn2', clientIp: '58.20.30.214', clientPort: 35966, serverIp: '223.6.6.6', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0046, trafficLabel: '4.69KB', rateKbps: 0.01, rateLabel: '10.67bps', packets: 40, avgPacketLabel: '120B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn3', clientIp: '58.20.30.214', clientPort: 39075, serverIp: '223.5.5.5', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0039, trafficLabel: '3.96KB', rateKbps: 0.009, rateLabel: '9bps', packets: 34, avgPacketLabel: '119B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn4', clientIp: '172.16.8.195', clientPort: 39075, serverIp: '223.5.5.5', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0039, trafficLabel: '3.96KB', rateKbps: 0.009, rateLabel: '9bps', packets: 34, avgPacketLabel: '119B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn5', clientIp: '172.16.8.195', clientPort: 60177, serverIp: '223.5.5.5', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0034, trafficLabel: '3.52KB', rateKbps: 0.008, rateLabel: '8bps', packets: 30, avgPacketLabel: '120B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn6', clientIp: '58.20.30.214', clientPort: 60177, serverIp: '223.5.5.5', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0034, trafficLabel: '3.52KB', rateKbps: 0.008, rateLabel: '8bps', packets: 30, avgPacketLabel: '120B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn7', clientIp: '58.20.30.214', clientPort: 59674, serverIp: '223.6.6.6', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0034, trafficLabel: '3.51KB', rateKbps: 0.008, rateLabel: '7.98bps', packets: 30, avgPacketLabel: '119B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn8', clientIp: '172.16.8.195', clientPort: 59674, serverIp: '223.6.6.6', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0034, trafficLabel: '3.51KB', rateKbps: 0.008, rateLabel: '7.98bps', packets: 30, avgPacketLabel: '119B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn9', clientIp: '172.16.8.195', clientPort: 33708, serverIp: '223.6.6.6', serverPort: 53, linkName: 'Link LB(V1005)/接口1/DataCenter-SH', trafficMB: 0.0034, trafficLabel: '3.50KB', rateKbps: 0.008, rateLabel: '7.96bps', packets: 30, avgPacketLabel: '119B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
  { id: 'dn10', clientIp: '58.20.30.214', clientPort: 33708, serverIp: '223.6.6.6', serverPort: 53, linkName: 'Internet Gateway(V1001)/接口1/DataCenter-SH', trafficMB: 0.0034, trafficLabel: '3.50KB', rateKbps: 0.008, rateLabel: '7.96bps', packets: 30, avgPacketLabel: '119B', zeroWindow: 0, retransCount: 0, retransRate: 0.0, rstClient: 0, rstServer: 0, synCount: 0 },
];

export const DNS_APP_SESSION_TREND = STATUS_TIME_LABELS.map((time, idx) => ({
  time,
  value: DNS_BASE_REQUESTS[idx],
}));

const DNS_NET_RATE_KBPS = [
  102, 92, 88, 88, 104, 86, 91, 93,
  96, 104, 88, 86, 92, 84, 100, 101,
  99, 92, 98, 95, 92, 90, 93, 100,
  91, 88, 87, 92, 96, 104, 91, 95,
  93, 86, 99, 86, 95, 84, 96, 94,
  90, 88, 98, 84, 94, 114, 86, 91,
  92, 96, 96, 86, 101, 88, 103, 107,
  112, 88, 96, 117,
];

export const DNS_NETWORK_RATE_TREND = STATUS_TIME_LABELS.map((time, idx) => ({
  time,
  value: DNS_NET_RATE_KBPS[idx],
}));

export const DNS_DEFAULT_KPI_KEYS = [
  'startTime',
  'endTime',
  'domain',
  'returnCode',
  'queryType',
  'clientIp',
  'clientPort',
  'serverIp',
  'serverPort',
  'linkName',
  'trafficMB',
];


