/**
 * dsh-django-hardener — Browser UI (Apple HIG Django Hardener Workbench, zero external deps).
 */
window.__ModuleLoader__.load({
  id: "dsh-django-hardener",
  factory: (require) => {
    const React = require("react");
    const { useState, useEffect, useCallback } = React;
    const h = React.createElement;

    const PANEL_ID = "dsh-django-hardener-panel";
    const SIDE_ID = "dsh-django-hardener-side";
    const API_BASE = "/dsh-django-hardener/api";
    const STYLE_ID = "dsh-django-hardener-style";

    const I18N = {
      "en": {
        "filesScanned": "Files",
        "critical": "Critical",
        "liveAlerts": "Live Alerts",
        "scanning": "Auditing...",
        "title": "Django Hardener",
        "subtitle": "DEBUG=True · ALLOWED_HOSTS=['*'] · @csrf_exempt · mark_safe(f'') · Insecure Cookies",
        "auditTab": "Django Risks",
        "guardTab": "Settings Gen",
        "hits": "Django Risks",
        "scanBtn": "Audit Django Code",
        "genBtn": "Generate Prod Settings",
        "noScan": "Click Audit Django Code to catch exposed stack traces, Host poisoning, and XSS.",
        "cleanMsg": "Django settings enforce HTTPS cookies, strict ALLOWED_HOSTS, and safe templates."
      },
      "zh": {
        "filesScanned": "已扫文件",
        "critical": "高危",
        "liveAlerts": "写入告警",
        "scanning": "正在审计...",
        "title": "Django Hardener 配置与视图加固",
        "subtitle": "开启 DEBUG · 通配主机列表 · 豁免 CSRF · mark_safe 拼接 XSS · 缺安全 Cookie",
        "auditTab": "Django 风险",
        "guardTab": "生产配置生成",
        "hits": "Django 风险",
        "scanBtn": "审计 Django 代码",
        "genBtn": "生成生产安全配置",
        "noScan": "点击「审计 Django 代码」，抓出错误页泄露全部环境变量与免 CSRF 漏洞。",
        "cleanMsg": "Django DEBUG、主机白名单、CSRF 与全站 HTTPS Cookie 均已锁定！"
      }
    };

    const CSS = `
.dj-root { --dj-bg:#f5f5f7; --dj-surface:#ffffff; --dj-glass:rgba(255,255,255,0.78); --dj-fill:rgba(118,118,128,0.12); --dj-border:rgba(60,60,67,0.12); --dj-text:#1d1d1f; --dj-text-2:rgba(29,29,31,0.68); --dj-blue:#0071e3; --dj-green:#248a3d; --dj-red:#d70015; --dj-red-tint:rgba(255,59,48,0.14); --dj-font:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC",sans-serif; --dj-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace; font-family:var(--dj-font); color:var(--dj-text); background:var(--dj-bg); height:100%; display:flex; flex-direction:column; overflow:hidden; -webkit-font-smoothing:antialiased; }
html.dark .dj-root,[data-theme="dark"] .dj-root,[data-color-mode="dark"] .dj-root { --dj-bg:#000000; --dj-surface:#1c1c1e; --dj-glass:rgba(28,28,30,0.78); --dj-fill:rgba(118,118,128,0.24); --dj-border:rgba(255,255,255,0.12); --dj-text:#f5f5f7; --dj-text-2:rgba(245,245,247,0.70); --dj-blue:#0a84ff; --dj-green:#30d158; --dj-red:#ff453a; --dj-red-tint:rgba(255,69,58,0.18); }
@media (prefers-color-scheme:dark) { .dj-root { --dj-bg:#000000; --dj-surface:#1c1c1e; --dj-glass:rgba(28,28,30,0.78); --dj-fill:rgba(118,118,128,0.24); --dj-border:rgba(255,255,255,0.12); --dj-text:#f5f5f7; --dj-text-2:rgba(245,245,247,0.70); --dj-blue:#0a84ff; --dj-green:#30d158; --dj-red:#ff453a; --dj-red-tint:rgba(255,69,58,0.18); } }
.dj-num { font-variant-numeric:tabular-nums; }
.dj-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 16px; background:var(--dj-glass); backdrop-filter:blur(20px) saturate(180%); border-bottom:1px solid var(--dj-border); flex-wrap:wrap; }
.dj-seg { display:inline-flex; padding:2px; gap:2px; background:var(--dj-fill); border-radius:10px; }
.dj-seg button { border:0; background:transparent; color:var(--dj-text-2); font-size:12px; font-weight:500; padding:4px 10px; border-radius:8px; cursor:pointer; }
.dj-seg button[aria-selected="true"] { background:var(--dj-surface); color:var(--dj-text); box-shadow:0 1px 3px rgba(0,0,0,0.12); }
.dj-btn { border:0; border-radius:9999px; font-size:12px; font-weight:500; padding:6px 13px; cursor:pointer; background:var(--dj-fill); color:var(--dj-text); }
.dj-btn-primary { background:var(--dj-blue); color:#fff; }
.dj-body { flex:1; overflow-y:auto; padding:14px 16px; display:flex; flex-direction:column; gap:12px; }
.dj-bento { display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; }
.dj-card { background:var(--dj-surface); border:1px solid var(--dj-border); border-radius:14px; padding:13px 15px; }
.dj-kpi-label { font-size:11px; color:var(--dj-text-2); font-weight:500; }
.dj-kpi-val { font-size:21px; font-weight:600; letter-spacing:-0.025em; margin-top:3px; }
.dj-pill { display:inline-flex; align-items:center; gap:6px; padding:3px 9px; border-radius:9999px; font-size:11px; font-weight:600; border:1px solid var(--dj-border); background:var(--dj-fill); cursor:pointer; }
.dj-badge { display:inline-flex; align-items:center; padding:2px 8px; border-radius:9999px; font-size:11px; font-weight:600; }
.dj-area { width:100%; min-height:110px; box-sizing:border-box; background:var(--dj-fill); border:1px solid transparent; border-radius:10px; padding:9px 11px; color:var(--dj-text); font-family:var(--dj-mono); font-size:12px; outline:none; resize:vertical; }
`;

    function ensureStyle() { if (typeof document !== "undefined" && !document.getElementById(STYLE_ID)) { const el = document.createElement("style"); el.id = STYLE_ID; el.textContent = CSS; document.head.appendChild(el); } }
    function GlyphIcon({ size = 18 }) {
      return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" },
        h("path", { d: "M7 5L7 17L11 17L11 9L7 9M14 9L14 18L11 19M14 5L14.5 5" })
      );
    }
    async function apiFetch(route, opts = {}) { const res = await fetch(`${API_BASE}${route}`, { headers: { "Content-Type": "application/json", ...(opts.headers || {}) }, ...opts }); return res.json(); }
    class ErrorBoundary extends React.Component {
      constructor(props) { super(props); this.state = { error: null }; }
      static getDerivedStateFromError(error) { return { error }; }
      render() { return this.state.error ? h("div", { className: "dj-root", style: { padding: 16 } }, String(this.state.error.message || this.state.error)) : this.props.children; }
    }

    function MainPanel({ defaultLang = "zh" }) {
      const [lang, setLang] = useState(defaultLang);
      const t = I18N[lang] || I18N.en;
      const [tab, setTab] = useState("audit");
      const [state, setState] = useState(null);
      const [scan, setScan] = useState(null);
      const [ifaceIn, setIfaceIn] = useState("allowedHosts=app.example.com,api.example.com hstsSeconds=31536000");
      const [gRes, setGRes] = useState(null);
      const [busy, setBusy] = useState(false);

      useEffect(() => { ensureStyle(); }, []);
      const refresh = useCallback(async () => { try { const r = await apiFetch("/state"); if (r?.ok) { setState(r); if (r.lastScan) setScan(r.lastScan); } } catch {} }, []);
      useEffect(() => { refresh(); }, [refresh]);

      async function runScan() { setBusy(true); try { const r = await apiFetch("/scan", { method: "POST", body: JSON.stringify({}) }); if (r?.ok) setScan(r); } finally { setBusy(false); } }
      async function genGuard() { setBusy(true); try { setGRes(await apiFetch("/generate", { method: "POST", body: JSON.stringify({ input: ifaceIn }) })); } finally { setBusy(false); } }

      return h("div", { className: "dj-root" },
        h("div", { className: "dj-bar" },
          h("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, h(GlyphIcon, { size: 19 }),
            h("div", null, h("div", { style: { fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em" } }, t.title), h("div", { style: { fontSize: 11, color: "var(--dj-text-2)" } }, t.subtitle))
          ),
          h("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            h("div", { className: "dj-seg" },
              h("button", { "aria-selected": tab === "audit", onClick: () => setTab("audit") }, t.auditTab),
              h("button", { "aria-selected": tab === "guard", onClick: () => setTab("guard") }, t.guardTab)
            ),
            h("button", { className: "dj-btn", onClick: () => setLang(lang === "zh" ? "en" : "zh") }, lang === "zh" ? "EN" : "中文"),
            h("button", { className: "dj-btn dj-btn-primary", disabled: busy, onClick: runScan }, busy ? t.scanning : t.scanBtn)
          )
        ),
        h("div", { className: "dj-body" },
          h("div", { className: "dj-bento dj-num" },
            h("div", { className: "dj-card" }, h("div", { className: "dj-kpi-label" }, t.filesScanned), h("div", { className: "dj-kpi-val" }, scan?.filesScanned ?? 0)),
            h("div", { className: "dj-card" }, h("div", { className: "dj-kpi-label" }, t.hits), h("div", { className: "dj-kpi-val", style: { color: (scan?.totalFindings || 0) > 0 ? "var(--dj-red)" : "var(--dj-green)" } }, scan?.totalFindings ?? 0)),
            h("div", { className: "dj-card" }, h("div", { className: "dj-kpi-label" }, t.critical), h("div", { className: "dj-kpi-val", style: { color: (scan?.criticalCount || 0) > 0 ? "var(--dj-red)" : "var(--dj-text)" } }, scan?.criticalCount ?? 0)),
            h("div", { className: "dj-card" }, h("div", { className: "dj-kpi-label" }, t.liveAlerts), h("div", { className: "dj-kpi-val" }, state?.liveAlerts?.length ?? 0))
          ),
          tab === "audit" && (!scan ? h("div", { className: "dj-card", style: { color: "var(--dj-text-2)", fontSize: 13 } }, t.noScan)
            : scan.totalFindings === 0 ? h("div", { className: "dj-card", style: { color: "var(--dj-green)", fontSize: 13, fontWeight: 500 } }, t.cleanMsg)
            : h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } },
                ...scan.findings.slice(0, 60).map((f, idx) => h("div", { key: idx, className: "dj-card" },
                  h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    h("span", { style: { fontFamily: "var(--dj-mono)", fontWeight: 600, fontSize: 12.5 } }, `${f.file}:${f.line}:${f.column}`),
                    h("span", { className: "dj-badge", style: { background: "var(--dj-red-tint)", color: "var(--dj-red)" } }, `${f.severity} · ${f.ruleId}`)
                  ),
                  h("div", { style: { fontSize: 12, color: "var(--dj-text-2)", marginTop: 4 } }, f.message),
                  h("div", { style: { fontSize: 11.5, color: "var(--dj-green)", marginTop: 4 } }, f.fixHint)
                )))),
          tab === "guard" && h("div", { className: "dj-card", style: { display: "flex", flexDirection: "column", gap: 10 } },
            h("textarea", { className: "dj-area", value: ifaceIn, onChange: (e) => setIfaceIn(e.target.value) }),
            h("div", null, h("button", { className: "dj-btn dj-btn-primary", disabled: busy, onClick: genGuard }, t.genBtn)),
            gRes && h("pre", { style: { fontFamily: "var(--dj-mono)", fontSize: 11.5, background: "var(--dj-fill)", padding: "8px 10px", borderRadius: 10, margin: 0, overflowX: "auto" } }, gRes.code || JSON.stringify(gRes, null, 2))
          )
        )
      );
    }

    function HeaderPill({ onClick }) {
      const [scan, setScan] = useState(null);
      useEffect(() => { ensureStyle(); let a = true; const l = async () => { try { const r = await apiFetch("/state"); if (a && r?.ok) setScan(r.lastScan); } catch {} }; l(); const t = setInterval(l, 15000); return () => { a = false; clearInterval(t); }; }, []);
      const c = scan?.totalFindings ?? 0;
      return h("button", { className: "dj-pill dj-num", onClick, title: "Open Django Hardener" },
        h("span", { style: { width: 7, height: 7, borderRadius: "50%", background: !scan ? "#8e8e93" : c > 0 ? "#ff3b30" : "#34c759", display: "inline-block" } }),
        h("span", null, scan ? `DJANGO · ${c} risks` : "DJANGO · Ready")
      );
    }

    function apply(ctx) {
      const lang = String(ctx?.locale?.current || (typeof navigator !== "undefined" ? navigator.language : "zh")).toLowerCase().startsWith("zh") ? "zh" : "en";
      const wrap = () => () => h(ErrorBoundary, null, h(MainPanel, { defaultLang: lang }));
      try {
        ctx.slots?.inject?.("main", function* () { yield ctx.slots.register({ name: "main", key: PANEL_ID }, wrap()); });
        ctx.slots?.inject?.("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: PANEL_ID, order: 151, label: () => "Django Hardener" }, () => h(GlyphIcon, { size: 18 })));
      } catch {}
      try {
        ctx.effect?.(() => ctx.sidebarRightTabs?.register?.({
          id: SIDE_ID, kind: SIDE_ID, priority: "extension", title: () => "Django Hardener",
          guide: [{ id: "djguide", order: 141, title: () => "Django Hardener", description: () => "Django Production Settings & View Security Auditor" }],
        }), "dsh-django-hardener: side tab");
        ctx.slots?.inject?.("sidebar.right.pane.tab", () => ctx.slots.register({ name: "sidebar.right.pane.tab", key: SIDE_ID }, wrap()));
        ctx.slots?.inject?.("conversation.session.header.utilities", () => ctx.slots.register({ name: "conversation.session.header.utilities", id: "dsh-django-hardener-hdr", order: 123 }, () =>
          h(HeaderPill, { onClick: () => ctx.sidebarRight?.open?.({ kind: SIDE_ID }) || ctx.layout?.openPanel?.(PANEL_ID) })
        ));
      } catch {}
    }

    return { apply, inject: ["slots", "locale", "sidebarRightTabs", "sidebarRight", "layout"] };
  },
});
