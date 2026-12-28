import React, { useMemo, useState } from "react";
import { RawPLNode } from "../data/sampleDatasets";

export interface PlaygroundConfig {
  tierMode: "pro" | "free";
  themePreset: "ibcs" | "slate" | "compact";
  density: "compact" | "standard" | "comfortable";
  comparisonMode: "pl" | "py" | "both";
  displayUnits: "auto" | "thousands" | "millions" | "none";
  currencySymbol: string;
  decimals: number;
  negativeStyle: "parentheses" | "minus";
  positiveColor: string;
  negativeColor: string;
  showBulletColumn: boolean;
  showDeltaBar: boolean;
  showDeltaPctPin: boolean;
  autoInvertExpenses: boolean;
  highlightSubtotals: boolean;
  showDoubleUnderline: boolean;
  showComments: boolean;
  showForecast: boolean;
  highContrast: boolean;
  pctOutlierCap: number;
}

interface FlatRow {
  id: string;
  label: string;
  level: number;
  parentId: string | null;
  hasChildren: boolean;
  rowKind: "normal" | "subtotal" | "total";
  isInverted: boolean;
  actual: number;
  plan: number;
  previousYear: number;
  forecast: number;
  comment?: string;
  vsPL: { delta: number; deltaPct: number | null; isFavorable: boolean | null };
  vsPY: { delta: number; deltaPct: number | null; isFavorable: boolean | null };
}

function calcVar(actual: number, base: number, inverted: boolean) {
  const delta = actual - base;
  const deltaPct = Math.abs(base) > 1e-9 ? delta / Math.abs(base) : null;
  const isFavorable = Math.abs(delta) < 1e-9 ? null : inverted ? delta < 0 : delta > 0;
  return { delta, deltaPct, isFavorable };
}

function formatNum(
  val: number,
  divisor: number,
  suffix: string,
  currency: string,
  decimals: number,
  negativeStyle: "parentheses" | "minus",
  includeSign = false,
  omitCurrency = false
): string {
  const scaled = val / divisor;
  const abs = Math.abs(scaled);
  const coreNum = abs.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  const cur = omitCurrency ? "" : currency;
  const core = `${cur}${coreNum}${suffix}`;
  if (includeSign) {
    if (scaled > 1e-9) return `+${core}`;
    if (scaled < -1e-9) return `-${core}`;
    return core;
  }
  if (scaled < -1e-9) {
    return negativeStyle === "parentheses" ? `(${core})` : `-${core}`;
  }
  return core;
}

function formatPct(pct: number | null): string {
  if (pct === null || !Number.isFinite(pct)) return "n/a";
  const v = pct * 100;
  const sign = v > 0.05 ? "+" : v < -0.05 ? "-" : "";
  return `${sign}${Math.abs(v).toFixed(1)}%`;
}

export interface IBCSPlaygroundTableProps {
  nodes: RawPLNode[];
  config: PlaygroundConfig;
  selectedRowId: string | null;
  onSelectRow: (row: FlatRow | null) => void;
}

export const IBCSPlaygroundTable: React.FC<IBCSPlaygroundTableProps> = ({
  nodes,
  config,
  selectedRowId,
  onSelectRow
}) => {
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [hoveredRow, setHoveredRow] = useState<{ row: FlatRow; x: number; y: number } | null>(null);

  const pro = config.tierMode === "pro";

  const { rows, scales } = useMemo(() => {
    const out: FlatRow[] = [];
    const walk = (list: RawPLNode[], level: number, parentId: string | null) => {
      list.forEach((n) => {
        const isInverted = pro && config.autoInvertExpenses && Boolean(n.isExpense);
        const rowKind =
          pro && config.highlightSubtotals
            ? n.rowKind || "normal"
            : n.rowKind === "total"
              ? "subtotal"
              : "normal";

        out.push({
          id: n.id,
          label: n.label,
          level,
          parentId,
          hasChildren: Boolean(n.children?.length),
          rowKind,
          isInverted,
          actual: n.actual,
          plan: n.plan,
          previousYear: n.previousYear,
          forecast: n.forecast,
          comment: n.comment,
          vsPL: calcVar(n.actual, n.plan, isInverted),
          vsPY: calcVar(n.actual, n.previousYear, isInverted)
        });
        if (n.children?.length) {
          walk(n.children, level + 1, n.id);
        }
      });
    };
    walk(nodes, 0, null);

    let maxAbsValue = 1;
    let maxAbsDeltaPL = 1;
    let maxAbsDeltaPY = 1;
    out.forEach((r) => {
      maxAbsValue = Math.max(maxAbsValue, Math.abs(r.actual), Math.abs(r.plan), Math.abs(r.previousYear));
      maxAbsDeltaPL = Math.max(maxAbsDeltaPL, Math.abs(r.vsPL.delta));
      maxAbsDeltaPY = Math.max(maxAbsDeltaPY, Math.abs(r.vsPY.delta));
    });

    let divisor = 1;
    let suffix = "";
    if (config.displayUnits === "thousands") {
      divisor = 1_000;
      suffix = "K";
    } else if (config.displayUnits === "millions") {
      divisor = 1_000_000;
      suffix = "M";
    } else if (config.displayUnits === "auto") {
      if (maxAbsValue >= 1_000_000) {
        divisor = 1_000_000;
        suffix = "M";
      } else if (maxAbsValue >= 10_000) {
        divisor = 1_000;
        suffix = "K";
      }
    }

    return {
      rows: out,
      scales: { maxAbsValue, maxAbsDeltaPL, maxAbsDeltaPY, divisor, suffix }
    };
  }, [nodes, config, pro]);

  const visibleRows = useMemo(() => {
    const map = new Map(rows.map((r) => [r.id, r]));
    return rows.filter((r) => {
      let pid = r.parentId;
      while (pid) {
        if (collapsed.has(pid)) return false;
        pid = map.get(pid)?.parentId ?? null;
      }
      return true;
    });
  }, [rows, collapsed]);

  const showPL = config.comparisonMode === "pl" || (config.comparisonMode === "both" && pro) || (!pro && config.comparisonMode === "both");
  const showPY = config.comparisonMode === "py" || (config.comparisonMode === "both" && pro);
  const showBullet = pro && config.showBulletColumn;
  const showFC = pro && config.showForecast;
  const showComments = pro && config.showComments;
  const pctCap = Math.max(0.1, config.pctOutlierCap / 100);

  const posColor = config.highContrast ? "#38bdf8" : config.positiveColor;
  const negColor = config.highContrast ? "#fbbf24" : config.negativeColor;
  const axisColor = config.highContrast ? "#e2e8f0" : "#475569";
  const rowHeight = config.density === "compact" ? 26 : config.density === "comfortable" ? 38 : 32;

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      className={`pg-table-shell pg-theme--${pro ? config.themePreset : "ibcs"} ${
        config.highContrast ? "pg-hc" : ""
      }`}
      onClick={(e) => {
        if (!(e.target as HTMLElement).closest("tr[data-rid]")) {
          onSelectRow(null);
        }
      }}
    >
      <div className="pg-topbar">
        <div className="pg-legend">
          <span className="pg-leg-item">
            <span className="pg-sw pg-sw--ac" /> Actual (AC)
          </span>
          {showPL && (
            <span className="pg-leg-item">
              <span className="pg-sw pg-sw--pl" /> Plan (PL)
            </span>
          )}
          {showPY && (
            <span className="pg-leg-item">
              <span className="pg-sw pg-sw--py" /> Prior Year (PY)
            </span>
          )}
          {showFC && (
            <span className="pg-leg-item">
              <span className="pg-sw pg-sw--fc" /> Forecast (FC)
            </span>
          )}
          <span className="pg-unit-chip">
            in {config.currencySymbol}
            {scales.suffix || "1"}
          </span>
        </div>
        <div className="pg-topbar-badges">
          <span className={`pg-tier-badge ${pro ? "pg-tier-badge--pro" : "pg-tier-badge--free"}`}>
            {pro ? "CLEARPL PRO" : "FREE CORE"}
          </span>
        </div>
      </div>

      <div className="pg-scroll">
        <table className="pg-table">
          <thead>
            <tr>
              <th className="pg-th pg-th--cat">P&amp;L Line Item</th>
              <th className="pg-th pg-th--num">
                <div className="pg-hdr-col">
                  <span className="pg-bar pg-bar--ac" />
                  <span>AC</span>
                </div>
              </th>
              {showBullet && (
                <th className="pg-th pg-th--center">
                  <div className="pg-hdr-col pg-hdr-col--center">
                    <span className="pg-bar pg-bar--ac" />
                    <span>AC vs {showPL ? "PL" : "PY"}</span>
                  </div>
                </th>
              )}
              {showPL && (
                <>
                  <th className="pg-th pg-th--num">
                    <div className="pg-hdr-col">
                      <span className="pg-bar pg-bar--pl" />
                      <span>PL</span>
                    </div>
                  </th>
                  {config.showDeltaBar && (
                    <th className="pg-th pg-th--center">
                      <div className="pg-hdr-col pg-hdr-col--center">
                        <span className="pg-bar pg-bar--var" />
                        <span>ΔPL</span>
                      </div>
                    </th>
                  )}
                  {config.showDeltaPctPin && (
                    <th className="pg-th pg-th--center">
                      <div className="pg-hdr-col pg-hdr-col--center">
                        <span className="pg-bar pg-bar--var" />
                        <span>ΔPL%</span>
                      </div>
                    </th>
                  )}
                </>
              )}
              {showPY && (
                <>
                  <th className="pg-th pg-th--num">
                    <div className="pg-hdr-col">
                      <span className="pg-bar pg-bar--py" />
                      <span>PY</span>
                    </div>
                  </th>
                  {config.showDeltaBar && (
                    <th className="pg-th pg-th--center">
                      <div className="pg-hdr-col pg-hdr-col--center">
                        <span className="pg-bar pg-bar--var" />
                        <span>ΔPY</span>
                      </div>
                    </th>
                  )}
                  {config.showDeltaPctPin && (
                    <th className="pg-th pg-th--center">
                      <div className="pg-hdr-col pg-hdr-col--center">
                        <span className="pg-bar pg-bar--var" />
                        <span>ΔPY%</span>
                      </div>
                    </th>
                  )}
                </>
              )}
              {showFC && (
                <th className="pg-th pg-th--num">
                  <div className="pg-hdr-col">
                    <span className="pg-bar pg-bar--fc" />
                    <span>FC</span>
                  </div>
                </th>
              )}
              {showComments && <th className="pg-th pg-th--comment">Executive Notes</th>}
            </tr>
          </thead>

          <tbody>
            {visibleRows.map((row) => {
              const isSelected = selectedRowId === row.id;
              const isDimmed = selectedRowId !== null && !isSelected;
              const isCollapsed = collapsed.has(row.id);

              const renderDeltaBar = (v: FlatRow["vsPL"], maxDelta: number) => {
                const w = 108;
                const h = 22;
                const c = w / 2;
                const ratio = Math.min(1, Math.abs(v.delta) / maxDelta);
                const bw = Math.max(Math.abs(v.delta) < 1e-9 ? 0 : 2.5, ratio * 42);
                const right = v.isFavorable === true || (v.isFavorable === null && v.delta >= 0);
                const fill = v.isFavorable === true ? posColor : v.isFavorable === false ? negColor : "#94a3b8";
                return (
                  <div className="pg-delta-cell">
                    <span className="pg-delta-val" style={{ color: fill }}>
                      {formatNum(
                        v.delta,
                        scales.divisor,
                        scales.suffix,
                        config.currencySymbol,
                        config.decimals,
                        config.negativeStyle,
                        true,
                        true
                      )}
                    </span>
                    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
                      <line x1={c} y1={1} x2={c} y2={h - 1} stroke={axisColor} strokeWidth="1" />
                      {bw > 0 && (
                        <rect x={right ? c : c - bw} y={5.5} width={bw} height={11} rx="1.5" fill={fill} />
                      )}
                    </svg>
                  </div>
                );
              };

              const renderPin = (v: FlatRow["vsPL"]) => {
                const w = 88;
                const h = 22;
                const c = w / 2;
                const absP = Math.abs(v.deltaPct ?? 0);
                const isOutlier = absP > pctCap;
                const stem = Math.max(absP < 0.0005 ? 0 : 3, Math.min(1, absP / pctCap) * 32);
                const right = v.isFavorable === true || (v.isFavorable === null && (v.deltaPct ?? 0) >= 0);
                const fill = v.isFavorable === true ? posColor : v.isFavorable === false ? negColor : "#94a3b8";
                const tip = right ? c + stem : c - stem;

                return (
                  <div className="pg-delta-cell">
                    <span className="pg-delta-val pg-delta-val--pct" style={{ color: fill }}>
                      {formatPct(v.deltaPct)}
                    </span>
                    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
                      <line x1={c} y1={1} x2={c} y2={h - 1} stroke={axisColor} strokeWidth="1" />
                      {stem > 0 && (
                        <>
                          <line x1={c} y1={h / 2} x2={tip} y2={h / 2} stroke={fill} strokeWidth="2" />
                          {isOutlier ? (
                            <polygon
                              points={
                                right
                                  ? `${tip + 4},${h / 2} ${tip - 2},${h / 2 - 4} ${tip - 2},${h / 2 + 4}`
                                  : `${tip - 4},${h / 2} ${tip + 2},${h / 2 - 4} ${tip + 2},${h / 2 + 4}`
                              }
                              fill={fill}
                            />
                          ) : (
                            <circle cx={tip} cy={h / 2} r={3.6} fill={fill} />
                          )}
                        </>
                      )}
                    </svg>
                  </div>
                );
              };

              const baseVal = showPL ? row.plan : row.previousYear;
              const acBarW = Math.min(84, (Math.abs(row.actual) / scales.maxAbsValue) * 84);
              const blBarW = Math.min(84, (Math.abs(baseVal) / scales.maxAbsValue) * 84);

              return (
                <tr
                  key={row.id}
                  data-rid={row.id}
                  style={{ height: `${rowHeight}px` }}
                  className={[
                    "pg-tr",
                    row.rowKind === "subtotal" ? "pg-tr--sub" : "",
                    row.rowKind === "total" ? "pg-tr--tot" : "",
                    row.rowKind === "total" && pro && config.showDoubleUnderline ? "pg-tr--double" : "",
                    isSelected ? "pg-tr--selected" : "",
                    isDimmed ? "pg-tr--dimmed" : ""
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => onSelectRow(isSelected ? null : row)}
                  onMouseEnter={(e) => setHoveredRow({ row, x: e.clientX, y: e.clientY })}
                  onMouseMove={(e) => setHoveredRow({ row, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <td className="pg-td pg-td--cat">
                    <div className="pg-cat-wrap" style={{ paddingLeft: `${row.level * 16 + 6}px` }}>
                      {row.hasChildren ? (
                        <button
                          type="button"
                          className="pg-chev"
                          onClick={(e) => toggleCollapse(row.id, e)}
                          aria-label={isCollapsed ? "Expand" : "Collapse"}
                        >
                          {isCollapsed ? "▸" : "▾"}
                        </button>
                      ) : (
                        <span className="pg-chev-gap" />
                      )}
                      <span className="pg-cat-txt">{row.label}</span>
                      {row.isInverted && (
                        <span className="pg-inv" title="Expense row: lower than baseline is favorable">
                          −
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="pg-td pg-td--num pg-td--ac">
                    {formatNum(
                      row.actual,
                      scales.divisor,
                      scales.suffix,
                      config.currencySymbol,
                      config.decimals,
                      config.negativeStyle
                    )}
                  </td>

                  {showBullet && (
                    <td className="pg-td pg-td--center">
                      <svg width={96} height={22} viewBox="0 0 96 22" aria-hidden="true">
                        <line x1={6} y1={2} x2={6} y2={20} stroke="#cbd5e1" strokeWidth="1" />
                        <rect
                          x={6}
                          y={4}
                          width={Math.max(1.5, blBarW)}
                          height={14}
                          fill="none"
                          stroke={config.highContrast ? "#e2e8f0" : "#64748b"}
                          strokeWidth="1.2"
                          rx="1"
                        />
                        <rect
                          x={6}
                          y={6.5}
                          width={Math.max(1.5, acBarW)}
                          height={9}
                          fill={config.highContrast ? "#ffffff" : row.rowKind !== "normal" ? "#0f172a" : "#334155"}
                          rx="1"
                        />
                        <line
                          x1={6 + blBarW}
                          y1={3}
                          x2={6 + blBarW}
                          y2={19}
                          stroke={config.highContrast ? "#38bdf8" : "#0f172a"}
                          strokeWidth="1.6"
                        />
                      </svg>
                    </td>
                  )}

                  {showPL && (
                    <>
                      <td className="pg-td pg-td--num">
                        {formatNum(
                          row.plan,
                          scales.divisor,
                          scales.suffix,
                          config.currencySymbol,
                          config.decimals,
                          config.negativeStyle
                        )}
                      </td>
                      {config.showDeltaBar && (
                        <td className="pg-td">{renderDeltaBar(row.vsPL, scales.maxAbsDeltaPL)}</td>
                      )}
                      {config.showDeltaPctPin && <td className="pg-td">{renderPin(row.vsPL)}</td>}
                    </>
                  )}

                  {showPY && (
                    <>
                      <td className="pg-td pg-td--num">
                        {formatNum(
                          row.previousYear,
                          scales.divisor,
                          scales.suffix,
                          config.currencySymbol,
                          config.decimals,
                          config.negativeStyle
                        )}
                      </td>
                      {config.showDeltaBar && (
                        <td className="pg-td">{renderDeltaBar(row.vsPY, scales.maxAbsDeltaPY)}</td>
                      )}
                      {config.showDeltaPctPin && <td className="pg-td">{renderPin(row.vsPY)}</td>}
                    </>
                  )}

                  {showFC && (
                    <td className="pg-td pg-td--num pg-td--fc">
                      {formatNum(
                        row.forecast,
                        scales.divisor,
                        scales.suffix,
                        config.currencySymbol,
                        config.decimals,
                        config.negativeStyle
                      )}
                    </td>
                  )}

                  {showComments && (
                    <td className="pg-td pg-td--comment" title={row.comment || ""}>
                      {row.comment || <span className="pg-muted">—</span>}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {hoveredRow && (
        <div
          className="pg-tooltip"
          style={{
            left: Math.min(window.innerWidth - 290, hoveredRow.x + 16),
            top: Math.min(window.innerHeight - 210, hoveredRow.y + 14)
          }}
        >
          <div className="pg-tt-head">
            <strong>{hoveredRow.row.label}</strong>
            {hoveredRow.row.isInverted && <span className="pg-tt-tag">Expense (inverted)</span>}
          </div>
          <div className="pg-tt-grid">
            <span>Actual (AC)</span>
            <strong>
              {formatNum(
                hoveredRow.row.actual,
                scales.divisor,
                scales.suffix,
                config.currencySymbol,
                config.decimals,
                config.negativeStyle
              )}
            </strong>
            <span>Plan (PL)</span>
            <span>
              {formatNum(
                hoveredRow.row.plan,
                scales.divisor,
                scales.suffix,
                config.currencySymbol,
                config.decimals,
                config.negativeStyle
              )}
            </span>
            <span>Δ vs Plan</span>
            <strong style={{ color: hoveredRow.row.vsPL.isFavorable ? posColor : negColor }}>
              {formatNum(
                hoveredRow.row.vsPL.delta,
                scales.divisor,
                scales.suffix,
                config.currencySymbol,
                config.decimals,
                config.negativeStyle,
                true
              )}{" "}
              ({formatPct(hoveredRow.row.vsPL.deltaPct)})
            </strong>
            <span>Δ vs Prior Year</span>
            <strong style={{ color: hoveredRow.row.vsPY.isFavorable ? posColor : negColor }}>
              {formatNum(
                hoveredRow.row.vsPY.delta,
                scales.divisor,
                scales.suffix,
                config.currencySymbol,
                config.decimals,
                config.negativeStyle,
                true
              )}{" "}
              ({formatPct(hoveredRow.row.vsPY.deltaPct)})
            </strong>
          </div>
          {hoveredRow.row.comment && <div className="pg-tt-note">{hoveredRow.row.comment}</div>}
        </div>
      )}
    </div>
  );
};
