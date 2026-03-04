import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (!user || !pass) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // credentials: "include" est CRUCIAL pour que le cookie session_token
        // soit bien reçu et stocké par le navigateur depuis Flask
        credentials: "include",
        body: JSON.stringify({ username: user, password: pass }),
      });

      const data = await res.json();

      if (data.success) {
        // Le cookie session_token est posé par Flask automatiquement.
        // On stocke juste un flag dans localStorage pour que
        // ProtectedRoute sache que l'utilisateur est connecté.
        localStorage.setItem("auth_token", "session");
        navigate("/dashboard", { replace: true });
      } else {
        setError("Invalid username or password.");
      }
    } catch (err) {
      setError("Server unreachable. Is Flask running on port 5000?");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .login-scene {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #080c10;
          background-image:
            radial-gradient(ellipse 60% 50% at 50% 0%, rgba(30, 58, 138, 0.18) 0%, transparent 70%),
            radial-gradient(ellipse 40% 30% at 80% 80%, rgba(110,231,183,0.05) 0%, transparent 60%);
          font-family: 'Syne', sans-serif;
          padding: 24px;
        }

        .login-scene::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(30,58,138,0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30,58,138,0.07) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
        }

        .login-wrap {
          position: relative;
          width: 100%;
          max-width: 400px;
          animation: loginFadeIn 0.6s cubic-bezier(.22,1,.36,1) both;
        }

        @keyframes loginFadeIn {
          from { opacity: 0; transform: translateY(24px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .login-glow {
          position: absolute;
          inset: -1px;
          border-radius: 22px;
          background: linear-gradient(135deg, rgba(147,197,253,0.15), rgba(110,231,183,0.08), transparent 60%);
          pointer-events: none;
          z-index: 0;
        }

        .login-card {
          position: relative;
          z-index: 1;
          border-radius: 20px;
          background: linear-gradient(160deg, #0d1623 0%, #0a1020 60%, #080d18 100%);
          border: 1px solid rgba(255,255,255,0.07);
          box-shadow:
            0 32px 64px rgba(0,0,0,0.7),
            0 0 0 1px rgba(0,0,0,0.5),
            inset 0 1px 0 rgba(255,255,255,0.06);
          padding: 40px 36px 36px;
          overflow: hidden;
        }

        .login-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg, transparent, transparent 2px,
            rgba(147,197,253,0.025) 2px, rgba(147,197,253,0.025) 4px
          );
          pointer-events: none;
          border-radius: inherit;
        }

        .login-card::before {
          content: '';
          position: absolute;
          top: -60px; right: -60px;
          width: 180px; height: 180px;
          border-radius: 50%;
          background: rgba(147,197,253,0.1);
          filter: blur(50px);
          pointer-events: none;
        }

        .login-bracket {
          position: absolute;
          width: 16px; height: 16px;
          z-index: 2;
          opacity: 0.25;
        }
        .login-bracket.tl { top: 12px; left: 12px; border-top: 1.5px solid #93c5fd; border-left: 1.5px solid #93c5fd; border-radius: 3px 0 0 0; }
        .login-bracket.tr { top: 12px; right: 12px; border-top: 1.5px solid #93c5fd; border-right: 1.5px solid #93c5fd; border-radius: 0 3px 0 0; }
        .login-bracket.bl { bottom: 12px; left: 12px; border-bottom: 1.5px solid #93c5fd; border-left: 1.5px solid #93c5fd; border-radius: 0 0 0 3px; }
        .login-bracket.br { bottom: 12px; right: 12px; border-bottom: 1.5px solid #93c5fd; border-right: 1.5px solid #93c5fd; border-radius: 0 0 3px 0; }

        .login-inner { position: relative; z-index: 2; }
        .login-header { margin-bottom: 32px; }

        .login-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(147,197,253,0.08);
          border: 1px solid rgba(147,197,253,0.15);
          font-family: 'DM Mono', monospace;
          font-size: 0.65rem;
          letter-spacing: 0.12em;
          color: rgba(147,197,253,0.6);
          text-transform: uppercase;
          margin-bottom: 16px;
        }

        .login-badge::before {
          content: '';
          width: 5px; height: 5px;
          border-radius: 50%;
          background: #93c5fd;
          box-shadow: 0 0 8px #93c5fd;
          animation: loginPulse 2s ease-in-out infinite;
        }

        @keyframes loginPulse {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; box-shadow: 0 0 12px #93c5fd; }
        }

        /* Mode badge — shows current security mode */
        .login-mode-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 9px;
          border-radius: 999px;
          font-family: 'DM Mono', monospace;
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-left: 8px;
          background: rgba(248,113,113,0.1);
          border: 1px solid rgba(248,113,113,0.2);
          color: rgba(248,113,113,0.7);
        }

        .login-title {
          font-size: 1.75rem;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.03em;
          line-height: 1.1;
          margin-bottom: 6px;
          text-shadow: 0 0 30px rgba(147,197,253,0.2);
        }

        .login-subtitle {
          font-family: 'DM Mono', monospace;
          font-size: 0.72rem;
          color: rgba(255,255,255,0.25);
          letter-spacing: 0.06em;
        }

        .login-field { margin-bottom: 16px; }

        .login-label {
          display: block;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.35);
          margin-bottom: 8px;
          font-family: 'DM Mono', monospace;
        }

        .login-input-wrap { position: relative; }

        .login-input {
          width: 100%;
          padding: 12px 14px 12px 40px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #fff;
          font-family: 'DM Mono', monospace;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        }

        .login-input::placeholder { color: rgba(255,255,255,0.18); }

        .login-input:focus {
          background: rgba(147,197,253,0.05);
          border-color: rgba(147,197,253,0.4);
          box-shadow: 0 0 0 3px rgba(147,197,253,0.08);
        }

        .login-input.input-error {
          border-color: rgba(248,113,113,0.45);
          box-shadow: 0 0 0 3px rgba(248,113,113,0.07);
        }

        .login-input-icon {
          position: absolute;
          left: 13px; top: 50%;
          transform: translateY(-50%);
          width: 16px; height: 16px;
          color: rgba(255,255,255,0.2);
          transition: color 0.2s;
          pointer-events: none;
        }

        .login-field:focus-within .login-input-icon { color: rgba(147,197,253,0.5); }

        /* SQLi hint shown below password field */
        .login-hint {
          margin-top: 6px;
          font-family: 'DM Mono', monospace;
          font-size: 0.65rem;
          color: rgba(252,211,77,0.45);
          letter-spacing: 0.04em;
        }

        .login-error {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: rgba(248,113,113,0.08);
          border: 1px solid rgba(248,113,113,0.2);
          font-family: 'DM Mono', monospace;
          font-size: 0.7rem;
          color: rgba(248,113,113,0.85);
          letter-spacing: 0.03em;
          margin-bottom: 16px;
          animation: loginFadeIn 0.25s ease both;
        }

        .login-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent);
          margin: 24px 0;
        }

        .login-btn {
          width: 100%;
          padding: 13px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-family: 'Syne', sans-serif;
          font-size: 0.875rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #fff;
          background: linear-gradient(135deg, #1d4ed8, #2563eb, #3b82f6);
          box-shadow: 0 4px 20px rgba(37,99,235,0.4), inset 0 1px 0 rgba(255,255,255,0.15);
          transition: transform 0.2s, box-shadow 0.2s;
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 16px;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(37,99,235,0.55), inset 0 1px 0 rgba(255,255,255,0.15);
        }

        .login-btn:active:not(:disabled) { transform: translateY(0); }
        .login-btn:disabled { opacity: 0.55; cursor: not-allowed; }

        @keyframes spin { to { transform: rotate(360deg); } }
        .login-spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        .login-demo {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 8px;
          background: rgba(248,113,113,0.07);
          border: 1px solid rgba(248,113,113,0.15);
          font-family: 'DM Mono', monospace;
          font-size: 0.68rem;
          color: rgba(248,113,113,0.7);
          letter-spacing: 0.04em;
          line-height: 1.6;
        }

        .login-demo-icon { font-size: 14px; flex-shrink: 0; margin-top: 1px; }

        .sqli-examples {
          margin-top: 5px;
          color: rgba(252,211,77,0.5);
          font-size: 0.65rem;
          line-height: 1.7;
        }
      `}</style>

      <div className="login-scene">
        <div className="login-wrap">
          <div className="login-glow" />
          <div className="login-card">
            <div className="login-bracket tl" />
            <div className="login-bracket tr" />
            <div className="login-bracket bl" />
            <div className="login-bracket br" />

            <div className="login-inner">

              {/* Header */}
              <div className="login-header">
                <div style={{ display: "flex", alignItems: "center", marginBottom: "16px" }}>
                  <div className="login-badge">Secure Access</div>
                  
                </div>
                <div className="login-title">Admin Login</div>
                <div className="login-subtitle">// authenticate to continue</div>
              </div>

              {/* Error banner */}
              {error && (
                <div className="login-error">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {error}
                </div>
              )}

              {/* Username */}
              <div className="login-field">
                <label className="login-label">Username</label>
                <div className="login-input-wrap">
                  <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                  </svg>
                  <input
                    className={`login-input${error ? " input-error" : ""}`}
                    placeholder="Username"
                    value={user}
                    onChange={(e) => { setUser(e.target.value); setError(""); }}
                    onKeyDown={handleKeyDown}
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="login-field">
                <label className="login-label">Password</label>
                <div className="login-input-wrap">
                  <svg className="login-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                  <input
                    className={`login-input${error ? " input-error" : ""}`}
                    
                    placeholder="Password"
                    value={pass}
                    onChange={(e) => { setPass(e.target.value); setError(""); }}
                    onKeyDown={handleKeyDown}
                    spellCheck="false"
                  />
                </div>
                
              </div>

              <div className="login-divider" />

              {/* Submit */}
              <button className="login-btn" onClick={handleSubmit} disabled={loading}>
                {loading ? (
                  <><div className="login-spinner" /> Authenticating…</>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                    </svg>
                    Sign In
                  </>
                )}
              </button>

              {/* Demo warning with SQLi examples */}
              <div className="login-demo">
                <span className="login-demo-icon">⚠</span>
                <div>
                  Notre environment est 100/100 Professionel
                  <div className="sqli-examples">
                    username: <code>vous le trouverai dans votre formulaire d'inscription</code><br/>
                    password: <code>Changez le après votre 1ere connexion</code><br/>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}
