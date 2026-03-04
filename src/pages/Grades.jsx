import { useState, useEffect } from "react";

const API = "http://localhost:5000";

function gradeColor(g) {
  if (g >= 16) return "#6ee7b7";
  if (g >= 12) return "#fcd34d";
  return "#f87171";
}

function gradeLabel(g) {
  if (g >= 16) return "Excellent";
  if (g >= 14) return "Bien";
  if (g >= 12) return "Assez bien";
  if (g >= 10) return "Passable";
  return "Insuffisant";
}

export default function Grades() {
  const [grades,    setGrades]   = useState([]);
  const [students,  setStudents] = useState([]);
  const [loading,   setLoading]  = useState(true);
  const [error,     setError]    = useState("");
  const [selected,  setSelected] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/grades`,   { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/students`, { credentials: "include" }).then(r => r.json()),
    ])
      .then(([g, s]) => {
        setGrades(g);
        setStudents(s);
        if (s.length > 0) setSelected(s[0][0]);
        setLoading(false);
      })
      .catch(() => { setError("Impossible de contacter le serveur."); setLoading(false); });
  }, []);

  // grades for selected student
  const studentGrades = grades.filter(g => g[1] === selected);
  const avg = studentGrades.length
    ? (studentGrades.reduce((s, g) => s + g[3], 0) / studentGrades.length).toFixed(1)
    : null;
  const studentName = students.find(s => s[0] === selected)?.[1] || "";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');

        .gp { min-height:100vh; background:#080c10;
          background-image:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(30,58,138,.13) 0%,transparent 70%);
          padding:36px 28px 60px; font-family:'Syne',sans-serif; color:#fff; }
        .gp::before { content:''; position:fixed; inset:0; z-index:0;
          background-image:linear-gradient(rgba(30,58,138,.05) 1px,transparent 1px),
            linear-gradient(90deg,rgba(30,58,138,.05) 1px,transparent 1px);
          background-size:48px 48px; pointer-events:none;
          mask-image:radial-gradient(ellipse 90% 90% at 50% 50%,black 20%,transparent 100%); }
        .gp-inner { position:relative; z-index:1; max-width:1100px; margin:0 auto; }

        .gp-eyebrow { display:inline-flex; align-items:center; gap:6px; padding:4px 10px;
          border-radius:999px; background:rgba(252,211,77,.08); border:1px solid rgba(252,211,77,.18);
          font-family:'DM Mono',monospace; font-size:.62rem; letter-spacing:.14em;
          color:rgba(252,211,77,.65); text-transform:uppercase; margin-bottom:14px; }
        .gp-eyebrow::before { content:''; width:5px; height:5px; border-radius:50%;
          background:#fcd34d; box-shadow:0 0 8px #fcd34d; }
        .gp-title { font-size:2rem; font-weight:800; letter-spacing:-.03em;
          background:linear-gradient(135deg,#fff 40%,rgba(252,211,77,.6));
          -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:6px; }
        .gp-sub { font-family:'DM Mono',monospace; font-size:.73rem;
          color:rgba(255,255,255,.28); margin-bottom:28px; }

        /* layout */
        .gp-layout { display:grid; grid-template-columns:220px 1fr; gap:20px; align-items:start; }
        @media(max-width:700px){ .gp-layout{ grid-template-columns:1fr; } }

        /* student list */
        .gp-students { background:linear-gradient(160deg,#0d1623 0%,#0a1020 100%);
          border:1px solid rgba(255,255,255,.06); border-radius:18px; overflow:hidden;
          box-shadow:0 8px 24px rgba(0,0,0,.4); }
        .gp-s-head { padding:13px 16px; border-bottom:1px solid rgba(255,255,255,.05);
          font-size:.65rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase;
          color:rgba(255,255,255,.28); }
        .gp-s-item { padding:11px 16px; cursor:pointer; border-bottom:1px solid rgba(255,255,255,.04);
          transition:background .15s; display:flex; align-items:center; gap:10px; }
        .gp-s-item:last-child { border-bottom:none; }
        .gp-s-item:hover { background:rgba(255,255,255,.04); }
        .gp-s-item.active { background:rgba(252,211,77,.07); border-right:2px solid #fcd34d; }
        .gp-s-dot { width:7px; height:7px; border-radius:50%;
          background:rgba(255,255,255,.15); flex-shrink:0; }
        .gp-s-item.active .gp-s-dot { background:#fcd34d; box-shadow:0 0 6px #fcd34d; }
        .gp-s-name { font-size:.8rem; font-weight:600; color:rgba(255,255,255,.6); }
        .gp-s-item.active .gp-s-name { color:#fff; }

        /* grade panel */
        .gp-panel { background:linear-gradient(160deg,#0d1623 0%,#0a1020 100%);
          border:1px solid rgba(255,255,255,.06); border-radius:18px; overflow:hidden;
          box-shadow:0 8px 24px rgba(0,0,0,.4); }

        .gp-panel-head { padding:18px 22px; border-bottom:1px solid rgba(255,255,255,.05);
          display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px; }
        .gp-student-name { font-size:1.1rem; font-weight:800; color:#fff; letter-spacing:-.01em; }
        .gp-avg-wrap { display:flex; align-items:center; gap:10px; }
        .gp-avg-label { font-family:'DM Mono',monospace; font-size:.65rem;
          letter-spacing:.1em; text-transform:uppercase; color:rgba(255,255,255,.3); }
        .gp-avg-val { font-family:'DM Mono',monospace; font-size:1.6rem; font-weight:500; }

        /* grade rows */
        .gp-list { padding:8px 0; }
        .gp-grade-row { padding:14px 22px; display:grid;
          grid-template-columns:1fr 80px 120px;
          align-items:center; gap:16px;
          border-bottom:1px solid rgba(255,255,255,.04);
          transition:background .15s;
          animation:gpUp .35s cubic-bezier(.22,1,.36,1) both; }
        .gp-grade-row:last-child { border-bottom:none; }
        .gp-grade-row:hover { background:rgba(255,255,255,.02); }

        .gp-course { font-size:.88rem; font-weight:600; color:rgba(255,255,255,.8); }
        .gp-score { font-family:'DM Mono',monospace; font-size:1.15rem; font-weight:500;
          text-align:center; }
        .gp-bar-wrap { display:flex; align-items:center; gap:8px; }
        .gp-bar-track { flex:1; height:5px; border-radius:999px;
          background:rgba(255,255,255,.07); overflow:hidden; }
        .gp-bar-fill { height:100%; border-radius:999px;
          transition:width .6s cubic-bezier(.4,0,.2,1); }
        .gp-bar-label { font-family:'DM Mono',monospace; font-size:.62rem;
          color:rgba(255,255,255,.25); white-space:nowrap; }

        /* empty */
        .gp-empty { padding:48px; text-align:center;
          font-family:'DM Mono',monospace; font-size:.8rem; color:rgba(255,255,255,.2); }
        @keyframes spin { to{transform:rotate(360deg)} }
        .gp-spinner { width:20px; height:20px; border:2px solid rgba(255,255,255,.1);
          border-top-color:rgba(252,211,77,.6); border-radius:50%;
          animation:spin .8s linear infinite; margin:0 auto 12px; }
        @keyframes gpUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
      `}</style>

      <div className="gp">
        <div className="gp-inner">
          <div className="gp-eyebrow">Résultats académiques</div>
          <div className="gp-title">Grades</div>
          <div className="gp-sub">// {grades.length} note{grades.length !== 1 ? "s" : ""} enregistrée{grades.length !== 1 ? "s" : ""}</div>

          {loading ? (
            <div className="gp-empty"><div className="gp-spinner"/><div>Chargement…</div></div>
          ) : error ? (
            <div className="gp-empty" style={{color:"rgba(248,113,113,.6)"}}>⚠ {error}</div>
          ) : (
            <div className="gp-layout">

              {/* Student selector */}
              <div className="gp-students">
                <div className="gp-s-head">Étudiants</div>
                {students.map(s => (
                  <div key={s[0]}
                    className={`gp-s-item${selected === s[0] ? " active" : ""}`}
                    onClick={() => setSelected(s[0])}>
                    <div className="gp-s-dot"/>
                    <span className="gp-s-name">{s[1]}</span>
                  </div>
                ))}
              </div>

              {/* Grades panel */}
              <div className="gp-panel">
                <div className="gp-panel-head">
                  <div className="gp-student-name">{studentName}</div>
                  {avg !== null && (
                    <div className="gp-avg-wrap">
                      <span className="gp-avg-label">Moyenne</span>
                      <span className="gp-avg-val" style={{color: gradeColor(parseFloat(avg))}}>
                        {avg}<span style={{fontSize:".9rem",opacity:.5}}>/20</span>
                      </span>
                    </div>
                  )}
                </div>

                {studentGrades.length === 0 ? (
                  <div className="gp-empty">Aucune note pour cet étudiant.</div>
                ) : (
                  <div className="gp-list">
                    {studentGrades.map((g, i) => {
                      const c = gradeColor(g[3]);
                      return (
                        <div className="gp-grade-row" key={g[0]} style={{animationDelay:`${i*.06}s`}}>
                          <span className="gp-course">{g[2]}</span>
                          <span className="gp-score" style={{color: c}}>
                            {g[3]}<span style={{fontSize:".7rem",opacity:.4}}>/20</span>
                          </span>
                          <div className="gp-bar-wrap">
                            <div className="gp-bar-track">
                              <div className="gp-bar-fill" style={{
                                width: `${(g[3]/20)*100}%`,
                                background: `linear-gradient(90deg,${c}99,${c})`,
                                boxShadow: `0 0 8px ${c}55`,
                              }}/>
                            </div>
                            <span className="gp-bar-label">{gradeLabel(g[3])}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </>
  );
}
