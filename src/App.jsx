
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const navGroups = [
  { title: "OVERVIEW", items: [{ id: "dashboard", label: "Dashboard", icon: "▦" }] },
  {
    title: "WORKSPACE",
    items: [
      { id: "tester", label: "API Tester", icon: "⌘" },
      { id: "errors", label: "Error Analyzer", icon: "⚡" },
      { id: "compare", label: "Response Compare", icon: "⇄" },
      { id: "monitor", label: "Monitoring", icon: "◉" },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      { id: "analytics", label: "Analytics", icon: "▥" },
      { id: "validator", label: "JSON Validator", icon: "{}" },
      { id: "history", label: "History", icon: "◷" },
    ],
  },
];

const initialHistory = JSON.parse(localStorage.getItem("devpulse-history") || "[]");

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <defs>
            <linearGradient id="pulseGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9B8CFF" />
              <stop offset="100%" stopColor="#46C8F5" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="36" height="36" rx="12" fill="url(#pulseGradient)" />
          <path d="M7 21h7l4-9 6 17 4-8h5" fill="none" stroke="#fff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="brand-copy">
        <strong>DevPulse<span>.</span></strong>
        <small>DEVELOPER WORKSPACE</small>
      </div>
    </div>
  );
}

function Icon({ children }) {
  return <span className="nav-icon">{children}</span>;
}

function PageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="page-intro">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ label, value, note, icon, tone }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function getErrorInfo(status) {
  const errors = {
    400: ["Bad Request", "The request contains invalid data. Check the URL or request body."],
    401: ["Unauthorized", "Authentication is required. Check your API key or token."],
    403: ["Forbidden", "The server understood the request but access is not allowed."],
    404: ["Not Found", "The requested API endpoint could not be found."],
    408: ["Request Timeout", "The server took too long to respond."],
    429: ["Too Many Requests", "The API rate limit may have been exceeded."],
    500: ["Internal Server Error", "Something went wrong on the server side."],
    502: ["Bad Gateway", "The server received an invalid response from another server."],
    503: ["Service Unavailable", "The API service may be temporarily unavailable."],
    504: ["Gateway Timeout", "An upstream server did not respond in time."],
  };
  if (status >= 200 && status < 300) return ["Request Successful", "The server processed your request successfully."];
  return errors[status] || ["Request Failed", "Check the response details and API documentation."];
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [history, setHistory] = useState(initialHistory);
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/posts/1");
  const [body, setBody] = useState('{\n  "title": "DevPulse test",\n  "body": "Testing API",\n  "userId": 1\n}');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [monitorUrl, setMonitorUrl] = useState("https://jsonplaceholder.typicode.com/posts/1");
  const [monitorResult, setMonitorResult] = useState(null);
  const [monitoring, setMonitoring] = useState(false);
  const [jsonInput, setJsonInput] = useState('{\n  "name": "DevPulse",\n  "status": "active"\n}');
  const [jsonOutput, setJsonOutput] = useState(null);
  const [jsonA, setJsonA] = useState('{\n  "name": "DevPulse",\n  "version": 1,\n  "status": "active"\n}');
  const [jsonB, setJsonB] = useState('{\n  "name": "DevPulse",\n  "version": 2,\n  "status": "active"\n}');
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("devpulse-history", JSON.stringify(history));
  }, [history]);

  const totals = useMemo(() => {
    const success = history.filter((item) => item.status >= 200 && item.status < 400).length;
    const average = history.length
      ? Math.round(history.reduce((sum, item) => sum + item.time, 0) / history.length)
      : 0;
    return { total: history.length, success, failed: history.length - success, average };
  }, [history]);

  const filteredHistory = history.filter((item) =>
    `${item.method} ${item.url} ${item.status}`.toLowerCase().includes(search.toLowerCase())
  );

  function notify(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  }

  async function sendRequest() {
    if (!url.trim()) return notify("Please enter an API URL.");
    setLoading(true);
    const started = performance.now();

    try {
      const options = { method, headers: { "Content-Type": "application/json" } };
      if (["POST", "PUT"].includes(method)) {
        options.body = JSON.stringify(JSON.parse(body));
      }
      const response = await fetch(url, options);
      const elapsed = Math.round(performance.now() - started);
      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { data = text; }

      const item = {
        id: Date.now(),
        method,
        url,
        status: response.status,
        time: elapsed,
        ok: response.ok,
        data,
        date: new Date().toLocaleString(),
      };
      setResult(item);
      setHistory((old) => [item, ...old].slice(0, 100));
      setActive("tester");
    } catch (error) {
      const elapsed = Math.round(performance.now() - started);
      const item = {
        id: Date.now(), method, url, status: 0, time: elapsed,
        ok: false, data: { error: error.message }, date: new Date().toLocaleString(),
      };
      setResult(item);
      setHistory((old) => [item, ...old].slice(0, 100));
    } finally {
      setLoading(false);
    }
  }

  async function checkMonitor() {
    if (!monitorUrl.trim()) return notify("Enter a URL to monitor.");
    const started = performance.now();
    try {
      const response = await fetch(monitorUrl);
      setMonitorResult({
        online: response.ok,
        status: response.status,
        time: Math.round(performance.now() - started),
        checked: new Date().toLocaleTimeString(),
      });
    } catch {
      setMonitorResult({
        online: false, status: "Error",
        time: Math.round(performance.now() - started),
        checked: new Date().toLocaleTimeString(),
      });
    }
  }

  useEffect(() => {
    if (!monitoring) return;
    checkMonitor();
    const interval = setInterval(checkMonitor, 30000);
    return () => clearInterval(interval);
  }, [monitoring, monitorUrl]);

  function validateJson() {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonOutput({ valid: true, message: "Valid JSON", formatted: JSON.stringify(parsed, null, 2) });
    } catch (error) {
      setJsonOutput({ valid: false, message: error.message });
    }
  }

  function compareJson() {
    try {
      const a = JSON.parse(jsonA);
      const b = JSON.parse(jsonB);
      const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
      setJsonOutput({
        comparison: keys.map((key) => ({
          key,
          first: JSON.stringify(a[key] ?? "—"),
          second: JSON.stringify(b[key] ?? "—"),
          changed: JSON.stringify(a[key]) !== JSON.stringify(b[key]),
        })),
      });
    } catch {
      setJsonOutput({ valid: false, message: "Please enter valid JSON in both boxes." });
    }
  }

  function loadHistory(item) {
    setMethod(item.method);
    setUrl(item.url);
    setResult(item);
    setActive("tester");
  }

  const currentTitle = navGroups.flatMap((group) => group.items).find((item) => item.id === active)?.label || "Dashboard";

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-head">
          <Logo />
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} title="Toggle sidebar">
            {collapsed ? "→" : "←"}
          </button>
        </div>

        <div className="workspace-chip">
          <div className="workspace-avatar">D</div>
          <div className="workspace-text"><strong>Developer</strong><span>Personal workspace</span></div>
          <span className="workspace-dots">•••</span>
        </div>

        <nav className="side-nav">
          {navGroups.map((group) => (
            <div className="nav-group" key={group.title}>
              <div className="nav-heading">{group.title}</div>
              {group.items.map((item) => (
                <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => setActive(item.id)}>
                  <Icon>{item.icon}</Icon>
                  <span className="nav-label">{item.label}</span>
                  {item.id === "monitor" && <span className="nav-live" />}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-icon">✦</div>
            <div className="plan-copy"><strong>Developer plan</strong><span>Your workspace is ready</span></div>
          </div>
          <div className="profile-row">
            <div className="profile-avatar">DS</div>
            <div className="profile-copy"><strong>Developer</strong><span>Personal account</span></div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{currentTitle}</strong></div>
          <div className="topbar-right">
            <label className="search-box">
              <span>⌕</span>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search history..." />
              <kbd>⌘ K</kbd>
            </label>
            <button className="top-icon" onClick={() => notify("You're all caught up.")} title="Notifications">♧<i /></button>
            <div className="top-profile"><div className="profile-avatar">DS</div><span>Developer</span><span>⌄</span></div>
          </div>
        </header>

        <div className="content-area">
          {active === "dashboard" && (
            <>
              <section className="hero-panel">
                <div className="hero-content">
                  <div className="hero-tag"><span /> DEVELOPER WORKSPACE</div>
                  <h1>Build. Test. <span>Monitor.</span></h1>
                  <p>Your APIs, performance insights, and debugging tools — all in one workspace.</p>
                  <div className="hero-actions">
                    <button className="primary-btn" onClick={() => setActive("tester")}> <span>＋</span> New API request</button>
                    <button className="hero-link" onClick={() => setActive("monitor")}>Explore monitoring <span>→</span></button>
                  </div>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" /><div className="orbit orbit-two" />
                  <div className="pulse-core"><svg viewBox="0 0 100 100"><path d="M10 52h20l10-25 18 49 13-31 8 7h12" /></svg></div>
                  <span className="floating-code code-one">GET /api/v1</span>
                  <span className="floating-code code-two">200 OK</span>
                </div>
                <div className="hero-glow" />
              </section>

              <div className="section-heading"><div><h2>Workspace overview</h2><p>A quick look at your API activity</p></div><span className="live-status"><i /> All systems operational</span></div>

              <div className="stats-grid">
                <StatCard label="Total Requests" value={totals.total} note="Requests made from this workspace" icon="↗" tone="purple" />
                <StatCard label="Successful" value={totals.success} note="2xx and 3xx responses" icon="✓" tone="green" />
                <StatCard label="Failed Requests" value={totals.failed} note="Errors and unsuccessful requests" icon="!" tone="red" />
                <StatCard label="Avg. Response Time" value={`${totals.average} ms`} note="Average across saved requests" icon="◷" tone="blue" />
              </div>

              <div className="dashboard-grid">
                <section className="panel quick-panel">
                  <div className="panel-heading"><div><h3>Quick access</h3><p>Jump into your tools</p></div><span className="panel-more">•••</span></div>
                  <div className="quick-grid">
                    {[
                      ["tester", "⌘", "API Tester", "Send and inspect requests", "quick-purple"],
                      ["errors", "⚡", "Error Analyzer", "Understand API errors", "quick-orange"],
                      ["compare", "⇄", "Response Compare", "Spot JSON differences", "quick-blue"],
                      ["validator", "{}", "JSON Validator", "Check JSON syntax", "quick-green"],
                    ].map(([id, icon, title, desc, color]) => (
                      <button className="quick-item" key={id} onClick={() => setActive(id)}>
                        <span className={`quick-icon ${color}`}>{icon}</span><span className="quick-text"><strong>{title}</strong><small>{desc}</small></span><span className="quick-arrow">↗</span>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="panel activity-panel">
                  <div className="panel-heading"><div><h3>Recent activity</h3><p>Your latest API requests</p></div><button className="text-btn" onClick={() => setActive("history")}>View all →</button></div>
                  {history.length === 0 ? (
                    <div className="empty-state"><span>◷</span><strong>No activity yet</strong><p>Your API requests will appear here.</p></div>
                  ) : history.slice(0, 4).map((item) => (
                    <div className="activity-row" key={item.id}>
                      <span className={`method-pill ${item.method.toLowerCase()}`}>{item.method}</span>
                      <div className="activity-url"><strong>{item.url.replace(/^https?:\/\//, "").slice(0, 30)}</strong><small>{item.date}</small></div>
                      <span className={`status-pill ${item.ok ? "success" : "failed"}`}>{item.status || "Error"}</span>
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}

          {active === "tester" && (
            <>
              <PageIntro eyebrow="WORKSPACE / API TESTER" title="API Tester" description="Send HTTP requests and inspect API responses." />
              <section className="panel tool-panel">
                <div className="panel-heading"><div><h3>Request builder</h3><p>Configure your API request</p></div><span className="tool-label">HTTP CLIENT</span></div>
                <div className="request-bar">
                  <select value={method} onChange={(e) => setMethod(e.target.value)} className={`method-select ${method.toLowerCase()}`}>
                    <option>GET</option><option>POST</option><option>PUT</option>
                  </select>
                  <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://api.example.com/endpoint" />
                  <button className="primary-btn send-btn" onClick={sendRequest} disabled={loading}>{loading ? "Sending..." : "Send request →"}</button>
                </div>
                {["POST", "PUT"].includes(method) && <div className="field-block"><label>REQUEST BODY <span>JSON</span></label><textarea value={body} onChange={(e) => setBody(e.target.value)} rows="7" /></div>}
                {result && <div className="response-block">
                  <div className="response-head"><h3>Response</h3><div className="response-meta"><span className={`status-pill ${result.ok ? "success" : "failed"}`}>{result.status || "Network Error"}</span><span>◷ {result.time} ms</span></div></div>
                  <pre className="code-output">{typeof result.data === "string" ? result.data : JSON.stringify(result.data, null, 2)}</pre>
                </div>}
              </section>
            </>
          )}

          {active === "errors" && (
            <>
              <PageIntro eyebrow="WORKSPACE / DEBUGGING" title="Smart Error Analyzer" description="Understand HTTP response codes in simple language." />
              <section className="panel tool-panel">
                <div className="panel-heading"><div><h3>Latest request analysis</h3><p>Based on your most recent API request</p></div></div>
                {result ? (() => { const info = getErrorInfo(result.status); return <div className="analysis-card"><div className={`analysis-symbol ${result.ok ? "good" : "bad"}`}>{result.ok ? "✓" : "!"}</div><div><span className="eyebrow">HTTP STATUS {result.status || "NETWORK ERROR"}</span><h2>{info[0]}</h2><p>{result.status ? info[1] : "The browser could not complete the request. Check the URL, network, or CORS settings."}</p></div></div>; })() : <div className="empty-state"><span>⚡</span><strong>No request to analyze</strong><p>Send a request in API Tester first.</p><button className="primary-btn" onClick={() => setActive("tester")}>Open API Tester</button></div>}
                <h3 className="subheading">Common HTTP status codes</h3>
                <div className="status-reference">{[[200,"OK","Request successful"],[201,"Created","New resource created"],[400,"Bad Request","Invalid request data"],[401,"Unauthorized","Authentication required"],[403,"Forbidden","Access denied"],[404,"Not Found","Endpoint not found"],[500,"Server Error","Server-side issue"]].map(([code,name,desc]) => <div className="reference-row" key={code}><strong>{code}</strong><b>{name}</b><span>{desc}</span></div>)}</div>
              </section>
            </>
          )}

          {active === "compare" && (
            <>
              <PageIntro eyebrow="WORKSPACE / JSON TOOLS" title="Response Comparison" description="Compare two JSON responses and identify changed fields." />
              <section className="panel tool-panel">
                <div className="compare-grid"><div className="field-block"><label>RESPONSE A</label><textarea rows="11" value={jsonA} onChange={(e) => setJsonA(e.target.value)} /></div><div className="field-block"><label>RESPONSE B</label><textarea rows="11" value={jsonB} onChange={(e) => setJsonB(e.target.value)} /></div></div>
                <button className="primary-btn" onClick={compareJson}>Compare responses →</button>
                {jsonOutput?.comparison && <div className="comparison-results"><h3>Comparison results</h3>{jsonOutput.comparison.map((item) => <div className="comparison-row" key={item.key}><strong>{item.key}</strong><span>{item.first}</span><span>{item.second}</span><b className={item.changed ? "changed" : "same"}>{item.changed ? "Changed" : "Same"}</b></div>)}</div>}
                {jsonOutput?.valid === false && <p className="error-message">{jsonOutput.message}</p>}
              </section>
            </>
          )}

          {active === "monitor" && (
            <>
              <PageIntro eyebrow="WORKSPACE / UPTIME" title="API Monitoring" description="Check whether an API endpoint is responding." />
              <section className="panel tool-panel">
                <div className="panel-heading"><div><h3>Endpoint monitor</h3><p>Checks run while this page is open.</p></div><span className="monitor-indicator"><i /> {monitoring ? "Auto-check on" : "Manual mode"}</span></div>
                <div className="request-bar monitor-bar"><input value={monitorUrl} onChange={(e) => setMonitorUrl(e.target.value)} /><button className="primary-btn" onClick={checkMonitor}>Check now</button></div>
                <button className={`toggle-btn ${monitoring ? "toggle-on" : ""}`} onClick={() => setMonitoring(!monitoring)}><span>{monitoring ? "✓" : "○"}</span>{monitoring ? "Stop automatic checks" : "Enable 30-second automatic checks"}</button>
                {monitorResult && <div className="monitor-result"><div className={`monitor-big-icon ${monitorResult.online ? "good" : "bad"}`}>{monitorResult.online ? "✓" : "!"}</div><div><strong>{monitorResult.online ? "Endpoint is responding" : "Endpoint check failed"}</strong><p>Status: {monitorResult.status} · Response time: {monitorResult.time} ms · Checked: {monitorResult.checked}</p></div></div>}
                <p className="helper-note">Note: This is browser-based monitoring. It does not run 24/7 when the browser is closed.</p>
              </section>
            </>
          )}

          {active === "analytics" && (
            <>
              <PageIntro eyebrow="INSIGHTS / PERFORMANCE" title="Response Analytics" description="A simple overview of your saved API request performance." />
              <div className="stats-grid"><StatCard label="Total Requests" value={totals.total} note="Saved request history" icon="↗" tone="purple" /><StatCard label="Successful" value={totals.success} note="Successful responses" icon="✓" tone="green" /><StatCard label="Failed" value={totals.failed} note="Failed requests" icon="!" tone="red" /><StatCard label="Average Time" value={`${totals.average} ms`} note="Average response time" icon="◷" tone="blue" /></div>
              <section className="panel tool-panel"><div className="panel-heading"><div><h3>Recent response times</h3><p>Latest 10 saved requests · milliseconds</p></div></div>{history.length ? <div className="bar-chart">{history.slice(0, 10).reverse().map((item) => <div className="bar-column" key={item.id}><span>{item.time} ms</span><div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(5, Math.min(100, item.time / Math.max(...history.slice(0, 10).map((x) => x.time), 1) * 100))}%` }} /></div><small>{item.method}</small></div>)}</div> : <div className="empty-state"><span>▥</span><strong>No analytics yet</strong><p>Send API requests to see response-time analytics.</p></div>}</section>
            </>
          )}

          {active === "validator" && (
            <>
              <PageIntro eyebrow="INSIGHTS / JSON TOOLS" title="JSON Validator" description="Validate JSON syntax and format your JSON data." />
              <section className="panel tool-panel"><div className="panel-heading"><div><h3>JSON input</h3><p>Paste your JSON below to validate it.</p></div><span className="tool-label">JSON</span></div><div className="field-block"><textarea rows="12" value={jsonInput} onChange={(e) => setJsonInput(e.target.value)} /></div><button className="primary-btn" onClick={validateJson}>Validate JSON →</button>{jsonOutput && !jsonOutput.comparison && <div className={`validation-result ${jsonOutput.valid ? "valid" : "invalid"}`}><strong>{jsonOutput.valid ? "✓ " : "✕ "}{jsonOutput.message}</strong>{jsonOutput.formatted && <pre className="code-output">{jsonOutput.formatted}</pre>}</div>}</section>
            </>
          )}

          {active === "history" && (
            <>
              <PageIntro eyebrow="INSIGHTS / ACTIVITY" title="Request History" description="Review and reload your previous API requests." action={<button className="outline-btn" onClick={() => { setHistory([]); setResult(null); }}>Clear history</button>} />
              <section className="panel history-panel"><div className="panel-heading"><div><h3>All requests</h3><p>{filteredHistory.length} saved requests</p></div></div>{filteredHistory.length ? <div className="table-wrap"><table><thead><tr><th>METHOD</th><th>ENDPOINT</th><th>STATUS</th><th>TIME</th><th>DATE</th><th></th></tr></thead><tbody>{filteredHistory.map((item) => <tr key={item.id}><td><span className={`method-pill ${item.method.toLowerCase()}`}>{item.method}</span></td><td className="endpoint-cell">{item.url}</td><td><span className={`status-pill ${item.ok ? "success" : "failed"}`}>{item.status || "Error"}</span></td><td>{item.time} ms</td><td>{item.date}</td><td><button className="load-btn" onClick={() => loadHistory(item)}>Load</button></td></tr>)}</tbody></table></div> : <div className="empty-state"><span>◷</span><strong>No requests found</strong><p>Try another search or send an API request.</p></div>}</section>
            </>
          )}

          <footer className="app-footer"><span>© 2026 DevPulse</span><span>Built for developers <b>✦</b></span></footer>
        </div>
      </main>
      {toast && <div className="toast-message">{toast}</div>}
    </div>
  );
}
