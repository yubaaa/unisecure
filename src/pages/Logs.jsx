import { useState, useEffect, useRef } from "react";

const API = "http://localhost:5000";

const TYPE_COLORS = {
  "Basic SQLi":      "#f87171",
  "Blind Boolean":   "#fcd34d",
  "Time-Based Blind":"#a78bfa",
};

const STATUS_COLORS = {
  "Success":   "#6ee7b7",
  "Failed":    "#f87171",
  "Found":     "#6ee7b7",
  "Not Found": "#94a3b8",
  "Checked":   "#93c5fd",
  "SQL Error": "#fb923c",
};

export default function Logs() {
  const [logs,     setLogs]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [filter,   setFilter]   = useState("All");
  const [live,     setLive]     = useState(true);
  const intervalRef             = useRef(null);

  const fetchLogs = () => {
    fetch(`${API}/logs`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setLogs(data); setLoading(false); })
      .catch(() => { setError("Impossible de contacter le serveur."); setLoading(false); });
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    if (live) {
      intervalRef.current = setInterval(fetchLogs, 2500);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [live]);

  const clearLogs = () => {
    fetch(`${API}/logs/clear`, { method: "DELETE", credentials: "include" })
      .then(() => setLogs([]));
  };

  const sources   = ["All", ...new Set(logs.map(l => l[1]))];
  const filtered  = filter === "All" ? logs : logs.filter(l => l[1] === filter);

  const stats = {
    total:   logs.length,
    success: logs.filter(l => l[3] === "Success" || l[3] === "Found").length,
    failed:  logs.filter(l => l[3] === "Failed"  || l[3] === "SQL Error").length,
    attacks: logs.filter(l => l[3] !== "Checked").length,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');

        .lp { min-height:100vh; background:#080c10;
          background-image:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(30,58,138,.13) 0%,transparent 70%);
          padding:36px 28px 60px; font-family:'Syne',sans-serif; color:#fff; }
        .lp::before { content:''; position:fixed; inset:0; z-index:0;
          background-image:linear-gradient(rgba(30,58,138,.05) 1px,transparent 1px),
            linear-gradient(90deg,rgba(30,58,138,.05) 1px,transparent 1px);
          background-size:48px 48px; pointer-events:none;
          mask-image:radial-gradient(ellipse 90% 90% at 50% 50%,black 20%,transparent 100%); }
        .lp-inner { position:relative; z-index:1; max-width:1100px; margin:0 auto; }

        .lp-eyebrow { display:inline-flex; align-items:center; gap:6px; padding:4px 10px;
          border-radius:999px; background:rgba(248,113,113,.08); border:1px solid rgba(248,113,113,.18);
          font-family:'DM Mono',monospace; font-size:.62rem; letter-spacing:.14em;
          color:rgba(248,113,113,.65); text-transform:uppercase; margin-bottom:14px; }
        .lp-eyebrow::before { content:''; width:5px; height:5px; border-radius:50%;
          background:#f87171; box-shadow:0 0 8px #f87171;
          animation:livePulse 1.5s ease-in-out infinite; }
        @keyframes livePulse { 0%,100%{opacity:.6;box-shadow:0 0 8px #f87171}
          50%{opacity:1;box-shadow:0 0 14px #f87171} }
        .lp-title { font-size:2rem; font-weight:800; letter-spacing:-.03em;
          background:linear-gradient(135deg,#fff 40%,rgba(248,113,113,.6));
          -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:6px; }
        .lp-sub { font-family:'DM Mono',monospace; font-size:.73rem;
          color:rgba(255,255,255,.28); margin-bottom:28px; }

        /* stats */
        .lp-stats { display:flex; gap:12px; margin-bottom:24px; flex-wrap:wrap; }
        .lp-stat { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06);
          border-radius:12px; padding:12px 18px; display:flex; flex-direction:column; gap:3px; min-width:100px; }
        .lp-stat-val { font-family:'DM Mono',monospace; font-size:1.4rem; font-weight:500; }
        .lp-stat-lbl { font-size:.6rem; letter-spacing:.1em; text-transform:uppercase;
          color:rgba(255,255,255,.3); }

        /* toolbar */
        .lp-toolbar { display:flex; gap:10px; margin-bottom:18px; align-items:center; flex-wrap:wrap;
          justify-content:space-between; }
        .lp-filters { display:flex; gap:6px; flex-wrap:wrap; }
        .lp-filter { padding:6px 14px; border-radius:999px; border:1px solid rgba(255,255,255,.08);
          background:transparent; color:rgba(255,255,255,.4); font-family:'DM Mono',monospace;
          font-size:.68rem; cursor:pointer; transition:all .18s; letter-spacing:.06em; }
        .lp-filter:hover { background:rgba(255,255,255,.06); color:rgba(255,255,255,.7); }
        .lp-filter.active { background:rgba(248,113,113,.12); border-color:rgba(248,113,113,.3);
          color:#f87171; }

        .lp-actions { display:flex; gap:8px; align-items:center; }
        .lp-live { display:flex; align-items:center; gap:7px; padding:6px 14px;
          border-radius:999px; border:1px solid; cursor:pointer;
          font-family:'DM Mono',monospace; font-size:.68rem; transition:all .18s; }
        .lp-live.on  { border-color:rgba(110,231,183,.3); color:#6ee7b7; background:rgba(110,231,183,.08); }
        .lp-live.off { border-color:rgba(255,255,255,.08); color:rgba(255,255,255,.35); background:transparent; }
        .lp-live-dot { width:5px; height:5px; border-radius:50%; }
        .lp-live.on  .lp-live-dot { background:#6ee7b7; box-shadow:0 0 6px #6ee7b7;
          animation:livePulse 1.5s ease-in-out infinite; }
        .lp-live.off .lp-live-dot { background:rgba(255,255,255,.2); }

        .lp-clear { padding:6px 14px; border-radius:999px;
          border:1px solid rgba(248,113,113,.2); background:transparent;
          color:rgba(248,113,113,.5); font-family:'DM Mono',monospace;
          font-size:.68rem; cursor:pointer; transition:all .18s; }
        .lp-clear:hover { background:rgba(248,113,113,.08); color:#f87171; }

        /* table */
        .lp-panel { background:linear-gradient(160deg,#0d1623 0%,#0a1020 100%);
          border:1px solid rgba(255,255,255,.06); border-radius:18px; overflow:hidden;
          box-shadow:0 8px 32px rgba(0,0,0,.45); }

        table { width:100%; border-collapse:collapse; }
        thead { background:rgba(255,255,255,.02); border-bottom:1px solid rgba(255,255,255,.05); }
        thead th { padding:12px 18px; font-size:.63rem; font-weight:700; letter-spacing:.12em;
          text-transform:uppercase; color:rgba(255,255,255,.28); text-align:left; }
        tbody tr { border-bottom:1px solid rgba(255,255,255,.04); transition:background .15s; }
        tbody tr:last-child { border-bottom:none; }
        tbody tr:hover { background:rgba(255,255,255,.025); }
        tbody td { padding:12px 18px; font-family:'DM Mono',monospace;
          font-size:.76rem; color:rgba(255,255,255,.5); vertical-align:middle; }

        .td-id { color:rgba(255,255,255,.18); font-size:.68rem; }
        .td-source { color:rgba(255,255,255,.7); font-weight:500; }

        .type-badge { display:inline-flex; padding:3px 9px; border-radius:999px;
          font-size:.62rem; font-weight:600; letter-spacing:.05em; }

        .status-badge { display:inline-flex; align-items:center; gap:5px;
          padding:3px 9px; border-radius:999px; font-size:.62rem; font-weight:600; }
        .status-badge::before { content:''; width:5px; height:5px; border-radius:50%;
          background:currentColor; }

        .td-time { color:rgba(255,255,255,.3); font-size:.7rem; }

        /* empty */
        .lp-empty { padding:60px; text-align:center;
          font-family:'DM Mono',monospace; font-size:.8rem; color:rgba(255,255,255,.2); }
        @keyframes spin { to{transform:rotate(360deg)} }
        .lp-spinner { width:20px; height:20px; border:2px solid rgba(255,255,255,.1);
          border-top-color:rgba(248,113,113,.6); border-radius:50%;
          animation:spin .8s linear infinite; margin:0 auto 12px; }
      `}</style>

      <div className="lp">
        <div className="lp-inner">
          <div className="lp-eyebrow">Monitoring en temps réel</div>
          <div className="lp-title">Security Logs</div>
          <div className="lp-sub">// {logs.length} événement{logs.length !== 1 ? "s" : ""} enregistré{logs.length !== 1 ? "s" : ""}</div>

          {/* Stats */}
          <div className="lp-stats">
            <div className="lp-stat">
              <div className="lp-stat-val" style={{color:"#fff"}}>{stats.total}</div>
              <div className="lp-stat-lbl">Total</div>
            </div>
            <div className="lp-stat">
              <div className="lp-stat-val" style={{color:"#6ee7b7"}}>{stats.success}</div>
              <div className="lp-stat-lbl">Succès</div>
            </div>
            <div className="lp-stat">
              <div className="lp-stat-val" style={{color:"#f87171"}}>{stats.failed}</div>
              <div className="lp-stat-lbl">Échecs</div>
            </div>
            <div className="lp-stat">
              <div className="lp-stat-val" style={{color:"#fcd34d"}}>{stats.attacks}</div>
              <div className="lp-stat-lbl">Attaques</div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="lp-toolbar">
            <div className="lp-filters">
              {sources.map(s => (
                <button key={s} className={`lp-filter${filter === s ? " active" : ""}`}
                  onClick={() => setFilter(s)}>{s}</button>
              ))}
            </div>
            <div className="lp-actions">
              <button className={`lp-live ${live ? "on" : "off"}`} onClick={() => setLive(v => !v)}>
                <div className="lp-live-dot"/>
                {live ? "Live" : "Paused"}
              </button>
              <button className="lp-clear" onClick={clearLogs}>Effacer</button>
            </div>
          </div>

          {/* Table */}
          <div className="lp-panel">
            {loading ? (
              <div className="lp-empty"><div className="lp-spinner"/><div>Chargement…</div></div>
            ) : error ? (
              <div className="lp-empty" style={{color:"rgba(248,113,113,.6)"}}>⚠ {error}</div>
            ) : filtered.length === 0 ? (
              <div className="lp-empty">Aucun événement enregistré.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Source</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th>Temps (s)</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(log => {
                    const tc = TYPE_COLORS[log[2]]   || "#a5b4fc";
                    const sc = STATUS_COLORS[log[3]] || "#94a3b8";
                    return (
                      <tr key={log[0]}>
                        <td className="td-id">{log[0]}</td>
                        <td className="td-source">{log[1]}</td>
                        <td>
                          <span className="type-badge" style={{
                            background: tc + "15", border:`1px solid ${tc}30`, color: tc
                          }}>{log[2]}</span>
                        </td>
                        <td>
                          <span className="status-badge" style={{
                            background: sc + "15", border:`1px solid ${sc}30`, color: sc
                          }}>{log[3]}</span>
                        </td>
                        <td className="td-time">{log[4].toFixed(3)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
