import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileSpreadsheet,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles
} from "lucide-react";
import { IBCSPlaygroundTable, PlaygroundConfig } from "./components/IBCSPlaygroundTable";
import { SITE_CONFIG } from "./config/siteConfig";
import { SAMPLE_DATASETS } from "./data/sampleDatasets";

type PageTab = "playground" | "pricing" | "support" | "privacy" | "terms";

const VALID_TABS: PageTab[] = ["playground", "pricing", "support", "privacy", "terms"];

function readTabFromHash(): PageTab {
  const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase() as PageTab;
  return VALID_TABS.includes(hash) ? hash : "playground";
}

const SAMPLE_DAX = `-- 1. Actual (AC)
AC Amount = SUM('GL_Facts'[ActualAmount])

-- 2. Plan / Budget (PL)
PL Amount = SUM('GL_Facts'[BudgetAmount])

-- 3. Previous Year (PY)
PY Amount = CALCULATE([AC Amount], SAMEPERIODLASTYEAR('Date'[Date]))

-- 4. Invert Sign Flag [Pro] (1 = Cost/Expense where below Plan is Green)
Invert Variance =
IF(
    SELECTEDVALUE('ChartOfAccounts'[AccountClass]) IN { "COGS", "OpEx", "Tax", "Expense" },
    1,
    0
)

-- 5. Executive Comment [Pro] (Optional inline boardroom commentary)
Variance Note = SELECTEDVALUE('BoardComments'[Commentary])`;

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PageTab>(() => readTabFromHash());

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);
  const [datasetId, setDatasetId] = useState<string>(SAMPLE_DATASETS[0].id);
  const [selectedRowLabel, setSelectedRowLabel] = useState<string | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [copiedDax, setCopiedDax] = useState(false);

  const activeDataset = SAMPLE_DATASETS.find((d) => d.id === datasetId) || SAMPLE_DATASETS[0];

  const buildDefaultConfig = (currency: string): PlaygroundConfig => ({
    tierMode: "pro",
    themePreset: "ibcs",
    density: "standard",
    comparisonMode: "both",
    displayUnits: "auto",
    currencySymbol: currency,
    decimals: 1,
    negativeStyle: "parentheses",
    positiveColor: "#16803C",
    negativeColor: "#DC2626",
    showBulletColumn: true,
    showDeltaBar: true,
    showDeltaPctPin: true,
    autoInvertExpenses: true,
    highlightSubtotals: true,
    showDoubleUnderline: true,
    showComments: true,
    showForecast: true,
    highContrast: false,
    pctOutlierCap: 50
  });

  const [config, setConfig] = useState<PlaygroundConfig>(() => buildDefaultConfig(activeDataset.currency));

  const switchTab = (tab: PageTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.history.replaceState(null, "", `#${tab}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const switchDataset = (id: string) => {
    const ds = SAMPLE_DATASETS.find((d) => d.id === id) || SAMPLE_DATASETS[0];
    setDatasetId(ds.id);
    setSelectedRowId(null);
    setSelectedRowLabel(null);
    setConfig((prev) => ({ ...prev, currencySymbol: ds.currency }));
  };

  const updateCfg = <K extends keyof PlaygroundConfig>(key: K, value: PlaygroundConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const copyDax = () => {
    navigator.clipboard?.writeText(SAMPLE_DAX);
    setCopiedDax(true);
    setTimeout(() => setCopiedDax(false), 1800);
  };

  return (
    <div className="site-shell">
      <header className="site-nav">
        <div className="site-nav-inner">
          <div className="brand" onClick={() => switchTab("playground")}>
            <div className="brand-mark" aria-hidden="true">
              <span className="bm-axis" />
              <span className="bm-pos-1" />
              <span className="bm-neg" />
              <span className="bm-pos-2" />
            </div>
            <div>
              <div className="brand-name">{SITE_CONFIG.brandName}</div>
              <div className="brand-sub">{SITE_CONFIG.tagline}</div>
            </div>
          </div>

          <nav className="nav-links" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-btn ${activeTab === "playground" ? "nav-btn--active" : ""}`}
              onClick={() => switchTab("playground")}
            >
              Live Playground
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === "pricing" ? "nav-btn--active" : ""}`}
              onClick={() => switchTab("pricing")}
            >
              Pricing &amp; AppSource
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === "support" ? "nav-btn--active" : ""}`}
              onClick={() => switchTab("support")}
            >
              Setup &amp; DAX
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === "privacy" ? "nav-btn--active" : ""}`}
              onClick={() => switchTab("privacy")}
            >
              Privacy
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === "terms" ? "nav-btn--active" : ""}`}
              onClick={() => switchTab("terms")}
            >
              Terms / EULA
            </button>
          </nav>

          <div className="nav-cta">
            <span className="cert-pill">
              <ShieldCheck size={14} /> 0 External Calls · Certified-Ready
            </span>
          </div>
        </div>
      </header>

      <main className="site-main">
        {activeTab === "playground" && (
          <>
            <section className="hero-strip">
              <div className="hero-copy">
                <div className="hero-eyebrow">
                  <Sparkles size={13} /> Microsoft AppSource Custom Visual · 100% Client-Side
                </div>
                <h1>Executive P&amp;L &amp; IBCS Variance Tables in Power BI</h1>
                <p>
                  Turn raw General Ledger tables into boardroom-ready Income Statements with inline diverging Δ
                  bars, IBCS Δ% pin charts, automatic cost variance inversion, accounting double-underlines, and
                  native cross-filtering. Zero servers, zero data leaves Power BI.
                </p>
              </div>
              <div className="hero-metrics">
                <div className="metric-card">
                  <div className="metric-val">$0</div>
                  <div className="metric-lbl">Server &amp; Cloud Infra</div>
                </div>
                <div className="metric-card">
                  <div className="metric-val">{SITE_CONFIG.pricing.proMonthly}</div>
                  <div className="metric-lbl">Pro / user / mo (AppSource)</div>
                </div>
                <div className="metric-card">
                  <div className="metric-val">100%</div>
                  <div className="metric-lbl">In-Browser · Export PDF/PPTX</div>
                </div>
              </div>
            </section>

            <section className="playground-section">
              <div className="dataset-bar">
                <div className="dataset-pills">
                  {SAMPLE_DATASETS.map((ds) => (
                    <button
                      key={ds.id}
                      type="button"
                      className={`ds-pill ${datasetId === ds.id ? "ds-pill--active" : ""}`}
                      onClick={() => switchDataset(ds.id)}
                    >
                      <FileSpreadsheet size={14} />
                      <span>{ds.name}</span>
                    </button>
                  ))}
                </div>

                <div className="tier-toggle" role="group" aria-label="License tier preview">
                  <button
                    type="button"
                    className={`tier-btn ${config.tierMode === "free" ? "tier-btn--active" : ""}`}
                    onClick={() => updateCfg("tierMode", "free")}
                  >
                    Free Core
                  </button>
                  <button
                    type="button"
                    className={`tier-btn ${config.tierMode === "pro" ? "tier-btn--active-pro" : ""}`}
                    onClick={() => updateCfg("tierMode", "pro")}
                  >
                    ClearPL Pro
                  </button>
                </div>
              </div>

              <div className="workspace-grid">
                <div className="canvas-col">
                  <div className="canvas-header">
                    <div>
                      <div className="canvas-title">{activeDataset.name}</div>
                      <div className="canvas-sub">
                        {activeDataset.subtitle} · {activeDataset.period}
                      </div>
                    </div>
                    {selectedRowLabel ? (
                      <div className="crossfilter-chip">
                        <span>Cross-filtering report by: <strong>{selectedRowLabel}</strong></span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRowId(null);
                            setSelectedRowLabel(null);
                          }}
                        >
                          Clear
                        </button>
                      </div>
                    ) : (
                      <span className="canvas-hint">
                        Click any row to test Power BI cross-filtering · Click ▾ to collapse hierarchy
                      </span>
                    )}
                  </div>

                  <IBCSPlaygroundTable
                    nodes={activeDataset.rows}
                    config={config}
                    selectedRowId={selectedRowId}
                    onSelectRow={(row) => {
                      setSelectedRowId(row?.id ?? null);
                      setSelectedRowLabel(row?.label ?? null);
                    }}
                  />
                </div>

                <aside className="pane-col" aria-label="Power BI Formatting Pane Simulator">
                  <div className="pane-header" style={{ justifyContent: "space-between" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                      <SlidersHorizontal size={15} />
                      <span>Power BI Format Pane</span>
                    </span>
                    <button
                      type="button"
                      className="pane-reset-btn"
                      onClick={() => setConfig(buildDefaultConfig(activeDataset.currency))}
                    >
                      Reset
                    </button>
                  </div>

                  <div className="pane-group">
                    <div className="pane-group-title">Comparison &amp; Theme</div>
                    <label className="pane-field">
                      <span>Comparison Mode</span>
                      <select
                        value={config.comparisonMode}
                        onChange={(e) => updateCfg("comparisonMode", e.target.value as PlaygroundConfig["comparisonMode"])}
                      >
                        <option value="pl">Actual vs Plan (PL)</option>
                        <option value="py">Actual vs Prior Year (PY)</option>
                        <option value="both">Dual: AC vs PL &amp; PY [Pro]</option>
                      </select>
                    </label>
                    <label className="pane-field">
                      <span>Theme Preset</span>
                      <select
                        value={config.themePreset}
                        onChange={(e) => updateCfg("themePreset", e.target.value as PlaygroundConfig["themePreset"])}
                      >
                        <option value="ibcs">IBCS Classic</option>
                        <option value="slate">Executive Slate [Pro]</option>
                        <option value="compact">Compact CFO [Pro]</option>
                      </select>
                    </label>
                    <label className="pane-field">
                      <span>Row Density</span>
                      <select
                        value={config.density}
                        onChange={(e) => updateCfg("density", e.target.value as PlaygroundConfig["density"])}
                      >
                        <option value="compact">Compact</option>
                        <option value="standard">Standard</option>
                        <option value="comfortable">Comfortable</option>
                      </select>
                    </label>
                  </div>

                  <div className="pane-group">
                    <div className="pane-group-title">Number Formatting</div>
                    <div className="pane-row-2">
                      <label className="pane-field">
                        <span>Units</span>
                        <select
                          value={config.displayUnits}
                          onChange={(e) => updateCfg("displayUnits", e.target.value as PlaygroundConfig["displayUnits"])}
                        >
                          <option value="auto">Auto</option>
                          <option value="thousands">Thousands (K)</option>
                          <option value="millions">Millions (M)</option>
                          <option value="none">None</option>
                        </select>
                      </label>
                      <label className="pane-field">
                        <span>Currency</span>
                        <input
                          type="text"
                          value={config.currencySymbol}
                          maxLength={4}
                          onChange={(e) => updateCfg("currencySymbol", e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="pane-row-2">
                      <label className="pane-field">
                        <span>Negatives</span>
                        <select
                          value={config.negativeStyle}
                          onChange={(e) => updateCfg("negativeStyle", e.target.value as PlaygroundConfig["negativeStyle"])}
                        >
                          <option value="parentheses">(12.4)</option>
                          <option value="minus">-12.4</option>
                        </select>
                      </label>
                      <label className="pane-field">
                        <span>Decimals</span>
                        <select
                          value={config.decimals}
                          onChange={(e) => updateCfg("decimals", Number(e.target.value))}
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="pane-group">
                    <div className="pane-group-title">IBCS Colors &amp; Pin Cap</div>
                    <div className="pane-row-2">
                      <label className="pane-field">
                        <span>Favorable</span>
                        <input
                          type="color"
                          value={config.positiveColor}
                          onChange={(e) => updateCfg("positiveColor", e.target.value)}
                          style={{ height: "30px", padding: "2px" }}
                        />
                      </label>
                      <label className="pane-field">
                        <span>Unfavorable</span>
                        <input
                          type="color"
                          value={config.negativeColor}
                          onChange={(e) => updateCfg("negativeColor", e.target.value)}
                          style={{ height: "30px", padding: "2px" }}
                        />
                      </label>
                    </div>
                    <label className="pane-field">
                      <span>Δ% Outlier Cap: ±{config.pctOutlierCap}%</span>
                      <input
                        type="range"
                        min={15}
                        max={150}
                        step={5}
                        value={config.pctOutlierCap}
                        onChange={(e) => updateCfg("pctOutlierCap", Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <div className="pane-group">
                    <div className="pane-group-title">IBCS Charts &amp; P&amp;L Rules</div>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.showBulletColumn}
                        onChange={(e) => updateCfg("showBulletColumn", e.target.checked)}
                      />
                      <span>AC vs Target Bullet [Pro]</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.showDeltaBar}
                        onChange={(e) => updateCfg("showDeltaBar", e.target.checked)}
                      />
                      <span>Δ Absolute Variance Bar</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.showDeltaPctPin}
                        onChange={(e) => updateCfg("showDeltaPctPin", e.target.checked)}
                      />
                      <span>Δ% IBCS Pin Chart</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.autoInvertExpenses}
                        onChange={(e) => updateCfg("autoInvertExpenses", e.target.checked)}
                      />
                      <span>Auto-Invert Expenses [Pro]</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.showDoubleUnderline}
                        onChange={(e) => updateCfg("showDoubleUnderline", e.target.checked)}
                      />
                      <span>Double-Underline Net Income [Pro]</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.showForecast}
                        onChange={(e) => updateCfg("showForecast", e.target.checked)}
                      />
                      <span>Hatched Forecast (FC) [Pro]</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.showComments}
                        onChange={(e) => updateCfg("showComments", e.target.checked)}
                      />
                      <span>Executive Comments Column [Pro]</span>
                    </label>
                    <label className="pane-toggle">
                      <input
                        type="checkbox"
                        checked={config.highContrast}
                        onChange={(e) => updateCfg("highContrast", e.target.checked)}
                      />
                      <span>Power BI High Contrast Preview</span>
                    </label>
                  </div>
                </aside>
              </div>
            </section>
          </>
        )}

        {activeTab === "pricing" && (
          <section className="content-page">
            <div className="page-head">
              <div className="hero-eyebrow">
                <BarChart3 size={13} /> Microsoft AppSource Transactable Licensing · Zero External Billing
              </div>
              <h2>Simple, Transparent Pricing Built for Finance Teams</h2>
              <p>
                Purchased and assigned directly inside Microsoft 365 Admin Center via Power BI&apos;s native
                Licensing API. Start free in Power BI Desktop, upgrade seats in one click when ready for board reporting.
              </p>
            </div>

            <div className="pricing-grid">
              <div className="price-card">
                <div className="price-tier">Free Core</div>
                <div className="price-amount">
                  $0 <span>/ user / mo</span>
                </div>
                <p className="price-desc">Ideal for individual analysts building clean IBCS variance tables.</p>
                <ul className="price-list">
                  <li><Check size={15} /> Unlimited P&amp;L rows &amp; multi-level hierarchy</li>
                  <li><Check size={15} /> Actual vs Plan OR Actual vs Prior Year</li>
                  <li><Check size={15} /> Diverging Δ bar &amp; Δ% IBCS pin charts</li>
                  <li><Check size={15} /> Native cross-filtering, tooltips &amp; High Contrast</li>
                  <li><Check size={15} /> Export to PDF &amp; PowerPoint ready</li>
                </ul>
              </div>

              <div className="price-card price-card--featured">
                <div className="featured-tag">MOST POPULAR</div>
                <div className="price-tier">ClearPL Pro</div>
                <div className="price-amount">
                  {SITE_CONFIG.pricing.proMonthly} <span>/ user / mo</span>
                </div>
                <div className="price-annual">
                  or {SITE_CONFIG.pricing.proAnnual} / user / year ({SITE_CONFIG.pricing.annualSavingsNote}) via Microsoft AppSource
                </div>
                <p className="price-desc">Complete CFO &amp; FP&amp;A boardroom suite with zero server overhead.</p>
                <ul className="price-list">
                  <li><Check size={15} /> Everything in Free Core</li>
                  <li><Check size={15} /> Dual Variance Mode (AC vs PL &amp; PY side-by-side)</li>
                  <li><Check size={15} /> Smart Expense/Cost Variance Inversion (rule + DAX flag)</li>
                  <li><Check size={15} /> Accounting Subtotals &amp; Double-Underline Net Income</li>
                  <li><Check size={15} /> Integrated AC vs Target Bullet Column</li>
                  <li><Check size={15} /> Hatched Forecast (FC) &amp; Executive Comments Column</li>
                  <li><Check size={15} /> Executive Slate &amp; Compact CFO Theme Presets</li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {activeTab === "support" && (
          <section className="content-page">
            <div className="page-head">
              <div className="hero-eyebrow">
                <Code2 size={13} /> Documentation &amp; Support
              </div>
              <h2>Quick Setup in Power BI Desktop (3 Minutes)</h2>
              <p>
                Import <code>clearplIbcsVisual.pbiviz</code> via <strong>Visualizations → ... → Import a visual from a file</strong>,
                or install directly from Microsoft AppSource once published.
              </p>
            </div>

            <div className="doc-grid">
              <div className="doc-card">
                <h3>1. Map Data Fields</h3>
                <ul>
                  <li><strong>P&amp;L Category / Hierarchy:</strong> Drag 1 to 6 hierarchy columns (e.g., Statement Group → Line Item).</li>
                  <li><strong>Actual (AC):</strong> Primary actual measure.</li>
                  <li><strong>Plan (PL) &amp; Previous Year (PY):</strong> Comparison baselines.</li>
                  <li><strong>Forecast (FC) [Pro]:</strong> Optional hatched IBCS forecast column.</li>
                  <li><strong>Invert Sign [Pro]:</strong> Optional DAX measure returning <code>1</code> for expense/cost rows.</li>
                  <li><strong>Executive Comment [Pro]:</strong> Optional text measure for inline commentary.</li>
                </ul>
              </div>

              <div className="doc-card">
                <div className="code-head">
                  <h3>2. Copy-Paste DAX Starter Measures</h3>
                  <button type="button" className="copy-btn" onClick={copyDax}>
                    {copiedDax ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                    <span>{copiedDax ? "Copied" : "Copy DAX"}</span>
                  </button>
                </div>
                <pre className="code-block"><code>{SAMPLE_DAX}</code></pre>
              </div>
            </div>

            <div className="support-box">
              <strong>Need Help or Enterprise Volume Licensing?</strong>
              <span>Email {SITE_CONFIG.supportEmail} · Response SLA within 1 business day.</span>
            </div>
          </section>
        )}

        {activeTab === "privacy" && (
          <section className="content-page">
            <div className="page-head">
              <div className="hero-eyebrow">
                <Lock size={13} /> AppSource Certification &amp; Privacy Policy
              </div>
              <h2>Zero Data Collection. 100% Client-Side Execution.</h2>
              <p>Effective Date: {SITE_CONFIG.effectiveDate} · {SITE_CONFIG.companyName}</p>
            </div>

            <div className="privacy-card">
              <h3>1. Data Processing &amp; External Network Calls</h3>
              <p>
                ClearPL executes exclusively inside your local Power BI Desktop or Power BI Service sandbox. The
                visual declares <code>&quot;privileges&quot;: []</code> in its Power BI manifest and makes{" "}
                <strong>zero external HTTP requests</strong>, transmits zero financial records, and stores zero data on
                external servers.
              </p>

              <h3>2. Licensing Verification</h3>
              <p>
                Subscription entitlements are verified solely through Microsoft Power BI&apos;s native{" "}
                <code>IVisualLicenseManager</code> API. ClearPL never accesses user credentials, tenant identifiers, or
                payment information.
              </p>

              <h3>3. Power BI Certification Compliance</h3>
              <p>
                ClearPL adheres strictly to Microsoft Power BI Certification guidelines: no third-party telemetry, no
                unsafe DOM injection, full High Contrast accessibility support, and compliant Export to PDF / PowerPoint
                rendering events (<code>renderingStarted</code> / <code>renderingFinished</code>).
              </p>

              <h3>4. Contact</h3>
              <p>For privacy, security questionnaires, or SOC/compliance inquiries: <strong>{SITE_CONFIG.supportEmail}</strong>.</p>
            </div>
          </section>
        )}

        {activeTab === "terms" && (
          <section className="content-page">
            <div className="page-head">
              <div className="hero-eyebrow">
                <ShieldCheck size={13} /> End-User License Agreement (EULA)
              </div>
              <h2>Terms of Use &amp; Software License</h2>
              <p>Effective Date: {SITE_CONFIG.effectiveDate} · {SITE_CONFIG.companyName}</p>
            </div>

            <div className="privacy-card">
              <h3>1. License Grant</h3>
              <p>
                {SITE_CONFIG.companyName} grants you a non-exclusive, non-transferable license to use the {SITE_CONFIG.brandName} Power BI
                Custom Visual within Microsoft Power BI Desktop, Power BI Service, and Power BI Embedded in accordance
                with your active Microsoft AppSource tier (Free Core or paid Pro/Enterprise seat assignment).
              </p>

              <h3>2. Billing, Renewals &amp; Seat Assignment</h3>
              <p>
                Paid subscriptions are transacted and managed exclusively through Microsoft AppSource and the Microsoft
                365 Admin Center. Seat assignment, cancellation, and refund terms follow Microsoft Commercial
                Marketplace policies.
              </p>

              <h3>3. Acceptable Use &amp; Restrictions</h3>
              <p>
                You may distribute Power BI reports (<code>.pbix</code>, PDF, PowerPoint) created with ClearPL inside
                your organization. Reverse-engineering, reselling, or redistributing the packaged <code>.pbiviz</code>{" "}
                binary as a standalone product is prohibited.
              </p>

              <h3>4. Disclaimer &amp; Limitation of Liability</h3>
              <p>
                ClearPL is provided &quot;as is&quot; for financial visualization and reporting. Users remain
                responsible for validating underlying DAX calculations, accounting policies, and regulatory filings.
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
