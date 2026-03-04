import { useState, useEffect } from "react";

const API = "http://localhost:5000";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [search, setSearch]     = useState("");

  useEffect(() => {
    fetch(`${API}/students`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setStudents(data); setLoading(false); })
      .catch(() => { setError("Impossible de contacter le serveur."); setLoading(false); });
  }, []);

  const depts = [...new Set(students.map(s => s[2]))];
  const filtered = students.filter(s =>
    s[1].toLowerCase().includes(search.toLowerCase()) ||
    s[2].toLowerCase().includes(search.toLowerCase())
  );

  const deptColor = { CS: "#93c5fd", Math: "#6ee7b7", Physics: "#fcd34d", Biology: "#f9a8d4" };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');

        .pg { min-height:100vh; background:#080c10;
          background-image:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(30,58,138,.13) 0%,transparent 70%);
          padding:36px 28px 60px; font-family:'Syne',sans-serif; color:#fff; }
        .pg::before { content:''; position:fixed; inset:0; z-index:0;
          background-image:linear-gradient(rgba(30,58,138,.05) 1px,transparent 1px),
            linear-gradient(90deg,rgba(30,58,138,.05) 1px,transparent 1px);
          background-size:48px 48px; pointer-events:none;
          mask-image:radial-gradient(ellipse 90% 90% at 50% 50%,black 20%,transparent 100%); }
        .pg-inner { position:relative; z-index:1; max-width:1100px; margin:0 auto; }

        /* header */
        .pg-eyebrow { display:inline-flex; align-items:center; gap:6px; padding:4px 10px;
          border-radius:999px; background:rgba(147,197,253,.08); border:1px solid rgba(147,197,253,.18);
          font-family:'DM Mono',monospace; font-size:.62rem; letter-spacing:.14em;
          color:rgba(147,197,253,.65); text-transform:uppercase; margin-bottom:14px; }
        .pg-eyebrow::before { content:''; width:5px; height:5px; border-radius:50%;
          background:#93c5fd; box-shadow:0 0 8px #93c5fd; }
        .pg-title { font-size:2rem; font-weight:800; letter-spacing:-.03em;
          background:linear-gradient(135deg,#fff 40%,rgba(147,197,253,.6));
          -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:6px; }
        .pg-sub { font-family:'DM Mono',monospace; font-size:.73rem;
          color:rgba(255,255,255,.28); margin-bottom:28px; }

        /* stats row */
        .pg-stats { display:flex; gap:12px; margin-bottom:24px; flex-wrap:wrap; }
        .pg-stat { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06);
          border-radius:12px; padding:12px 18px; display:flex; flex-direction:column; gap:3px; }
        .pg-stat-val { font-family:'DM Mono',monospace; font-size:1.4rem; font-weight:500; color:#fff; }
        .pg-stat-lbl { font-size:.62rem; letter-spacing:.1em; text-transform:uppercase;
          color:rgba(255,255,255,.3); }

        /* toolbar */
        .pg-toolbar { display:flex; gap:12px; margin-bottom:20px; align-items:center; flex-wrap:wrap; }
        .pg-search-wrap { position:relative; flex:1; min-width:200px; }
        .pg-search-ico { position:absolute; left:12px; top:50%; transform:translateY(-50%);
          width:15px; height:15px; color:rgba(255,255,255,.2); pointer-events:none; }
        .pg-search { width:100%; padding:10px 14px 10px 37px; border-radius:10px;
          background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.08);
          color:#fff; font-family:'DM Mono',monospace; font-size:.82rem; outline:none;
          transition:border-color .2s,box-shadow .2s; }
        .pg-search::placeholder { color:rgba(255,255,255,.2); }
        .pg-search:focus { border-color:rgba(147,197,253,.35); box-shadow:0 0 0 3px rgba(147,197,253,.07); }

        /* table panel */
        .pg-panel { background:linear-gradient(160deg,#0d1623 0%,#0a1020 60%,#080d18 100%);
          border:1px solid rgba(255,255,255,.06); border-radius:18px; overflow:hidden;
          box-shadow:0 8px 32px rgba(0,0,0,.45); }

        table { width:100%; border-collapse:collapse; }
        thead { background:rgba(255,255,255,.02); border-bottom:1px solid rgba(255,255,255,.05); }
        thead th { padding:13px 18px; font-size:.65rem; font-weight:700; letter-spacing:.12em;
          text-transform:uppercase; color:rgba(255,255,255,.3); text-align:left; }
        tbody tr { border-bottom:1px solid rgba(255,255,255,.04);
          transition:background .15s; cursor:default; }
        tbody tr:last-child { border-bottom:none; }
        tbody tr:hover { background:rgba(255,255,255,.03); }
        tbody td { padding:13px 18px; font-family:'DM Mono',monospace;
          font-size:.8rem; color:rgba(255,255,255,.6); vertical-align:middle; }

        .td-id { color:rgba(255,255,255,.2); font-size:.72rem; }
        .td-name { color:#fff; font-family:'Syne',sans-serif; font-size:.85rem; font-weight:600; }

        .dept-badge { display:inline-flex; align-items:center; gap:5px;
          padding:3px 10px; border-radius:999px; font-size:.65rem;
          font-weight:600; letter-spacing:.06em; text-transform:uppercase; }

        .year-bar { display:flex; align-items:center; gap:8px; }
        .year-pips { display:flex; gap:3px; }
        .year-pip { width:7px; height:7px; border-radius:50%;
          background:rgba(255,255,255,.12); }
        .year-pip.active { background:#93c5fd; box-shadow:0 0 5px #93c5fd; }

        /* empty / loading */
        .pg-empty { padding:48px; text-align:center;
          font-family:'DM Mono',monospace; font-size:.8rem; color:rgba(255,255,255,.2); }

        @keyframes spin { to{transform:rotate(360deg)} }
        .pg-spinner { width:20px; height:20px; border:2px solid rgba(255,255,255,.1);
          border-top-color:rgba(147,197,253,.6); border-radius:50%;
          animation:spin .8s linear infinite; margin:0 auto 12px; }

        @keyframes pgUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        .pg-fadein { animation:pgUp .4s cubic-bezier(.22,1,.36,1) both; }
      `}</style>

      <div className="pg">
        <div className="pg-inner">
          <div className="pg-eyebrow">Gestion des étudiants</div>
          <div className="pg-title">Students</div>
          <div className="pg-sub">// {students.length} étudiant{students.length !== 1 ? "s" : ""} enregistré{students.length !== 1 ? "s" : ""}</div>

          {/* Stats */}
          <div className="pg-stats pg-fadein">
            <div className="pg-stat">
              <div className="pg-stat-val">{students.length}</div>
              <div className="pg-stat-lbl">Total</div>
            </div>
            {depts.map(d => (
              <div className="pg-stat" key={d}>
                <div className="pg-stat-val" style={{color: deptColor[d] || "#fff"}}>
                  {students.filter(s => s[2] === d).length}
                </div>
                <div className="pg-stat-lbl">{d}</div>
              </div>
            ))}
          </div>

          {/* Toolbar */}
          <div className="pg-toolbar pg-fadein">
            <div className="pg-search-wrap">
              <svg className="pg-search-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
              <input className="pg-search" placeholder="Rechercher par nom ou département…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>

          {/* Table */}
          <div className="pg-panel pg-fadein">
            {loading ? (
              <div className="pg-empty"><div className="pg-spinner"/><div>Chargement…</div></div>
            ) : error ? (
              <div className="pg-empty" style={{color:"rgba(248,113,113,.6)"}}>⚠ {error}</div>
            ) : filtered.length === 0 ? (
              <div className="pg-empty">Aucun résultat pour « {search} »</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th><th>Nom</th><th>Département</th><th>Année</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(s => {
                    const color = deptColor[s[2]] || "#fff";
                    return (
                      <tr key={s[0]}>
                        <td className="td-id">{s[0]}</td>
                        <td className="td-name">{s[1]}</td>
                        <td>
                          <span className="dept-badge" style={{
                            background: color + "15",
                            border: `1px solid ${color}30`,
                            color: color,
                          }}>
                            {s[2]}
                          </span>
                        </td>
                        <td>
                          <div className="year-bar">
                            <div className="year-pips">
                              {[1,2,3,4].map(n => (
                                <div key={n} className={`year-pip${s[3] >= n ? " active" : ""}`}/>
                              ))}
                            </div>
                            <span style={{fontSize:".72rem",color:"rgba(255,255,255,.4)"}}>
                              Année {s[3]}
                            </span>
                          </div>
                        </td>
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
