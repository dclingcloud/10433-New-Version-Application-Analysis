import { useMemo, useState } from 'react';
import {
  ArrowLeftToLine,
  ArrowRightToLine,
  Lock,
  Move,
  Plus,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { ExactFilterCondition, SESSION_KPI_CATALOG } from '../data/analyticsData';

interface KpiColumnModalProps {
  selectedKeys: string[];
  onClose: () => void;
  onConfirm: (keys: string[]) => void;
  onOpenFieldGuide?: () => void;
}

export function KpiColumnModal({
  selectedKeys,
  onClose,
  onConfirm,
  onOpenFieldGuide,
}: KpiColumnModalProps) {
  const [search, setSearch] = useState('');
  const [draftKeys, setDraftKeys] = useState<string[]>(selectedKeys);
  const [pinMap, setPinMap] = useState<Record<string, 'left' | 'right' | null>>({});
  const [lockMap, setLockMap] = useState<Record<string, boolean>>({});
  const [isMaximized, setIsMaximized] = useState(false);

  const filteredItems = useMemo(() => {
    const kw = search.trim().toLowerCase();
    if (!kw) return SESSION_KPI_CATALOG;
    return SESSION_KPI_CATALOG.filter((item) => item.label.toLowerCase().includes(kw));
  }, [search]);

  const allSelected =
    filteredItems.length > 0 && filteredItems.every((item) => draftKeys.includes(item.key));

  const toggleAll = () => {
    if (allSelected) {
      const filteredSet = new Set(filteredItems.map((i) => i.key));
      const remaining = draftKeys.filter((k) => !filteredSet.has(k));
      setDraftKeys(remaining.length > 0 ? remaining : [SESSION_KPI_CATALOG[0].key]);
    } else {
      const merged = new Set([...draftKeys, ...filteredItems.map((i) => i.key)]);
      setDraftKeys(Array.from(merged));
    }
  };

  const toggleItem = (key: string) => {
    if (draftKeys.includes(key)) {
      if (draftKeys.length <= 1) return;
      setDraftKeys(draftKeys.filter((k) => k !== key));
    } else {
      setDraftKeys([...draftKeys, key]);
    }
  };

  const handleRestoreDefault = () => {
    const defaults = SESSION_KPI_CATALOG.filter((i) => i.defaultVisible).map((i) => i.key);
    setDraftKeys(defaults);
    setPinMap({});
    setLockMap({});
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4">
      <div
        className={`bg-white rounded-[6px] shadow-2xl border border-[#E5E6EB] flex flex-col transition-all ${
          isMaximized ? 'w-[820px] h-[86vh]' : 'w-[540px] max-h-[82vh]'
        }`}
      >
        {/* Header (Image 7) */}
        <div className="px-5 py-3.5 border-b border-[#F0F2F5] flex items-center justify-between">
          <div className="flex items-center gap-2 text-[14px]">
            <span className="font-semibold text-[#1D2129]">设置查询列</span>
            <span className="text-[12.5px] text-[#4E5969]">
              (共计{SESSION_KPI_CATALOG.length}个指标)
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFieldGuide?.();
              }}
              className="text-[12.5px] text-[#2B85FF] hover:underline cursor-pointer"
            >
              指标说明
            </button>
          </div>
          <div className="flex items-center gap-3 text-[#86909C]">
            <button
              type="button"
              onClick={() => setIsMaximized((m) => !m)}
              title="切换窗口大小"
              className="hover:text-[#1D2129] cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="关闭"
              className="hover:text-[#1D2129] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="px-6 pt-3.5 pb-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#C0C4CC] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索..."
              className="w-full h-[32px] pl-8 pr-3 text-[12.5px] border border-[#DCE1EA] rounded-[4px] focus:outline-none focus:border-[#2B85FF] placeholder:text-[#C0C4CC]"
            />
          </div>
        </div>

        {/* Column Header */}
        <div className="px-6 py-2 flex items-center justify-between text-[12px] text-[#4E5969] border-b border-[#F2F3F5]">
          <label className="inline-flex items-center gap-2 pl-5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              className="rounded border-[#C9CDD4] accent-[#2B85FF] cursor-pointer"
            />
            <span>全选</span>
          </label>
          <div className="flex items-center gap-3 text-[#4E5969]">
            <span>左侧固定</span>
            <span>右侧固定</span>
            <span>锁定</span>
          </div>
        </div>

        {/* Scrollable 47 KPI rows */}
        <div className="flex-1 overflow-y-auto px-4 py-1 divide-y divide-[#F7F8FA]">
          {filteredItems.map((item) => {
            const checked = draftKeys.includes(item.key);
            const pin = pinMap[item.key] ?? null;
            const locked = lockMap[item.key] ?? true;

            return (
              <div
                key={item.key}
                className="px-2 py-2 flex items-center justify-between hover:bg-[#F7FAFF] rounded transition-colors text-[12.5px]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Move className="w-3.5 h-3.5 text-[#86909C] shrink-0 cursor-grab" />
                  <label className="inline-flex items-center gap-2 cursor-pointer min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.key)}
                      className="rounded border-[#C9CDD4] accent-[#2B85FF] cursor-pointer"
                    />
                    <span className="text-[#4E5969] truncate">{item.label}</span>
                  </label>
                </div>

                <div className="flex items-center gap-8 pr-2 shrink-0">
                  <button
                    type="button"
                    title="左侧固定"
                    onClick={() =>
                      setPinMap((p) => ({
                        ...p,
                        [item.key]: pin === 'left' ? null : 'left',
                      }))
                    }
                    className={`cursor-pointer transition-colors ${
                      pin === 'left' ? 'text-[#2B85FF]' : 'text-[#A0A8B4] hover:text-[#2B85FF]'
                    }`}
                  >
                    <ArrowLeftToLine className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="右侧固定"
                    onClick={() =>
                      setPinMap((p) => ({
                        ...p,
                        [item.key]: pin === 'right' ? null : 'right',
                      }))
                    }
                    className={`cursor-pointer transition-colors ${
                      pin === 'right' ? 'text-[#2B85FF]' : 'text-[#A0A8B4] hover:text-[#2B85FF]'
                    }`}
                  >
                    <ArrowRightToLine className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="锁定列"
                    onClick={() => setLockMap((l) => ({ ...l, [item.key]: !locked }))}
                    className={`cursor-pointer transition-colors ${
                      locked ? 'text-[#2B85FF]' : 'text-[#C9CDD4] hover:text-[#2B85FF]'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Buttons */}
        <div className="px-5 py-3.5 border-t border-[#F0F2F5] flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-[30px] px-5 bg-[#EBEEF3] hover:bg-[#DFE3EA] text-[#4E5969] text-[12.5px] rounded-[4px] transition-colors cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleRestoreDefault}
            className="h-[30px] px-5 border border-[#2B85FF] text-[#2B85FF] hover:bg-[#F0F7FF] text-[12.5px] rounded-[4px] transition-colors cursor-pointer"
          >
            恢复默认
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(draftKeys);
              onClose();
            }}
            className="h-[30px] px-5 bg-[#2B85FF] hover:bg-[#1E75EB] text-white text-[12.5px] rounded-[4px] transition-colors cursor-pointer"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}

interface ExactFilterModalProps {
  relation: 'or' | 'and';
  conditions: ExactFilterCondition[];
  onClose: () => void;
  onConfirm: (relation: 'or' | 'and', conditions: ExactFilterCondition[]) => void;
}

const EXACT_OPERATORS = ['=', '!=', '包含', '不包含', '>', '>=', '<', '<='];

export function ExactFilterModal({
  relation,
  conditions,
  onClose,
  onConfirm,
}: ExactFilterModalProps) {
  const [draftRelation, setDraftRelation] = useState<'or' | 'and'>(relation);
  const [draftRows, setDraftRows] = useState<ExactFilterCondition[]>(
    conditions.length > 0
      ? conditions
      : [{ id: `row-${Date.now()}`, field: '', operator: '=', value: '' }]
  );

  const addRow = () => {
    setDraftRows((prev) => [
      ...prev,
      { id: `row-${Date.now()}-${prev.length}`, field: '', operator: '=', value: '' },
    ]);
  };

  const updateRow = (id: string, patch: Partial<ExactFilterCondition>) => {
    setDraftRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: string) => {
    if (draftRows.length <= 1) {
      setDraftRows([{ id: `row-${Date.now()}`, field: '', operator: '=', value: '' }]);
      return;
    }
    setDraftRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleReset = () => {
    setDraftRelation('or');
    setDraftRows([{ id: `row-${Date.now()}`, field: '', operator: '=', value: '' }]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4">
      <div className="bg-white rounded-[6px] shadow-2xl border border-[#E5E6EB] w-[620px] max-w-full flex flex-col">
        {/* Header (Image 8) */}
        <div className="px-5 py-3.5 border-b border-[#F0F2F5] flex items-center justify-between">
          <span className="text-[14px] font-semibold text-[#1D2129]">精确过滤</span>
          <button
            type="button"
            onClick={onClose}
            className="text-[#86909C] hover:text-[#1D2129] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Relation Radio */}
          <div className="flex items-center gap-6 text-[13px] text-[#4E5969]">
            <span>过滤关系</span>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="exact-relation"
                checked={draftRelation === 'or'}
                onChange={() => setDraftRelation('or')}
                className="accent-[#2B85FF] cursor-pointer"
              />
              <span>或</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="exact-relation"
                checked={draftRelation === 'and'}
                onChange={() => setDraftRelation('and')}
                className="accent-[#2B85FF] cursor-pointer"
              />
              <span>与</span>
            </label>
          </div>

          {/* Condition Rows */}
          <div className="space-y-2.5 max-h-[260px] overflow-y-auto pl-16">
            {draftRows.map((row) => (
              <div key={row.id} className="flex items-center gap-2">
                <select
                  value={row.field}
                  onChange={(e) => updateRow(row.id, { field: e.target.value })}
                  className={`w-[180px] h-[32px] px-2.5 border border-[#DCE1EA] rounded-[4px] bg-white text-[12.5px] focus:outline-none focus:border-[#2B85FF] ${
                    row.field ? 'text-[#1D2129]' : 'text-[#B4BAC4]'
                  }`}
                >
                  <option value="">请选择</option>
                  {SESSION_KPI_CATALOG.map((kpi) => (
                    <option key={kpi.key} value={kpi.label} className="text-[#1D2129]">
                      {kpi.label}
                    </option>
                  ))}
                </select>

                <select
                  value={row.operator}
                  onChange={(e) => updateRow(row.id, { operator: e.target.value })}
                  className="w-[74px] h-[32px] px-2 border border-[#DCE1EA] rounded-[4px] bg-white text-[12.5px] text-[#4E5969] focus:outline-none focus:border-[#2B85FF]"
                >
                  {EXACT_OPERATORS.map((op) => (
                    <option key={op} value={op}>
                      {op}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={row.value}
                  onChange={(e) => updateRow(row.id, { value: e.target.value })}
                  placeholder="请输入..."
                  className="flex-1 h-[32px] px-2.5 border border-[#DCE1EA] rounded-[4px] text-[12.5px] focus:outline-none focus:border-[#2B85FF] placeholder:text-[#B4BAC4]"
                />

                {draftRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRow(row.id)}
                    title="删除条件"
                    className="text-[#86909C] hover:text-[#DC2626] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}

            {/* Dashed Add Row Button (Image 8) */}
            <button
              type="button"
              onClick={addRow}
              className="w-full h-[30px] border border-dashed border-[#DCE1EA] hover:border-[#2B85FF] rounded-[4px] flex items-center justify-center text-[#86909C] hover:text-[#2B85FF] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-5 py-4 border-t border-[#F0F2F5] flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="h-[30px] px-5 border border-[#2B85FF] text-[#2B85FF] hover:bg-[#F0F7FF] text-[12.5px] rounded-[4px] transition-colors cursor-pointer"
          >
            重置
          </button>
          <button
            type="button"
            onClick={() => {
              const valid = draftRows.filter((r) => r.field && r.value.trim());
              onConfirm(draftRelation, valid);
              onClose();
            }}
            className="h-[30px] px-5 bg-[#2B85FF] hover:bg-[#1E75EB] text-white text-[12.5px] rounded-[4px] transition-colors cursor-pointer"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  );
}
