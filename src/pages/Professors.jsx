import { useState, useEffect } from "react";

const API = "http://localhost:5000";

const SUBJECT_COLORS = {
  "Physics":          "#fcd34d",
  "Mathematics":      "#6ee7b7",
  "Computer Science": "#93c5fd",
  "Biology":          "#f9a8d4",
};

const SUBJECT_ICONS = {
  "Physics":          "⚛️",
  "Mathematics":      "∑",
  "Computer Science": "💻",
  "Biology":          "🧬",
};

export default function Professors() {
  const [profs, setProfs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    fetch(`${API}/professors`, { credentials: "include" })
      .then(r => r.json())
      .then(data => { setProfs(data); setLoading(false); })
      .catch(() => { setError("Impossible de contacter le serveur."); setLoading(false); });
  }, []);

  const color = s => SUBJECT_COLORS[s] || "#a5b4fc";
  const icon  = s => SUBJECT_ICONS[s]  || "📚";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');

        .pp { min-height:100vh; background:#080c10;
          background-image:radial-gradient(ellipse 70% 40% at 50% 0%,rgba(30,58,138,.13) 0%,transparent 70%);
          padding:36px 28px 60px; font-family:'Syne',sans-serif; color:#fff; }
        .pp::before { content:''; position:fixed; inset:0; z-index:0;
          background-image:linear-gradient(rgba(30,58,138,.05) 1px,transparent 1px),
            linear-gradient(90deg,rgba(30,58,138,.05) 1px,transparent 1px);
          background-size:48px 48px; pointer-events:none;
          mask-image:radial-gradient(ellipse 90% 90% at 50% 50%,black 20%,transparent 100%); }
        .pp-inner { position:relative; z-index:1; max-width:1100px; margin:0 auto; }

        .pp-eyebrow { display:inline-flex; align-items:center; gap:6px; padding:4px 10px;
          border-radius:999px; background:rgba(110,231,183,.08); border:1px solid rgba(110,231,183,.18);
          font-family:'DM Mono',monospace; font-size:.62rem; letter-spacing:.14em;
          color:rgba(110,231,183,.65); text-transform:uppercase; margin-bottom:14px; }
        .pp-eyebrow::before { content:''; width:5px; height:5px; border-radius:50%;
          background:#6ee7b7; box-shadow:0 0 8px #6ee7b7; }
        .pp-title { font-size:2rem; font-weight:800; letter-spacing:-.03em;
          background:linear-gradient(135deg,#fff 40%,rgba(110,231,183,.6));
          -webkit-background-clip:text; -webkit-text-fill-color:transparent; margin-bottom:6px; }
        .pp-sub { font-family:'DM Mono',monospace; font-size:.73rem;
          color:rgba(255,255,255,.28); margin-bottom:32px; }

        /* Grid of cards */
        .pp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:16px; }

        .pp-card { background:linear-gradient(160deg,#0d1623 0%,#0a1020 100%);
          border:1px solid rgba(255,255,255,.06); border-radius:18px;
          padding:24px; position:relative; overflow:hidden;
          box-shadow:0 8px 24px rgba(0,0,0,.4);
          transition:transform .22s,box-shadow .22s,border-color .22s;
          animation:ppUp .4s cubic-bezier(.22,1,.36,1) both; }
        .pp-card:hover { transform:translateY(-4px);
          box-shadow:0 16px 40px rgba(0,0,0,.5); }

        /* colored top bar */
        .pp-card-bar { position:absolute; top:0; left:0; right:0; height:2px; border-radius:2px 2px 0 0; }

        /* bg glow */
        .pp-card-glow { position:absolute; top:-40px; right:-40px;
          width:100px; height:100px; border-radius:50%; filter:blur(40px); pointer-events:none; }

        .pp-card-inner { position:relative; z-index:1; }

        .pp-card-icon { width:44px; height:44px; border-radius:12px;
          display:flex; align-items:center; justify-content:center;
          font-size:20px; margin-bottom:16px;
          border:1px solid rgba(255,255,255,.07); }

        .pp-card-name { font-size:1rem; font-weight:700; color:#fff;
          letter-spacing:-.01em; margin-bottom:6px; }

        .pp-card-subject { display:inline-flex; align-items:center; gap:5px;
          padding:3px 10px; border-radius:999px; font-size:.65rem;
          font-weight:600; letter-spacing:.06em; text-transform:uppercase; }

        .pp-card-id { position:absolute; bottom:16px; right:18px;
          font-family:'DM Mono',monospace; font-size:.62rem;
          color:rgba(255,255,255,.15); }

        /* empty / loading */
        .pp-empty { padding:60px; text-align:center;
          font-family:'DM Mono',monospace; font-size:.8rem; color:rgba(255,255,255,.2); }
        @keyframes spin { to{transform:rotate(360deg)} }
        .pp-spinner { width:20px; height:20px; border:2px solid rgba(255,255,255,.1);
          border-top-color:rgba(110,231,183,.6); border-radius:50%;
          animation:spin .8s linear infinite; margin:0 auto 12px; }
        @keyframes ppUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:none} }
      `}</style>

      <div className="pp">
        <div className="pp-inner">
          <div className="pp-eyebrow">Corps enseignant</div>
          <div className="pp-title">Professors</div>
          <div className="pp-sub">// {profs.length} professeur{profs.length !== 1 ? "s" : ""} enregistré{profs.length !== 1 ? "s" : ""}</div>

          {loading ? (
            <div className="pp-empty"><div className="pp-spinner"/><div>Chargement…</div></div>
          ) : error ? (
            <div className="pp-empty" style={{color:"rgba(248,113,113,.6)"}}>⚠ {error}</div>
          ) : (
            <div className="pp-grid">
              {profs.map((p, i) => {
                const c = color(p[2]);
                return (
                  <div className="pp-card" key={p[0]} style={{animationDelay:`${i * 0.07}s`}}>
                    <div className="pp-card-bar" style={{background:`linear-gradient(90deg,${c},transparent)`}}/>
                    <div className="pp-card-glow" style={{background: c + "22"}}/>
                    <div className="pp-card-inner">
                      <div className="pp-card-icon" style={{background: c + "12", borderColor: c + "25"}}>
                        {icon(p[2])}
                      </div>
                      <div className="pp-card-name">{p[1]}</div>
                      <span className="pp-card-subject" style={{
                        background: c + "15", border:`1px solid ${c}30`, color: c
                      }}>
                        {p[2]}
                      </span>
                    </div>
                    <div className="pp-card-id">#{p[0]}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
