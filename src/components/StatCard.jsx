export default function StatCard({ title, value, change }) {
  const icons = {
    Students: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 14l9-5-9-5-9 5 9 5z" />
        <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
    Professors: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
        <path d="M17 12l2 2 4-4" />
      </svg>
    ),
    Exams: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <path d="M9 7h6M9 11h6M9 15h4" />
      </svg>
    ),
    "Attack Attempts": (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9.5 9l5 5M14.5 9l-5 5" />
      </svg>
    ),
  };

  const themes = {
    Students: {
      accent: "#6ee7b7",
      bg: "linear-gradient(135deg, #0b1f16 0%, #0f2a1e 60%, #0d2318 100%)",
      glow: "rgba(110,231,183,0.15)",
      bar: "#6ee7b7",
      scanline: "rgba(110,231,183,0.04)",
    },
    Professors: {
      accent: "#93c5fd",
      bg: "linear-gradient(135deg, #0a1525 0%, #0f1e3a 60%, #0c1830 100%)",
      glow: "rgba(147,197,253,0.15)",
      bar: "#93c5fd",
      scanline: "rgba(147,197,253,0.04)",
    },
    Exams: {
      accent: "#fcd34d",
      bg: "linear-gradient(135deg, #191200 0%, #231a00 60%, #1c1500 100%)",
      glow: "rgba(252,211,77,0.12)",
      bar: "#fcd34d",
      scanline: "rgba(252,211,77,0.03)",
    },
    "Attack Attempts": {
      accent: "#f87171",
      bg: "linear-gradient(135deg, #1a0505 0%, #2a0a0a 60%, #200808 100%)",
      glow: "rgba(248,113,113,0.15)",
      bar: "#f87171",
      scanline: "rgba(248,113,113,0.04)",
    },
  };

  const theme = themes[title] || themes["Students"];
  const icon = icons[title] || icons["Students"];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@600;800&display=swap');

        .stat-card {
          font-family: 'Syne', sans-serif;
          position: relative;
          border-radius: 18px;
          padding: 26px 26px 22px;
          min-width: 200px;
          cursor: default;
          overflow: hidden;
          background: ${theme.bg};
          border: 1px solid rgba(255,255,255,0.06);
          box-shadow:
            0 4px 24px rgba(0,0,0,0.45),
            0 1px 0 rgba(255,255,255,0.05) inset,
            0 0 0 1px rgba(0,0,0,0.3);
          transition: transform 0.28s cubic-bezier(.22,1,.36,1), box-shadow 0.28s ease;
        }

        /* Scanline texture */
        .stat-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            ${theme.scanline} 2px,
            ${theme.scanline} 4px
          );
          pointer-events: none;
          border-radius: inherit;
        }

        /* Top-right ambient glow */
        .stat-card::before {
          content: '';
          position: absolute;
          top: -50px;
          right: -50px;
          width: 140px;
          height: 140px;
          border-radius: 50%;
          background: ${theme.glow};
          filter: blur(40px);
          pointer-events: none;
          z-index: 0;
        }

        .stat-card:hover {
          transform: translateY(-5px) scale(1.02);
          box-shadow:
            0 16px 48px rgba(0,0,0,0.55),
            0 0 0 1px ${theme.accent}40,
            0 0 24px ${theme.glow},
            0 1px 0 rgba(255,255,255,0.07) inset;
        }

        .stat-card-inner {
          position: relative;
          z-index: 1;
        }

        .stat-card-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 22px;
        }

        .stat-card-icon {
          width: 34px;
          height: 34px;
          color: ${theme.accent};
          opacity: 0.9;
          filter: drop-shadow(0 0 8px ${theme.glow});
        }

        .stat-card-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: ${theme.accent};
          opacity: 0.7;
          box-shadow: 0 0 10px ${theme.accent}, 0 0 4px ${theme.accent};
          animation: statPulse 2.5s ease-in-out infinite;
        }

        @keyframes statPulse {
          0%, 100% { opacity: 0.7; box-shadow: 0 0 10px ${theme.accent}, 0 0 4px ${theme.accent}; }
          50% { opacity: 1; box-shadow: 0 0 16px ${theme.accent}, 0 0 8px ${theme.accent}; }
        }

        .stat-card-value {
          font-family: 'DM Mono', monospace;
          font-size: 2.8rem;
          font-weight: 500;
          color: #fff;
          letter-spacing: -0.04em;
          line-height: 1;
          margin-bottom: 8px;
          text-shadow: 0 0 20px rgba(255,255,255,0.1);
        }

        .stat-card-title {
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.38);
          margin-bottom: 14px;
        }

        .stat-card-change {
          font-family: 'DM Mono', monospace;
          font-size: 0.72rem;
          color: ${theme.accent};
          opacity: 0.75;
          letter-spacing: 0.04em;
        }

        /* Accent bottom bar */
        .stat-card-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 2px;
          width: 55%;
          background: linear-gradient(90deg, ${theme.bar}cc, transparent);
          border-radius: 0 2px 0 0;
          z-index: 2;
        }

        /* Corner bracket decoration */
        .stat-card-bracket-tl,
        .stat-card-bracket-br {
          position: absolute;
          width: 12px;
          height: 12px;
          z-index: 2;
          opacity: 0.3;
        }
        .stat-card-bracket-tl {
          top: 10px; left: 10px;
          border-top: 1.5px solid ${theme.accent};
          border-left: 1.5px solid ${theme.accent};
          border-radius: 2px 0 0 0;
        }
        .stat-card-bracket-br {
          bottom: 10px; right: 10px;
          border-bottom: 1.5px solid ${theme.accent};
          border-right: 1.5px solid ${theme.accent};
          border-radius: 0 0 2px 0;
        }
      `}</style>

      <div className="stat-card">
        <div className="stat-card-bracket-tl" />
        <div className="stat-card-bracket-br" />

        <div className="stat-card-inner">
          <div className="stat-card-header">
            <div className="stat-card-icon">{icon}</div>
            <div className="stat-card-dot" />
          </div>
          <div className="stat-card-value">{value}</div>
          <div className="stat-card-title">{title}</div>
          {change && <div className="stat-card-change">{change}</div>}
        </div>

        <div className="stat-card-bar" />
      </div>
    </>
  );
}
