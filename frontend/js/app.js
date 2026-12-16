/**
 * One-Line Email Summarizer (OLES)
 * Professional React Application with Gmail Integration
 */

const { useState, useEffect, useRef, useCallback } = React;

const API = "";


/* ═══════════════════════════════════════════════════════════════
   AUTH PAGE — Login / Register
   ═══════════════════════════════════════════════════════════════ */

function AuthPage({ onAuth, initialError = "", theme = "dark", onToggleTheme }) {
  const [tab, setTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [success, setSuccess] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", org: "" });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    if (initialError) setError(initialError);
  }, [initialError]);

  const [loadingGoogle, setLoadingGoogle] = useState(false);

  const switchTab = (t) => { setTab(t); setError(""); setSuccess(""); };

  const handleGoogleLogin = async () => {
    setLoadingGoogle(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/auth/google/url`);
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        setError(data.detail || "Google OAuth configuration not found. Please sign in or register with your email and password/App Password.");
      }
    } catch {
      setError("Unable to connect to Google OAuth service. Please use email & password.");
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    if (!form.email || !form.password) {
      setError("Please enter your Mail ID and password.");
      return;
    }
    if (form.password.length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = { email: form.email.trim(), password: form.password };

      const res = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (!res.ok) { setError(data.detail || "Authentication failed."); return; }

      sessionStorage.setItem("oles_token", data.token);
      sessionStorage.setItem("oles_user", JSON.stringify(data.user));
      localStorage.setItem("oles_token", data.token);
      localStorage.setItem("oles_user", JSON.stringify(data.user));

      if (tab === "register") {
        setSuccess("Registered successfully! Connecting to " + data.user.email + "...");
        setTimeout(() => onAuth(data.user, data.token), 500);
      } else {
        onAuth(data.user, data.token);
      }
    } catch { setError("Network error. Is the server running?"); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg"></div>
      <div className="auth-orb auth-orb-1"></div>
      <div className="auth-orb auth-orb-2"></div>
      <div className="auth-orb auth-orb-3"></div>

      {onToggleTheme && (
        <div style={{ position: 'absolute', top: 20, right: 24, zIndex: 100 }}>
          <div className="theme-switch-pill">
            <button
              type="button"
              className={`theme-pill-btn ${theme === "light" ? "active" : ""}`}
              onClick={() => onToggleTheme("light")}
            >
              <i className="fa-solid fa-sun" style={{ color: theme === "light" ? "#fff" : "#f59e0b" }}></i>
              <span>Light</span>
            </button>
            <button
              type="button"
              className={`theme-pill-btn ${theme === "dark" ? "active" : ""}`}
              onClick={() => onToggleTheme("dark")}
            >
              <i className="fa-solid fa-moon" style={{ color: theme === "dark" ? "#fff" : "#818cf8" }}></i>
              <span>Dark</span>
            </button>
          </div>
        </div>
      )}

      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo"><i className="fa-solid fa-bolt-lightning"></i></div>
          <h1>One-Line Email Summarizer</h1>
          <p>AI-powered email digest system</p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${tab === "login" ? "active" : ""}`} onClick={() => switchTab("login")}>Sign In</button>
          <button className={`auth-tab ${tab === "register" ? "active" : ""}`} onClick={() => switchTab("register")}>Register</button>
        </div>

        {error && <div className="auth-alert error" style={{ marginBottom: 14 }}><i className="fa-solid fa-circle-exclamation"></i>{error}</div>}
        {success && <div className="auth-alert success" style={{ marginBottom: 14 }}><i className="fa-solid fa-circle-check"></i>{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label>{tab === "login" ? "Username (Mail ID)" : "Mail ID"}</label>
            <div className="auth-input-wrap">
              <i className="fa-solid fa-envelope"></i>
              <input
                type="email"
                className="auth-input"
                placeholder="yourmail@gmail.com"
                value={form.email}
                onChange={e => set("email", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>
            <div className="auth-input-wrap">
              <i className="fa-solid fa-lock"></i>
              <input
                type={showPw ? "text" : "password"}
                className="auth-input"
                placeholder="Enter password"
                value={form.password}
                onChange={e => set("password", e.target.value)}
                required
              />
              <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(!showPw)}>
                <i className={showPw ? "fa-solid fa-eye-slash" : "fa-solid fa-eye"}></i>
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit" disabled={loading || loadingGoogle}>
            {loading ? <><i className="fa-solid fa-spinner fa-spin"></i>{tab === "login" ? "Signing In..." : "Creating Account..."}</>
              : <><i className={tab === "login" ? "fa-solid fa-arrow-right-to-bracket" : "fa-solid fa-user-plus"}></i>{tab === "login" ? "Sign In" : "Create Account"}</>}
          </button>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="btn-google"
            onClick={handleGoogleLogin}
            disabled={loading || loadingGoogle}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              padding: '11px 16px',
              borderRadius: 10,
              fontSize: '0.88rem',
              fontWeight: 600,
              background: '#ffffff',
              color: '#1f2937',
              border: '1px solid rgba(255,255,255,0.2)',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
              transition: 'all 0.2s ease'
            }}
          >
            {loadingGoogle ? (
              <><i className="fa-solid fa-spinner fa-spin" style={{ color: '#4285F4' }}></i>Connecting to Google...</>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                </svg>
                Continue with Google
              </>
            )}
          </button>

          <div className="auth-footer" style={{ marginTop: 14 }}>
            {tab === "login" ? (
              <>Don't have an account? <button type="button" onClick={() => switchTab("register")} style={{ fontWeight: 700, color: '#818cf8', textDecoration: 'underline' }}>Register here</button></>
            ) : (
              <>Already registered? <button type="button" onClick={() => switchTab("login")} style={{ fontWeight: 700, color: '#818cf8', textDecoration: 'underline' }}>Sign In</button></>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   USER MENU
   ═══════════════════════════════════════════════════════════════ */

function UserMenu({ user, onLogout, theme = "dark", onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const initials = (user.full_name || "U").split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div className="user-avatar" style={{ background: user.avatar_color || 'hsl(240,70%,60%)' }}
        onClick={() => setOpen(!open)} title={user.full_name}>
        {user.gmail_picture ? <img src={user.gmail_picture} alt="" /> : initials}
      </div>
      {open && (
        <div className="user-menu">
          <div style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{user.full_name}</div>
            <div style={{ fontSize: '0.73rem', color: 'var(--text-dim)', marginTop: 2 }}>{user.email}</div>
            {user.gmail_connected && (
              <div style={{ fontSize: '0.68rem', color: 'var(--success)', marginTop: 3 }}>
                <i className="fa-solid fa-check-circle" style={{ marginRight: 4 }}></i>Gmail connected
              </div>
            )}
          </div>
          {onToggleTheme && (
            <button className="user-menu-item" onClick={() => { onToggleTheme(); }}>
              <i className={`fa-solid ${theme === "light" ? "fa-moon" : "fa-sun"}`} style={{ color: theme === "light" ? "#6366f1" : "#f59e0b" }}></i>
              <span>{theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}</span>
            </button>
          )}
          <div className="user-menu-sep"></div>
          <button className="user-menu-item danger" onClick={() => { setOpen(false); onLogout(); }}>
            <i className="fa-solid fa-right-from-bracket"></i>Sign Out
          </button>
        </div>
      )}
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   GOOGLE CALENDAR HELPER
   ═══════════════════════════════════════════════════════════════ */

function openGoogleCalendar(email) {
  const title = encodeURIComponent(`[Action Item] ${email.subject || "Email Follow-up"}`);
  const details = encodeURIComponent(
    `AI Summary: ${email.oneLineSummary || ""}\n\nFrom: ${email.senderName || "Sender"} <${email.senderAddress || ""}>\n\nDeadline flagged: ${email.deadlineText || "Pending action"}\n\nSearch email thread in Gmail:\nhttps://mail.google.com/mail/u/0/#search/${encodeURIComponent(email.subject || "")}\n\nGenerated by One-Line Email Summarizer`
  );

  let start = new Date();
  if (email.deadlineDue) {
    try {
      const d = new Date(email.deadlineDue);
      if (!isNaN(d.getTime())) start = d;
      else {
        start.setDate(start.getDate() + 1);
        start.setHours(17, 0, 0, 0);
      }
    } catch {
      start.setDate(start.getDate() + 1);
      start.setHours(17, 0, 0, 0);
    }
  } else {
    start.setDate(start.getDate() + 1);
    start.setHours(17, 0, 0, 0);
  }

  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const fmt = (dt) => dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const dates = `${fmt(start)}/${fmt(end)}`;

  const calUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dates}`;
  window.open(calUrl, "_blank", "noopener,noreferrer");
}


/* ═══════════════════════════════════════════════════════════════
   SMART REPLY HELPER (GMAIL-STYLE)
   ═══════════════════════════════════════════════════════════════ */

function sendSmartReply(email, replyText, showToast) {
  if (!replyText) return;
  // 1. Copy reply to clipboard for immediate convenience
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(replyText).catch(() => {});
  }
  if (showToast) {
    const preview = replyText.length > 32 ? replyText.slice(0, 32) + "..." : replyText;
    showToast(`Reply copied: "${preview}"`);
  }

  // 2. Open Gmail compose with pre-filled recipient, Re: subject, and body
  const recipient = email.senderAddress || "";
  const rawSubject = email.subject || "Email Follow-up";
  const replySubject = rawSubject.toLowerCase().startsWith("re:") ? rawSubject : `Re: ${rawSubject}`;

  const composeUrl = `https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(replyText)}`;
  window.open(composeUrl, "_blank", "noopener,noreferrer");
}


/* ═══════════════════════════════════════════════════════════════
   ROI & TIME-SAVED ANALYTICS MODAL
   ═══════════════════════════════════════════════════════════════ */

function RoiModal({ analytics, onClose }) {
  const [dailyEmails, setDailyEmails] = useState(40);
  const roi = analytics?.roi || {
    original_words_total: 8400,
    synthesized_words_total: 620,
    reading_mins_full: 42.0,
    reading_mins_summary: 3.1,
    reading_mins_saved: 38.9,
    hours_saved: 0.65,
    percent_saved: 92.6,
    productivity_value_inr: 390
  };

  // Human baseline: 200 wpm. Avg email = 185 words (~55s). OLES summary = 16 words (~4.8s).
  // Time saved per email = ~50.2 seconds = ~0.837 mins.
  const simDailyMinutesSaved = Math.round(dailyEmails * 0.837);
  const simMonthlyHoursSaved = ((simDailyMinutesSaved * 22) / 60).toFixed(1); // 22 working days
  const simMonthlyValue = Math.round(((simDailyMinutesSaved * 22) / 60) * 600); // Standard ₹600/hr professional baseline

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-panel" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 760, maxHeight: '90vh', overflowY: 'auto', padding: 26, boxShadow: '0 24px 60px rgba(0,0,0,0.7)' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.2rem', boxShadow: '0 4px 14px rgba(16,185,129,0.35)' }}>
              <i className="fa-solid fa-chart-line"></i>
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Time-Saved ROI & Executive Analytics
              </h2>
              <p style={{ margin: 0, fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                Measured against international reading standards (200 words per minute)
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-dim)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', cursor: 'pointer' }}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {/* 4 Hero KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 22 }}>
          <div className="roi-metric-card" style={{ borderLeft: '3px solid #10b981' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600 }}>READING TIME SAVED</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#10b981', margin: '4px 0' }}>
              {roi.reading_mins_saved} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>mins</span>
            </div>
            <span style={{ fontSize: '0.68rem', color: '#6ee7b7' }}>~{roi.hours_saved || (roi.reading_mins_saved / 60).toFixed(1)} work hours</span>
          </div>

          <div className="roi-metric-card" style={{ borderLeft: '3px solid #6366f1' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600 }}>COMPRESSION RATIO</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#818cf8', margin: '4px 0' }}>
              {roi.percent_saved}%
            </div>
            <span style={{ fontSize: '0.68rem', color: '#a5b4fc' }}>Reduction in reading clutter</span>
          </div>

          <div className="roi-metric-card" style={{ borderLeft: '3px solid #f59e0b' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600 }}>WORDS PROCESSED</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fbbf24', margin: '4px 0' }}>
              {(roi.original_words_total || 0).toLocaleString()}
            </div>
            <span style={{ fontSize: '0.68rem', color: '#fcd34d' }}>Condensed to {(roi.synthesized_words_total || 0).toLocaleString()} words</span>
          </div>

          <div className="roi-metric-card" style={{ borderLeft: '3px solid #a855f7' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: 600 }}>VALUE CREATED</span>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#c084fc', margin: '4px 0' }}>
              ₹{roi.productivity_value_inr || Math.round((roi.reading_mins_saved / 60) * 600)}
            </div>
            <span style={{ fontSize: '0.68rem', color: '#e9d5ff' }}>Billable productivity boost</span>
          </div>
        </div>

        {/* Visual Comparison Bar */}
        <div className="glass-card" style={{ padding: 18, marginBottom: 20 }}>
          <h4 style={{ fontSize: '0.86rem', fontWeight: 700, margin: '0 0 12px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <i className="fa-solid fa-scale-balanced" style={{ color: '#6366f1' }}></i>
            Reading Time Before vs. After OLES
          </h4>

          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Standard Reading Time (Full Text):</span>
              <strong style={{ color: '#f87171' }}>{roi.reading_mins_full} minutes</strong>
            </div>
            <div style={{ height: 10, borderRadius: 5, background: 'rgba(239,68,68,0.2)', overflow: 'hidden' }}>
              <div style={{ width: '100%', height: '100%', background: '#ef4444', borderRadius: 5 }}></div>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-secondary)' }}>OLES Reading Time (1-Line Summaries):</span>
              <strong style={{ color: '#10b981' }}>{roi.reading_mins_summary} minutes ({roi.percent_saved}% faster)</strong>
            </div>
            <div style={{ height: 10, borderRadius: 5, background: 'rgba(16,185,129,0.15)', overflow: 'hidden' }}>
              <div style={{ width: `${Math.max(5, 100 - roi.percent_saved)}%`, height: '100%', background: '#10b981', borderRadius: 5 }}></div>
            </div>
          </div>
        </div>

        {/* Interactive ROI Projection Simulator */}
        <div className="glass-card" style={{ padding: 20, background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(168,85,247,0.06) 100%)', border: '1px solid rgba(99,102,241,0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                <i className="fa-solid fa-sliders" style={{ color: '#a855f7', marginRight: 8 }}></i>
                Interactive Monthly ROI Calculator
              </h4>
              <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                Slide to estimate how much time and money OLES saves across your daily inbox
              </p>
            </div>
            <div style={{ background: 'rgba(99,102,241,0.2)', padding: '4px 12px', borderRadius: 20, border: '1px solid rgba(99,102,241,0.4)', color: '#c7d2fe', fontWeight: 700, fontSize: '0.82rem' }}>
              {dailyEmails} emails / day
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <input
              type="range"
              min="5"
              max="150"
              step="5"
              value={dailyEmails}
              onChange={e => setDailyEmails(Number(e.target.value))}
              className="roi-slider"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-dim)', marginTop: 4 }}>
              <span>5 emails/day (Light)</span>
              <span>40 emails/day (Average)</span>
              <span>150 emails/day (Heavy Executive)</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, textAlign: 'center', background: 'rgba(15,23,42,0.6)', padding: 12, borderRadius: 10 }}>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Daily Savings</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#38bdf8', marginTop: 2 }}>{simDailyMinutesSaved} min</div>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>per workday</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Monthly Hours</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399', marginTop: 2 }}>{simMonthlyHoursSaved} hrs</div>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>freed up every month</div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 600 }}>Productivity Gain</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fbbf24', marginTop: 2 }}>₹{simMonthlyValue.toLocaleString()}</div>
              <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>monthly billable value</div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 18, textAlign: 'right' }}>
          <button className="btn-primary" onClick={onClose} style={{ padding: '8px 20px' }}>
            <i className="fa-solid fa-check"></i>Done
          </button>
        </div>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   MAIN DASHBOARD
   ═══════════════════════════════════════════════════════════════ */

function Dashboard({ user, token, onLogout, theme = "dark", onToggleTheme }) {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [gmailStatus, setGmailStatus] = useState(null);
  const [showSummarizer, setShowSummarizer] = useState(false);
  const [showRoiModal, setShowRoiModal] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [toast, setToast] = useState(null);

  // Filters
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("priority");
  const [fetchLimit, setFetchLimit] = useState(30);
  const [actionOnly, setActionOnly] = useState(false);
  const [snoozedTotal, setSnoozedTotal] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [appPasswordInput, setAppPasswordInput] = useState("");
  const [syncError, setSyncError] = useState("");

  const catChartRef = useRef(null);
  const volChartRef = useRef(null);
  const catChartInst = useRef(null);
  const volChartInst = useRef(null);

  const authHeaders = { "Authorization": `Bearer ${token}` };
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };
  const handleSmartReply = (email, replyText) => {
    sendSmartReply(email, replyText, showToast);
  };

  // Fetch data
  useEffect(() => {
    loadEmails();
    loadAnalytics();
  }, [category, sortBy]);

  useEffect(() => {
    const t = setTimeout(loadEmails, 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadEmails = async () => {
    try {
      setLoading(true);
      const p = new URLSearchParams();
      if (category !== "all") p.append("category", category);
      if (search.trim()) p.append("search", search.trim());
      p.append("sort", sortBy);
      const res = await fetch(`${API}/api/emails?${p}`, { headers: authHeaders });
      const data = await res.json();
      setEmails(data.items || []);
      if (data.snoozed_total !== undefined) {
        setSnoozedTotal(data.snoozed_total);
      }
    } catch { }
    finally { setLoading(false); }
  };

  const loadAnalytics = async () => {
    try {
      const res = await fetch(`${API}/api/analytics`, { headers: authHeaders });
      setAnalytics(await res.json());
    } catch { }
  };

  const handleSnooze = async (emailId, hours) => {
    try {
      const res = await fetch(`${API}/api/emails/${emailId}/snooze`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ hours })
      });
      if (res.ok) {
        const hLabel = hours < 24 ? `${hours} hours` : `${Math.round(hours / 24)} day(s)`;
        showToast(`Email snoozed for ${hLabel}`);
        loadEmails();
        loadAnalytics();
      } else {
        showToast("Could not snooze email.");
      }
    } catch {
      showToast("Network error snoozing email.");
    }
  };

  const handleUnsnooze = async (emailId) => {
    try {
      const res = await fetch(`${API}/api/emails/${emailId}/unsnooze`, {
        method: "POST",
        headers: authHeaders
      });
      if (res.ok) {
        showToast("Email restored to active inbox!");
        loadEmails();
        loadAnalytics();
      } else {
        showToast("Could not restore email.");
      }
    } catch {
      showToast("Network error restoring email.");
    }
  };

  const handleSyncEmails = async () => {
    setSyncing(true);
    setSyncError("");
    try {
      const res = await fetch(`${API}/api/auth/sync-my-emails?max_emails=${fetchLimit}`, {
        method: "POST",
        headers: authHeaders
      });
      const data = await res.json();
      if (data.status === "success") {
        showToast(data.message || `Synced ${data.count} emails!`);
        loadEmails();
        loadAnalytics();
      } else if (data.status === "needs_password" || data.status === "auth_error") {
        setShowPasswordPrompt(true);
        if (data.message) setSyncError(data.message);
      } else {
        showToast(data.message || "Email sync completed.");
      }
    } catch {
      showToast("Sync request failed. Server offline?");
    } finally {
      setSyncing(false);
    }
  };

  const handleExportSummaries = () => {
    const listToExport = actionOnly
      ? emails.filter(e => (e.actionItems && e.actionItems.length > 0) || e.deadlineText)
      : emails;
    if (!listToExport.length) {
      showToast("No emails to export.");
      return;
    }
    const digest = listToExport.map((e, idx) =>
      `${idx + 1}. [${(e.category || "GENERAL").toUpperCase()}] ${e.subject}\n   Summary: ${e.oneLineSummary}\n   From: ${e.senderName} <${e.senderAddress}>\n   Priority: ${e.priorityScore}/100 | Confidence: ${(e.confidenceScore * 100).toFixed(0)}%${e.deadlineText ? ` | Deadline: ${e.deadlineText}` : ''}`
    ).join("\n\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(digest)
        .then(() => showToast(`Copied ${listToExport.length} summaries to clipboard!`))
        .catch(() => showToast("Summaries ready!"));
    } else {
      showToast(`Digest formatted (${listToExport.length} emails).`);
    }
  };

  const handleSaveAppPassword = async (e) => {
    e.preventDefault();
    if (!appPasswordInput.trim()) return;
    setSyncing(true);
    setSyncError("");
    try {
      const res = await fetch(`${API}/api/auth/update-mail-password`, {
        method: "POST",
        headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ mail_password: appPasswordInput.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setSyncError(data.detail || "Authentication failed. Check password.");
        return;
      }
      setShowPasswordPrompt(false);
      setAppPasswordInput("");
      showToast(data.message || "Emails synced successfully!");
      loadEmails();
      loadAnalytics();
    } catch (err) {
      setSyncError("Network error. Please try again.");
    } finally {
      setSyncing(false);
    }
  };

  // Charts
  useEffect(() => {
    if (!analytics) return;
    const isLight = theme === "light";
    const textColor = isLight ? '#475569' : '#94a3b8';
    const gridColor = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.03)';

    if (catChartRef.current) {
      if (catChartInst.current) catChartInst.current.destroy();
      const dist = analytics.category_distribution || [];
      catChartInst.current = new Chart(catChartRef.current, {
        type: 'doughnut',
        data: { labels: dist.map(c => c.category), datasets: [{ data: dist.map(c => c.count), backgroundColor: ['#ef4444','#f59e0b','#a855f7','#3b82f6'], borderColor: isLight ? '#ffffff' : '#0f1629', borderWidth: 2, hoverOffset: 5 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: textColor, font: { family: 'Inter', size: 11 } } } }, cutout: '68%' }
      });
    }
    if (volChartRef.current) {
      if (volChartInst.current) volChartInst.current.destroy();
      const vol = analytics.seven_day_volume || [];
      volChartInst.current = new Chart(volChartRef.current, {
        type: 'line',
        data: { labels: vol.map(v => v.date), datasets: [{ label: 'Emails', data: vol.map(v => v.count), borderColor: '#6366f1', backgroundColor: isLight ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.1)', borderWidth: 2.5, fill: true, tension: 0.35, pointBackgroundColor: '#8b5cf6', pointRadius: 3.5 }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { x: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 10 } } }, y: { grid: { color: gridColor }, ticks: { color: textColor, stepSize: 2, font: { size: 10 } } } }, plugins: { legend: { display: false } } }
      });
    }
  }, [analytics, theme]);

  const handleFeedback = async (summaryId, emailId, thumb, rating) => {
    try {
      await fetch(`${API}/api/feedback`, {
        method: "POST", headers: { ...authHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ summary_id: summaryId, email_id: emailId, thumb, rating })
      });
      setEmails(emails.map(e => e.id === summaryId ? { ...e, feedback: { thumb, rating } } : e));
      showToast("Feedback recorded!");
    } catch { }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          background: 'var(--accent-gradient)', color: '#fff', padding: '11px 18px', borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)', fontSize: '0.85rem', fontWeight: 500,
          display: 'flex', alignItems: 'center', gap: 8, animation: 'cardIn 0.3s ease'
        }}>
          <i className="fa-solid fa-circle-check"></i>{toast}
        </div>
      )}

      {/* Header */}
      <header className="glass-panel" style={{ margin: '14px 20px', padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11, background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.1rem', color: '#fff', boxShadow: '0 4px 12px rgba(99,102,241,0.35)'
          }}>
            <i className="fa-solid fa-bolt-lightning"></i>
          </div>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              One-Line Email Summarizer
            </h1>
            <p style={{ margin: 0, fontSize: '0.73rem', color: 'var(--text-dim)' }}>
              AI-Powered Email Digest System
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: 8, border: '1px solid var(--border)' }}>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', fontWeight: 600 }}>Fetch:</span>
            <select
              value={fetchLimit}
              onChange={e => setFetchLimit(Number(e.target.value))}
              style={{ background: 'transparent', border: 'none', color: 'var(--accent-light)', fontSize: '0.78rem', fontWeight: 700, outline: 'none', cursor: 'pointer' }}
              title="Number of emails to fetch from inbox"
            >
              <option value="15" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>15 Mails</option>
              <option value="30" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>30 Mails</option>
              <option value="50" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>50 Mails</option>
              <option value="100" style={{ background: 'var(--bg-surface)', color: 'var(--text-primary)' }}>100 Mails</option>
            </select>
          </div>

          <button
            className="btn-secondary"
            onClick={handleSyncEmails}
            disabled={syncing}
            style={{ fontWeight: 600, gap: 7 }}
            title={`Fetch and sync latest ${fetchLimit} emails for ${user?.email}`}
          >
            <i className={`fa-solid ${syncing ? 'fa-spinner fa-spin' : 'fa-rotate'}`} style={{ color: '#6366f1' }}></i>
            <span style={{ fontSize: '0.8rem' }}>{syncing ? 'Syncing...' : 'Sync Mails'}</span>
          </button>

          <button
            className="btn-secondary"
            onClick={handleExportSummaries}
            style={{ fontWeight: 600, gap: 6 }}
            title="Export all one-line summaries to clipboard"
          >
            <i className="fa-solid fa-copy" style={{ color: '#10b981' }}></i>
            <span style={{ fontSize: '0.8rem' }}>Export Digest</span>
          </button>

          <button
            className="btn-secondary"
            onClick={() => setShowRoiModal(true)}
            style={{ fontWeight: 600, gap: 6, borderColor: 'rgba(16,185,129,0.3)', color: '#34d399' }}
            title="View weekly time-saved ROI and interactive productivity calculator"
          >
            <i className="fa-solid fa-chart-line" style={{ color: '#10b981' }}></i>
            <span style={{ fontSize: '0.8rem' }}>ROI & Analytics</span>
          </button>

          <button className="btn-primary" onClick={() => setShowSummarizer(true)}>
            <i className="fa-solid fa-plus"></i>Summarize
          </button>

          <div className="theme-switch-pill" title="Toggle Light / Dark Theme">
            <button
              type="button"
              className={`theme-pill-btn ${theme === "light" ? "active" : ""}`}
              onClick={() => onToggleTheme("light")}
            >
              <i className="fa-solid fa-sun" style={{ color: theme === "light" ? "#fff" : "#f59e0b" }}></i>
              <span>Light</span>
            </button>
            <button
              type="button"
              className={`theme-pill-btn ${theme === "dark" ? "active" : ""}`}
              onClick={() => onToggleTheme("dark")}
            >
              <i className="fa-solid fa-moon" style={{ color: theme === "dark" ? "#fff" : "#818cf8" }}></i>
              <span>Dark</span>
            </button>
          </div>

          <UserMenu user={user} onLogout={onLogout} theme={theme} onToggleTheme={onToggleTheme} />
        </div>
      </header>

      {/* Main */}
      <main style={{ padding: '0 20px 32px', flex: 1, maxWidth: 1400, margin: '0 auto', width: '100%' }}>

        {/* Analytics Cards — 3 clean metric cards without Deadlines Found */}
        {analytics && (
          <section style={{ marginBottom: 24 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 16 }}>
              {[
                { label: 'Emails Processed', value: analytics.total_emails, icon: 'fa-envelope', color: '#6366f1', sub: '100% parsed & summarized' },
                { label: 'Avg Confidence', value: `${(analytics.avg_confidence * 100).toFixed(0)}%`, icon: 'fa-brain', color: '#a855f7', sub: 'Cosine semantic similarity' },
                { label: 'Time Saved', value: `${analytics.estimated_reading_minutes_saved} min`, icon: 'fa-hourglass-half', color: '#10b981', sub: 'Click for ROI Calculator ↗', isRoi: true }
              ].map((card, i) => (
                <div key={i} className="glass-card" onClick={card.isRoi ? () => setShowRoiModal(true) : undefined} style={{ padding: '16px 20px', cursor: card.isRoi ? 'pointer' : 'default' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{card.label}</span>
                    <i className={`fa-solid ${card.icon}`} style={{ color: card.color, fontSize: '0.9rem' }}></i>
                  </div>
                  <div style={{ fontSize: '1.7rem', fontWeight: 800, marginTop: 6, color: 'var(--text-primary)' }}>{card.value}</div>
                  <div style={{ fontSize: '0.7rem', color: card.color, marginTop: 3 }}>{card.sub}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 14 }}>
              <div className="glass-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
                  <i className="fa-solid fa-chart-pie" style={{ marginRight: 7, color: '#a855f7' }}></i>Category Distribution
                </h3>
                <div style={{ height: 170, position: 'relative' }}><canvas ref={catChartRef}></canvas></div>
              </div>
              <div className="glass-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
                  <i className="fa-solid fa-chart-line" style={{ marginRight: 7, color: '#6366f1' }}></i>7-Day Volume
                </h3>
                <div style={{ height: 170, position: 'relative' }}><canvas ref={volChartRef}></canvas></div>
              </div>
            </div>
          </section>
        )}

        {/* Filters */}
        <section className="glass-panel" style={{ padding: '12px 16px', marginBottom: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: 400 }}>
              <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)', fontSize: '0.8rem' }}></i>
              <input
                type="text" placeholder="Search emails..." value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.84rem', outline: 'none' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {["all", "Urgent", "Important", "Promotional", "General"].map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  style={{
                    padding: '5px 12px', borderRadius: 16, fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer',
                    border: '1px solid', background: category === c ? 'var(--accent-gradient)' : 'rgba(255,255,255,0.04)',
                    borderColor: category === c ? 'transparent' : 'var(--border)',
                    color: category === c ? '#fff' : 'var(--text-secondary)'
                  }}
                >{c === "all" ? "All" : c}</button>
              ))}

              <button
                onClick={() => setCategory(category === "snoozed" ? "all" : "snoozed")}
                style={{
                  padding: '5px 12px', borderRadius: 16, fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer',
                  border: '1px solid',
                  background: category === "snoozed" ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.04)',
                  borderColor: category === "snoozed" ? '#6366f1' : 'rgba(255,255,255,0.08)',
                  color: category === "snoozed" ? '#a5b4fc' : 'var(--text-secondary)',
                  display: 'inline-flex', alignItems: 'center', gap: 5
                }}
                title="View snoozed emails"
              >
                <i className="fa-regular fa-clock" style={{ color: category === "snoozed" ? '#818cf8' : 'var(--text-dim)' }}></i>
                Snoozed {snoozedTotal > 0 ? `(${snoozedTotal})` : ''}
              </button>

              <button
                onClick={() => setActionOnly(!actionOnly)}
                style={{
                  padding: '5px 12px', borderRadius: 16, fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer',
                  border: '1px solid',
                  background: actionOnly ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.04)',
                  borderColor: actionOnly ? '#f59e0b' : 'rgba(255,255,255,0.08)',
                  color: actionOnly ? '#fcd34d' : 'var(--text-secondary)',
                  display: 'inline-flex', alignItems: 'center', gap: 5
                }}
                title="Filter emails with action items or deadlines"
              >
                <i className="fa-solid fa-bolt" style={{ color: actionOnly ? '#f59e0b' : 'var(--text-dim)' }}></i>
                Action Items
              </button>
            </div>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: 8, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.78rem', outline: 'none' }}
            >
              <option value="priority">Priority</option>
              <option value="date">Newest</option>
              <option value="confidence">Confidence</option>
            </select>
          </div>
        </section>

        {/* Email Feed */}
        <section>
          {(() => {
            const visibleEmails = actionOnly
              ? emails.filter(e => (e.actionItems && e.actionItems.length > 0) || e.deadlineText)
              : emails;

            return (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    <i className="fa-solid fa-inbox" style={{ marginRight: 8, color: '#6366f1' }}></i>
                    Email Digest ({visibleEmails.length}{actionOnly ? ' action-flagged' : ''})
                  </h2>
                </div>

                {loading ? (
                  <div style={{ padding: 50, textAlign: 'center', color: 'var(--text-dim)' }}>
                    <i className="fa-solid fa-spinner fa-spin fa-2x" style={{ color: '#6366f1', marginBottom: 10 }}></i>
                    <p>Analyzing emails...</p>
                  </div>
                ) : visibleEmails.length === 0 ? (
                  <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
                    <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(99,102,241,0.1)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#818cf8', fontSize: '1.5rem', marginBottom: 14 }}>
                      <i className="fa-solid fa-inbox"></i>
                    </div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>
                      {actionOnly ? "No action-required emails found" : "No emails synced yet"}
                    </h3>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', maxWidth: 460, margin: '0 auto 18px', lineHeight: 1.5 }}>
                      {actionOnly
                        ? "None of the fetched emails currently contain pending action items or deadlines."
                        : `Ready to fetch emails for ${user?.email}. Click below to fetch up to ${fetchLimit} real emails directly from your inbox!`
                      }
                    </p>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button className="btn-primary" onClick={handleSyncEmails} disabled={syncing}>
                        <i className={`fa-solid ${syncing ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-down'}`}></i>
                        {syncing ? "Fetching Emails..." : `Fetch ${fetchLimit} Mails Now`}
                      </button>
                      <button className="btn-secondary" onClick={() => setShowPasswordPrompt(true)}>
                        <i className="fa-solid fa-key" style={{ color: '#f59e0b' }}></i>Connect App Password
                      </button>
                      <button className="btn-secondary" onClick={() => setShowSummarizer(true)}>
                        <i className="fa-solid fa-plus"></i>Quick Summarize
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {visibleEmails.map(email => (
                      <EmailCard
                        key={email.id}
                        email={email}
                        onFeedback={handleFeedback}
                        onView={() => setSelectedEmail(email)}
                        onSnooze={handleSnooze}
                        onUnsnooze={handleUnsnooze}
                        onSmartReply={handleSmartReply}
                      />
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </section>
      </main>

      {/* Modals */}
      {showPasswordPrompt && (
        <div className="modal-overlay" onClick={() => setShowPasswordPrompt(false)}>
          <div className="glass-panel" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 460, padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(234,67,53,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ea4335', fontSize: '1.1rem' }}>
                  <i className="fa-brands fa-google"></i>
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Gmail Inbox Sync</h3>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-dim)' }}>{user?.email}</p>
                </div>
              </div>
              <button onClick={() => setShowPasswordPrompt(false)} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', fontSize: '1.1rem', cursor: 'pointer' }}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12 }}>
              Google requires a 16-character App Password to allow secure email reading for accounts with 2-Step Verification.
            </p>

            <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, padding: '10px 12px', fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              👉 Generate your 16-letter code: <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'underline', fontWeight: 600 }}>myaccount.google.com/apppasswords</a>
            </div>

            {syncError && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, padding: '10px 12px', fontSize: '0.78rem', color: '#fca5a5', marginBottom: 12, lineHeight: 1.45 }}>
                <div style={{ fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6, color: '#ef4444' }}>
                  <i className="fa-solid fa-triangle-exclamation"></i>Connection Notice
                </div>
                <div>{syncError}</div>
                {(syncError.includes("10060") || syncError.includes("timed out") || syncError.includes("blocked") || syncError.includes("party did not")) && (
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed rgba(239,68,68,0.3)', color: 'var(--text-primary)', fontSize: '0.76rem' }}>
                    💡 <strong>Quick Fix:</strong> Your current Wi-Fi/campus network blocks mail port 993. <strong>Connect your laptop to your Mobile Hotspot</strong> and retry, or sign in with <strong>Continue with Google</strong>.
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSaveAppPassword}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                  Enter 16-Character App Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="xxxx xxxx xxxx xxxx"
                  value={appPasswordInput}
                  onChange={e => setAppPasswordInput(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 8, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.88rem' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn-secondary" onClick={() => setShowPasswordPrompt(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={syncing}>
                  {syncing ? <><i className="fa-solid fa-spinner fa-spin"></i>Fetching...</> : <><i className="fa-solid fa-cloud-arrow-down"></i>Connect & Fetch Mails</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showSummarizer && <SummarizerModal onClose={() => setShowSummarizer(false)} onDone={() => { setShowSummarizer(false); showToast("Email summarized!"); loadEmails(); loadAnalytics(); }} token={token} />}
      {showRoiModal && <RoiModal analytics={analytics} onClose={() => setShowRoiModal(false)} />}
      {selectedEmail && <DetailModal email={selectedEmail} onClose={() => setSelectedEmail(null)} onSnooze={handleSnooze} onSmartReply={handleSmartReply} />}
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   EMAIL CARD
   ═══════════════════════════════════════════════════════════════ */

function EmailCard({ email, onFeedback, onView, onSnooze, onUnsnooze, onSmartReply }) {
  const [mode, setMode] = useState("concise");
  const [snoozeOpen, setSnoozeOpen] = useState(false);

  const badgeClass = { Urgent: "badge-urgent", Important: "badge-important", Promotional: "badge-promotional", General: "badge-general" }[email.category] || "badge-general";
  const pScore = email.priorityScore || 0;
  const pColor = pScore >= 80 ? '#ef4444' : pScore >= 60 ? '#f59e0b' : pScore >= 40 ? '#3b82f6' : '#64748b';
  const summary = email.modes?.[mode] || email.oneLineSummary;
  const wc = summary ? summary.trim().split(/\s+/).length : 0;
  const isSnoozed = email.snoozedUntil && new Date(email.snoozedUntil) > new Date();

  return (
    <div className="glass-card" style={{ padding: '18px 22px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.9rem', color: pColor, fontWeight: 700
          }}>
            {(email.senderName || "E")[0].toUpperCase()}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{email.senderName || 'Sender'}</span>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-dim)' }}>&lt;{email.senderAddress}&gt;</span>
            </div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: 1 }}>{email.subject}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {email.deadlineText && (
            <span style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 4, background: 'rgba(245,158,11,0.15)', color: '#fcd34d', border: '1px solid rgba(245,158,11,0.3)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <i className="fa-regular fa-clock"></i>{email.deadlineText}
            </span>
          )}
          {isSnoozed && (
            <span style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 4, background: 'rgba(99,102,241,0.18)', color: '#c7d2fe', border: '1px solid rgba(99,102,241,0.35)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <i className="fa-solid fa-moon"></i>Snoozed
            </span>
          )}
          <span className={`badge ${badgeClass}`}>{email.category}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(0,0,0,0.25)', padding: '3px 8px', borderRadius: 6, border: `1px solid ${pColor}30` }}>
            <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Score</span>
            <span style={{ fontWeight: 800, fontSize: '0.82rem', color: pColor }}>{pScore}</span>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="summary-box" style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {["concise", "action_oriented", "executive"].map(m => (
              <span key={m} onClick={() => setMode(m)}
                style={{
                  fontSize: '0.68rem', cursor: 'pointer', padding: '1px 7px', borderRadius: 5,
                  background: mode === m ? 'rgba(99,102,241,0.2)' : 'transparent',
                  color: mode === m ? '#a5b4fc' : 'var(--text-dim)', fontWeight: mode === m ? 600 : 400
                }}
              >{m.replace('_', ' ')}</span>
            ))}
          </div>
          <span style={{ fontSize: '0.66rem', padding: '1px 5px', borderRadius: 4, background: wc <= 20 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: wc <= 20 ? '#6ee7b7' : '#fca5a5' }}>
            {wc} words
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500, lineHeight: 1.45 }}>
          &ldquo;{summary}&rdquo;
        </p>
      </div>

      {/* Gmail-Style Smart Reply Recommendations */}
      {email.smartReplies && email.smartReplies.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <i className="fa-solid fa-reply" style={{ color: '#818cf8', fontSize: '0.68rem' }}></i> Suggested:
          </span>
          {email.smartReplies.map((reply, idx) => (
            <button
              key={idx}
              className="smart-reply-chip"
              onClick={() => onSmartReply && onSmartReply(email, reply)}
              title={`Click to copy & open Gmail reply: "${reply}"`}
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Meta */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
          {email.keywords?.map((kw, i) => <span key={i} className="keyword-chip">#{kw}</span>)}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Confidence:</span>
          <span style={{ fontWeight: 700, fontSize: '0.72rem', color: email.confidenceScore >= 0.85 ? '#10b981' : email.confidenceScore >= 0.55 ? '#f59e0b' : '#ef4444' }}>
            {(email.confidenceScore * 100).toFixed(0)}%
          </span>
          <button onClick={() => onFeedback(email.id, email.emailId, "UP", 5)}
            style={{ background: email.feedback?.thumb === "UP" ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: email.feedback?.thumb === "UP" ? '#10b981' : 'var(--text-dim)', borderRadius: 6, padding: '2px 6px', cursor: 'pointer', fontSize: '0.72rem' }}>
            <i className="fa-solid fa-thumbs-up"></i>
          </button>
          <button onClick={() => onFeedback(email.id, email.emailId, "DOWN", 2)}
            style={{ background: email.feedback?.thumb === "DOWN" ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: email.feedback?.thumb === "DOWN" ? '#ef4444' : 'var(--text-dim)', borderRadius: 6, padding: '2px 6px', cursor: 'pointer', fontSize: '0.72rem' }}>
            <i className="fa-solid fa-thumbs-down"></i>
          </button>

          {/* 1-Click Google Calendar */}
          <button
            onClick={() => openGoogleCalendar(email)}
            className="btn-secondary"
            style={{ padding: '3px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 4, color: '#fcd34d', borderColor: 'rgba(245,158,11,0.25)' }}
            title="1-Click: Add deadline or follow-up to Google Calendar"
          >
            <i className="fa-regular fa-calendar-plus" style={{ color: '#f59e0b' }}></i>
            <span>Calendar</span>
          </button>

          {/* 1-Click Snooze & Follow-up */}
          {isSnoozed ? (
            <button
              onClick={() => onUnsnooze(email.emailId || email.id)}
              className="btn-secondary"
              style={{ padding: '3px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 4, color: '#38bdf8', borderColor: 'rgba(56,189,248,0.3)' }}
              title="Un-snooze and restore email to active inbox"
            >
              <i className="fa-solid fa-bell"></i>
              <span>Un-snooze</span>
            </button>
          ) : (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setSnoozeOpen(!snoozeOpen)}
                className="btn-secondary"
                style={{ padding: '3px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-primary)' }}
                title="Snooze email until later"
              >
                <i className="fa-regular fa-clock" style={{ color: '#94a3b8' }}></i>
                <span>Snooze ▾</span>
              </button>
              {snoozeOpen && (
                <div className="snooze-dropdown" onClick={e => e.stopPropagation()}>
                  <button className="snooze-option" onClick={() => { setSnoozeOpen(false); onSnooze(email.emailId || email.id, 4); }}>
                    <i className="fa-regular fa-sun" style={{ color: '#f59e0b' }}></i> Later today (+4h)
                  </button>
                  <button className="snooze-option" onClick={() => { setSnoozeOpen(false); onSnooze(email.emailId || email.id, 24); }}>
                    <i className="fa-solid fa-calendar-day" style={{ color: '#3b82f6' }}></i> Tomorrow (+24h)
                  </button>
                  <button className="snooze-option" onClick={() => { setSnoozeOpen(false); onSnooze(email.emailId || email.id, 168); }}>
                    <i className="fa-solid fa-calendar-week" style={{ color: '#a855f7' }}></i> Next week (+7d)
                  </button>
                </div>
              )}
            </div>
          )}

          <a
            href={`https://mail.google.com/mail/u/0/#search/${encodeURIComponent(email.subject || '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
            title="Open email thread in Gmail"
            style={{ padding: '3px 8px', fontSize: '0.72rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4, color: '#93c5fd' }}
          >
            <i className="fa-brands fa-google" style={{ color: '#ea4335' }}></i>
            <span>Gmail ↗</span>
          </a>
          <button
            className="btn-primary"
            onClick={onView}
            style={{ padding: '3px 10px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            title="Read full email message & AI details"
          >
            <i className="fa-regular fa-envelope-open"></i>
            <span>Read Full</span>
          </button>
        </div>
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   SUMMARIZER MODAL
   ═══════════════════════════════════════════════════════════════ */

function SummarizerModal({ onClose, onDone, token }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sender, setSender] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async () => {
    if (!subject.trim() || !body.trim()) return;
    setProcessing(true);
    try {
      const res = await fetch(`${API}/api/emails/summarize-live`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ subject, body, sender_name: sender || "Unknown", sender_email: senderEmail || "user@email.com", max_words: 20 })
      });
      setResult(await res.json());
    } catch { }
    finally { setProcessing(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-panel" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 720, maxHeight: '90vh', overflowY: 'auto', padding: 26 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
            <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#6366f1', marginRight: 8 }}></i>
            Email Summarizer
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-dim)', fontSize: '1.1rem', cursor: 'pointer' }}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Sender Name</label>
              <input value={sender} onChange={e => setSender(e.target.value)} placeholder="John Doe"
                style={{ width: '100%', padding: '8px 11px', borderRadius: 8, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.84rem', marginTop: 4 }} />
            </div>
            <div>
              <label style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Sender Email</label>
              <input value={senderEmail} onChange={e => setSenderEmail(e.target.value)} placeholder="john@example.com"
                style={{ width: '100%', padding: '8px 11px', borderRadius: 8, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.84rem', marginTop: 4 }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Subject</label>
            <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Email subject line"
              style={{ width: '100%', padding: '8px 11px', borderRadius: 8, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.86rem', marginTop: 4 }} />
          </div>

          <div>
            <label style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Email Body</label>
            <textarea rows={4} value={body} onChange={e => setBody(e.target.value)} placeholder="Paste email content here..."
              style={{ width: '100%', padding: '9px 11px', borderRadius: 8, background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '0.84rem', resize: 'vertical', marginTop: 4 }} />
          </div>

          <button className="btn-primary" onClick={submit} disabled={processing} style={{ alignSelf: 'flex-end' }}>
            {processing ? <><i className="fa-solid fa-spinner fa-spin"></i>Processing...</> : <><i className="fa-solid fa-bolt"></i>Summarize</>}
          </button>
        </div>

        {result && result.summary && (
          <div style={{ marginTop: 20, padding: 18, borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10b981' }}>
                <i className="fa-solid fa-circle-check"></i> Generated in {result.processing_time_ms}ms
              </span>
            </div>
            <div className="summary-box">
              <p style={{ margin: 0, fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                &ldquo;{result.summary.oneLineSummary}&rdquo;
              </p>
              <span style={{ fontSize: '0.68rem', color: '#10b981', marginTop: 3, display: 'inline-block' }}>
                {result.summary.wordCount} words | {result.summary.category} | Score: {result.summary.priorityScore}
              </span>
            </div>

            {result.summary.smartReplies && result.summary.smartReplies.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                  <i className="fa-solid fa-reply" style={{ color: '#818cf8', fontSize: '0.68rem' }}></i> Recommended Quick Replies:
                </span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {result.summary.smartReplies.map((reply, idx) => (
                    <button
                      key={idx}
                      className="smart-reply-chip"
                      onClick={() => {
                        if (navigator.clipboard && navigator.clipboard.writeText) {
                          navigator.clipboard.writeText(reply).catch(() => {});
                        }
                        alert(`Copied reply to clipboard: "${reply}"`);
                      }}
                      title="Click to copy suggested reply"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: 14, textAlign: 'right' }}>
              <button className="btn-primary" onClick={onDone}><i className="fa-solid fa-check"></i>Add to Digest</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   DETAIL MODAL
   ═══════════════════════════════════════════════════════════════ */

function DetailModal({ email, onClose, onSnooze, onSmartReply }) {
  const [tab, setTab] = useState("body"); // "body" or "ai"
  const gmailUrl = `https://mail.google.com/mail/u/0/#search/${encodeURIComponent(email.subject || "")}`;
  const fullText = email.body || email.cleanedBody || "";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="glass-panel" onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 740, maxHeight: '88vh', overflowY: 'auto', padding: 26, boxShadow: '0 24px 60px rgba(0,0,0,0.6)' }}>
        
        {/* Header with Title & Direct Open in Gmail button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: '1 1 300px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className={`badge badge-${(email.category || "general").toLowerCase()}`}>{email.category}</span>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-dim)' }}>{email.receivedAt ? new Date(email.receivedAt).toLocaleString() : ''}</span>
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)', lineHeight: 1.35 }}>{email.subject}</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              From: <strong style={{ color: 'var(--text-primary)' }}>{email.senderName}</strong> &lt;{email.senderAddress}&gt;
            </p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={() => openGoogleCalendar(email)}
              className="btn-secondary"
              style={{ padding: '6px 14px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 6, color: '#fcd34d', borderColor: 'rgba(245,158,11,0.3)' }}
              title="Add follow-up to Google Calendar"
            >
              <i className="fa-regular fa-calendar-plus" style={{ color: '#f59e0b' }}></i>
              <span>Add to Calendar</span>
            </button>
            <a
              href={gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ padding: '6px 14px', fontSize: '0.78rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              title="Open this thread directly in Gmail"
            >
              <i className="fa-brands fa-google" style={{ color: '#fff' }}></i>
              <span>Open in Gmail ↗</span>
            </a>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-dim)', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', cursor: 'pointer' }}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: 10 }}>
          <button
            className={`modal-tab-btn ${tab === "body" ? "active" : ""}`}
            onClick={() => setTab("body")}
          >
            <i className="fa-regular fa-envelope-open" style={{ marginRight: 6 }}></i>
            Full Email Message
          </button>
          <button
            className={`modal-tab-btn ${tab === "ai" ? "active" : ""}`}
            onClick={() => setTab("ai")}
          >
            <i className="fa-solid fa-brain" style={{ marginRight: 6 }}></i>
            AI Summary & Insights
          </button>
        </div>

        {/* Tab: Full Email Message */}
        {tab === "body" && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                ORIGINAL EMAIL CONTENT
              </span>
              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '0.74rem', color: '#818cf8', textDecoration: 'underline' }}
              >
                Read in Gmail Webmail ↗
              </a>
            </div>
            
            <div className="email-reader-pane">
              {fullText ? fullText : (
                <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-dim)' }}>
                  <i className="fa-solid fa-file-lines fa-2x" style={{ marginBottom: 10, opacity: 0.5 }}></i>
                  <p style={{ margin: 0 }}>Full email body is not stored locally.</p>
                  <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ marginTop: 12, display: 'inline-flex', textDecoration: 'none' }}>
                    Open complete thread in Gmail ↗
                  </a>
                </div>
              )}
            </div>

            {/* Quick takeaway banner below the full message */}
            <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 10, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ fontSize: '0.68rem', color: '#a5b4fc', textTransform: 'uppercase', fontWeight: 700, display: 'block' }}>One-Line Takeaway</span>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 600 }}>&ldquo;{email.oneLineSummary}&rdquo;</span>
              </div>
              <a href={gmailUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '5px 10px', fontSize: '0.74rem', textDecoration: 'none' }}>
                Reply in Gmail ↗
              </a>
            </div>

            {/* Recommended Smart Replies */}
            {email.smartReplies && email.smartReplies.length > 0 && (
              <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <span style={{ fontSize: '0.72rem', color: '#a5b4fc', textTransform: 'uppercase', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <i className="fa-solid fa-reply" style={{ color: '#818cf8' }}></i> Recommended Quick Replies
                </span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {email.smartReplies.map((reply, idx) => (
                    <button
                      key={idx}
                      className="smart-reply-chip"
                      onClick={() => onSmartReply && onSmartReply(email, reply)}
                      title="Click to copy & open Gmail compose"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab: AI Summary & Insights */}
        {tab === "ai" && (
          <div>
            <div className="summary-box" style={{ marginBottom: 16 }}>
              <span style={{ fontSize: '0.7rem', color: '#a5b4fc', textTransform: 'uppercase', fontWeight: 700 }}>AI One-Line Digest (≤ 20 words)</span>
              <p style={{ fontSize: '1.05rem', color: 'var(--text-primary)', margin: '6px 0 0', fontWeight: 600, lineHeight: 1.45 }}>&ldquo;{email.oneLineSummary}&rdquo;</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 4, background: 'rgba(16,185,129,0.12)', color: '#6ee7b7' }}>
                  {email.wordCount || email.oneLineSummary.split(/\s+/).length} words
                </span>
                <span style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 4, background: 'rgba(99,102,241,0.12)', color: '#a5b4fc' }}>
                  DistilBART-CNN-12-6 Engine
                </span>
              </div>
            </div>

            {/* Smart Reply Recommendations in AI Insights */}
            {email.smartReplies && email.smartReplies.length > 0 && (
              <div style={{ marginBottom: 16, padding: '12px 16px', borderRadius: 10, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <span style={{ fontSize: '0.72rem', color: '#a5b4fc', textTransform: 'uppercase', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <i className="fa-solid fa-reply" style={{ color: '#818cf8' }}></i> Recommended Quick Replies
                </span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {email.smartReplies.map((reply, idx) => (
                    <button
                      key={idx}
                      className="smart-reply-chip"
                      onClick={() => onSmartReply && onSmartReply(email, reply)}
                      title="Click to copy & open Gmail compose"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, fontSize: '0.76rem', marginBottom: 16 }}>
              <div className="glass-card" style={{ padding: 10 }}><span style={{ color: 'var(--text-dim)', display: 'block' }}>Category</span><strong>{email.category}</strong></div>
              <div className="glass-card" style={{ padding: 10 }}><span style={{ color: 'var(--text-dim)', display: 'block' }}>Priority</span><strong style={{ color: '#f59e0b' }}>{email.priorityScore}/100</strong></div>
              <div className="glass-card" style={{ padding: 10 }}><span style={{ color: 'var(--text-dim)', display: 'block' }}>Confidence</span><strong style={{ color: '#10b981' }}>{(email.confidenceScore * 100).toFixed(0)}%</strong></div>
              <div className="glass-card" style={{ padding: 10 }}><span style={{ color: 'var(--text-dim)', display: 'block' }}>Sentiment</span><strong>{email.sentiment}</strong></div>
            </div>

            {email.actionItems?.length > 0 && (
              <div style={{ marginBottom: 16, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: '12px 16px' }}>
                <h4 style={{ fontSize: '0.84rem', color: '#6ee7b7', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <i className="fa-solid fa-list-check"></i>Action Items Detected
                </h4>
                <ul style={{ paddingLeft: 20, margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {email.actionItems.map((item, i) => <li key={i} style={{ marginBottom: 4 }}>{item}</li>)}
                </ul>
              </div>
            )}

            {email.deadlineText && (
              <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', fontSize: '0.84rem', color: '#fcd34d', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <i className="fa-regular fa-clock" style={{ fontSize: '1rem' }}></i>
                  <div>
                    <strong>Deadline Flagged:</strong> {email.deadlineText}
                    {email.deadlineDue && <span style={{ opacity: 0.8, marginLeft: 8 }}>({email.deadlineDue})</span>}
                  </div>
                </div>
                <button
                  onClick={() => openGoogleCalendar(email)}
                  className="btn-secondary"
                  style={{ padding: '5px 12px', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: 5, color: '#fcd34d', borderColor: 'rgba(245,158,11,0.4)', background: 'rgba(245,158,11,0.15)' }}
                >
                  <i className="fa-regular fa-calendar-plus"></i> Schedule on Google Calendar
                </button>
              </div>
            )}

            {email.keywords?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)', display: 'block', marginBottom: 6 }}>EXTRACTED KEYWORDS</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {email.keywords.map((kw, i) => <span key={i} className="keyword-chip">#{kw}</span>)}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════════
   ROOT — Auth Gating
   ═══════════════════════════════════════════════════════════════ */

function AppRoot() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("oles_theme") || "dark";
    } catch {
      return "dark";
    }
  });

  const toggleTheme = useCallback((requested) => {
    setTheme(prev => {
      const next = (requested === "light" || requested === "dark") ? requested : (prev === "light" ? "dark" : "light");
      try {
        localStorage.setItem("oles_theme", next);
      } catch {}
      document.documentElement.setAttribute("data-theme", next);
      document.body.setAttribute("data-theme", next);
      if (next === "light") {
        document.documentElement.classList.add("light-theme");
        document.body.classList.add("light-theme");
        document.body.classList.remove("dark-theme");
      } else {
        document.documentElement.classList.remove("light-theme");
        document.body.classList.add("dark-theme");
        document.body.classList.remove("light-theme");
      }
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);
    if (theme === "light") {
      document.documentElement.classList.add("light-theme");
      document.body.classList.add("light-theme");
      document.body.classList.remove("dark-theme");
    } else {
      document.documentElement.classList.remove("light-theme");
      document.body.classList.add("dark-theme");
      document.body.classList.remove("light-theme");
    }
    try {
      localStorage.setItem("oles_theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    // 1. Check if returning from Google OAuth or external redirect
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const urlError = params.get("auth_error");

    if (urlError) {
      const prettyError = urlError === "access_denied" ? "Google sign-in was cancelled or access denied." :
                          urlError === "redirect_uri_mismatch" ? "Google OAuth redirect URI mismatch in Google Cloud Console. Please use your email/password or App Password." :
                          urlError === "token_exchange_failed" ? "Google token exchange failed. Check if app is in Testing mode in Google Cloud Console." :
                          `Google authentication notice: ${urlError}`;
      setAuthError(prettyError);
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    if (urlToken) {
      sessionStorage.setItem("oles_token", urlToken);
      fetch(`${API}/api/auth/me`, { headers: { "Authorization": `Bearer ${urlToken}` } })
        .then(r => r.json())
        .then(u => {
          if (u && u.email) {
            sessionStorage.setItem("oles_user", JSON.stringify(u));
            setUser(u);
            setToken(urlToken);
          } else {
            setAuthError("Failed to fetch user profile after Google sign-in.");
          }
        })
        .catch(() => {
          setAuthError("Network error while completing Google sign-in.");
        })
        .finally(() => {
          window.history.replaceState({}, document.title, window.location.pathname);
          setChecking(false);
        });
      return;
    }

    // 2. Restore session from sessionStorage or localStorage
    const t = sessionStorage.getItem("oles_token") || localStorage.getItem("oles_token");
    const u = sessionStorage.getItem("oles_user") || localStorage.getItem("oles_user");
    if (t && u) {
      try {
        const parsed = JSON.parse(u);
        fetch(`${API}/api/auth/verify`, { headers: { "Authorization": `Bearer ${t}` } })
          .then(r => {
            if (r.ok) {
              sessionStorage.setItem("oles_token", t);
              sessionStorage.setItem("oles_user", u);
              setUser(parsed);
              setToken(t);
            } else {
              sessionStorage.clear();
              localStorage.clear();
            }
          })
          .catch(() => {
            // Keep local session active
            setUser(parsed);
            setToken(t);
          })
          .finally(() => setChecking(false));
      } catch {
        sessionStorage.clear();
        localStorage.clear();
        setChecking(false);
      }
    } else {
      setChecking(false);
    }
  }, []);

  const onAuth = (u, t) => {
    sessionStorage.setItem("oles_token", t);
    sessionStorage.setItem("oles_user", JSON.stringify(u));
    localStorage.setItem("oles_token", t);
    localStorage.setItem("oles_user", JSON.stringify(u));
    setUser(u);
    setToken(t);
  };

  const onLogout = () => {
    sessionStorage.clear();
    localStorage.clear();
    setUser(null);
    setToken(null);
  };

  if (checking) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
      <i className="fa-solid fa-circle-notch fa-spin fa-2x" style={{ color: '#6366f1' }}></i>
      <p style={{ color: 'var(--text-secondary)', fontFamily: "'Inter', sans-serif" }}>Loading One-Line Email Summarizer...</p>
    </div>
  );

  if (!user) return <AuthPage onAuth={onAuth} initialError={authError} theme={theme} onToggleTheme={toggleTheme} />;
  return <Dashboard user={user} token={token} onLogout={onLogout} theme={theme} onToggleTheme={toggleTheme} />;
}

// Mount
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<AppRoot />);
