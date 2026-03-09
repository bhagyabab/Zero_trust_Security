import { useState } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import axios from "axios";

const Signup = () => {
  const navigate = useNavigate();
  const { role: routeRole } = useParams(); // "faculty" or "student" from /register/faculty or /register/student
  const [role, setRole] = useState(routeRole?.toUpperCase() === "FACULTY" ? "FACULTY" : "STUDENT");

  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "", department: "", bio: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const roles = [
    {
      key: "FACULTY",
      label: "Faculty",
      icon: "🎓",
      color: "#047857",
      colorLight: "#34d399",
      bg: "#ecfdf5",
      bgDark: "#d1fae5",
      border: "#6ee7b7",
      gradient: "linear-gradient(135deg, #059669, #047857)",
      shadow: "rgba(4,120,87,0.35)",
      desc: "Data provider & senior node",
      endpoint: "http://localhost:8080/api/faculty/register",
    },
    {
      key: "STUDENT",
      label: "Student",
      icon: "📚",
      color: "#0369a1",
      colorLight: "#38bdf8",
      bg: "#f0f9ff",
      bgDark: "#e0f2fe",
      border: "#7dd3fc",
      gradient: "linear-gradient(135deg, #0ea5e9, #0369a1)",
      shadow: "rgba(3,105,161,0.35)",
      desc: "Data consumer & junior node",
      endpoint: "http://localhost:8080/api/student/register",
    },
  ];

  const active = roles.find((r) => r.key === role);

  const departments = [
    "Computer Science", "Information Technology", "Electronics & Communication",
    "Electrical Engineering", "Mechanical Engineering", "Civil Engineering",
    "Data Science", "Artificial Intelligence", "Cybersecurity", "Other",
  ];

  const handleChange = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (error) setError("");
  };

  const validate = () => {
    if (!form.username.trim()) return "Username is required.";
    if (form.username.trim().length < 3) return "Username must be at least 3 characters.";
    if (!form.email.trim()) return "Email address is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return "Please enter a valid email address.";
    if (!form.password) return "Password is required.";
    if (form.password.length < 6) return "Password must be at least 6 characters.";
    if (form.password !== form.confirmPassword) return "Passwords do not match.";
    if (!form.department) return "Please select your department.";
    return null;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    setError("");

    try {
      await axios.post(active.endpoint, {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        department: form.department,
        bio: form.bio.trim(),
      });
      setSuccess(true);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;
      if (status === 400) setError(msg || "Username or email already registered.");
      else if (!err.response) setError("Cannot connect to server. Ensure backend is running on port 8080.");
      else setError(msg || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (focused) => ({
    width: "100%", padding: "11px 16px", borderRadius: 11,
    border: `1.5px solid ${active.border}`,
    background: active.bg,
    fontSize: 14, fontWeight: 500, color: "#1e293b",
    outline: "none", transition: "all 0.2s",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  });

  const labelStyle = {
    fontSize: 11, fontWeight: 700, color: active.color,
    letterSpacing: 1.2, fontFamily: "'JetBrains Mono', monospace",
    display: "block", marginBottom: 7, transition: "color 0.3s",
  };

  const focusInput = (e) => {
    e.target.style.borderColor = active.color;
    e.target.style.boxShadow = `0 0 0 3px ${active.border}66`;
  };
  const blurInput = (e) => {
    e.target.style.borderColor = active.border;
    e.target.style.boxShadow = "none";
  };

  // ── SUCCESS SCREEN ──
  if (success) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          @keyframes popIn { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
          @keyframes fadeUp { from { transform: translateY(18px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        `}</style>
        <div style={{ minHeight: "100vh", background: `linear-gradient(140deg, ${active.bg}, #fff, ${active.bg})`, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          <div style={{ width: "100%", maxWidth: 420, background: "#fff", borderRadius: 24, padding: "48px 40px", boxShadow: `0 24px 64px rgba(0,0,0,0.09), 0 0 0 1px ${active.border}`, textAlign: "center" }}>
            <div style={{ fontSize: 64, animation: "popIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both", marginBottom: 20 }}>🎉</div>
            <div style={{ animation: "fadeUp 0.5s 0.2s both" }}>
              <h2 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 10, letterSpacing: -0.5 }}>
                Registration Successful!
              </h2>
              <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.7, marginBottom: 8 }}>
                Your <span style={{ color: active.color, fontWeight: 700 }}>{active.label}</span> account has been created.
              </p>
              <div style={{ padding: "12px 16px", borderRadius: 12, background: active.bgDark, border: `1.5px solid ${active.border}`, marginBottom: 28 }}>
                <p style={{ fontSize: 12.5, color: active.color, fontWeight: 600, lineHeight: 1.6 }}>
                  ⏳ Your account is <strong>pending admin approval.</strong><br />
                  You'll be able to log in once the admin activates your account.
                </p>
              </div>
              <button
                onClick={() => navigate("/login")}
                style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: active.gradient, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", boxShadow: `0 5px 18px ${active.shadow}` }}
              >
                Go to Login →
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── MAIN FORM ──
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; }
        input, select, textarea { font-family: 'Plus Jakarta Sans', sans-serif; }
        input::placeholder, textarea::placeholder { color: #94a3b8; }
        select option { color: #1e293b; background: #fff; }
        .role-btn:hover { transform: translateY(-2px); }
        .submit-btn:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.08); }
        .back-link:hover { color: #475569 !important; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { transform: translateY(14px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .form-card { animation: fadeUp 0.4s ease both; }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: `linear-gradient(140deg, ${active.bg} 0%, #fff 45%, ${active.bg} 100%)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "32px 24px",
        transition: "background 0.4s ease",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>

        {/* Decorative blobs */}
        <div style={{ position: "fixed", top: "6%", left: "3%", width: 280, height: 280, borderRadius: "50%", background: `radial-gradient(circle, ${active.border}44, transparent 70%)`, pointerEvents: "none", zIndex: 0, transition: "background 0.4s" }} />
        <div style={{ position: "fixed", bottom: "6%", right: "3%", width: 220, height: 220, borderRadius: "50%", background: `radial-gradient(circle, ${active.border}33, transparent 70%)`, pointerEvents: "none", zIndex: 0, transition: "background 0.4s" }} />

        <div className="form-card" style={{
          position: "relative", zIndex: 1,
          width: "100%", maxWidth: 500,
          background: "#ffffff",
          borderRadius: 24,
          padding: "40px 40px 36px",
          boxShadow: `0 24px 64px rgba(0,0,0,0.09), 0 0 0 1px ${active.border}`,
          transition: "box-shadow 0.4s ease",
        }}>

          {/* Top accent line */}
          <div style={{ position: "absolute", top: 0, left: "8%", right: "8%", height: 4, background: active.gradient, borderRadius: "0 0 6px 6px", transition: "background 0.4s" }} />

          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: active.gradient, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "#fff", boxShadow: `0 4px 14px ${active.shadow}`, transition: "all 0.4s" }}>Z</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1, letterSpacing: -0.3 }}>
                <span style={{ color: active.color, transition: "color 0.4s" }}>ZERO</span>
                <span style={{ color: "#1e293b" }}>TRUST</span>
              </div>
              <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1.5, marginTop: 2 }}>SECURE DATA FRAMEWORK</div>
            </div>
          </div>

          {/* Heading */}
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", letterSpacing: -0.5, marginBottom: 4 }}>Create Account</h1>
          <p style={{ fontSize: 13.5, color: "#64748b", fontWeight: 500, marginBottom: 24, lineHeight: 1.5 }}>
            Register as{" "}
            <span style={{ color: active.color, fontWeight: 700, transition: "color 0.3s" }}>{active.label}</span>
            {" "}— pending admin approval after signup
          </p>

          {/* Role Tabs */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 5, borderRadius: 14, background: "#f1f5f9" }}>
            {roles.map((r) => {
              const isActive = role === r.key;
              return (
                <button
                  key={r.key}
                  className="role-btn"
                  onClick={() => { setRole(r.key); setError(""); setForm({ username: "", email: "", password: "", confirmPassword: "", department: "", bio: "" }); setShowPass(false); setShowConfirm(false); navigate(`/register/${r.key.toLowerCase()}`); }}
                  style={{
                    flex: 1, padding: "9px 4px", borderRadius: 10,
                    border: isActive ? `1.5px solid ${r.border}` : "1.5px solid transparent",
                    background: isActive ? "#fff" : "transparent",
                    color: isActive ? r.color : "#94a3b8",
                    fontSize: 10.5, fontWeight: 700, cursor: "pointer",
                    fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.8,
                    transition: "all 0.22s",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
                    boxShadow: isActive ? `0 2px 10px ${r.shadow}` : "none",
                  }}
                >
                  <span style={{ fontSize: 19 }}>{r.icon}</span>
                  {r.label.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Role badge */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 10, background: active.bgDark, border: `1px solid ${active.border}`, marginBottom: 22, transition: "all 0.3s" }}>
            <span style={{ fontSize: 15 }}>{active.icon}</span>
            <span style={{ fontSize: 12, color: active.color, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>{active.desc}</span>
          </div>

          {/* Form */}
          <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Row 1: Username + Email */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={labelStyle}>USERNAME</label>
                <input
                  type="text" placeholder="e.g. john_doe" value={form.username}
                  onChange={(e) => handleChange("username", e.target.value)}
                  required style={inputStyle()}
                  onFocus={focusInput} onBlur={blurInput}
                />
              </div>
              <div>
                <label style={labelStyle}>EMAIL ADDRESS</label>
                <input
                  type="email" placeholder="your@email.com" value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  required style={inputStyle()}
                  onFocus={focusInput} onBlur={blurInput}
                />
              </div>
            </div>

            {/* Row 2: Password + Confirm */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <div>
                <label style={labelStyle}>PASSWORD</label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showPass ? "text" : "password"} placeholder="Min. 6 characters" value={form.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    required style={{ ...inputStyle(), paddingRight: 40 }}
                    onFocus={focusInput} onBlur={blurInput}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "#94a3b8", padding: 2 }}>
                    {showPass ? "🙈" : "👁"}
                  </button>
                </div>
              </div>
              <div>
                <label style={labelStyle}>CONFIRM PASSWORD</label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showConfirm ? "text" : "password"} placeholder="Re-enter password" value={form.confirmPassword}
                    onChange={(e) => handleChange("confirmPassword", e.target.value)}
                    required style={{
                      ...inputStyle(),
                      paddingRight: 40,
                      borderColor: form.confirmPassword && form.confirmPassword !== form.password ? "#fca5a5" : active.border,
                      background: form.confirmPassword && form.confirmPassword !== form.password ? "#fef2f2" : active.bg,
                    }}
                    onFocus={focusInput} onBlur={blurInput}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "#94a3b8", padding: 2 }}>
                    {showConfirm ? "🙈" : "👁"}
                  </button>
                </div>
                {form.confirmPassword && form.confirmPassword !== form.password && (
                  <p style={{ fontSize: 11, color: "#ef4444", marginTop: 5, fontWeight: 600 }}>Passwords don't match</p>
                )}
              </div>
            </div>

            {/* Department */}
            <div>
              <label style={labelStyle}>DEPARTMENT</label>
              <select
                value={form.department}
                onChange={(e) => handleChange("department", e.target.value)}
                required
                style={{
                  ...inputStyle(), appearance: "none",
                  cursor: "pointer",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2394a3b8' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center",
                  paddingRight: 40,
                  color: form.department ? "#1e293b" : "#94a3b8",
                }}
                onFocus={focusInput} onBlur={blurInput}
              >
                <option value="" disabled>Select your department</option>
                {departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Bio */}
            <div>
              <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                <span>BIO</span>
                <span style={{ color: "#94a3b8", fontWeight: 500, fontSize: 10 }}>OPTIONAL · {form.bio.length}/200</span>
              </label>
              <textarea
                placeholder={role === "FACULTY" ? "Briefly describe your research interests or expertise..." : "Briefly describe your academic background or interests..."}
                value={form.bio}
                onChange={(e) => { if (e.target.value.length <= 200) handleChange("bio", e.target.value); }}
                rows={3}
                style={{
                  ...inputStyle(), resize: "vertical", minHeight: 80,
                  lineHeight: 1.6, padding: "11px 16px",
                }}
                onFocus={focusInput} onBlur={blurInput}
              />
            </div>

            {/* Error */}
            {error && (
              <div style={{ padding: "11px 14px", borderRadius: 10, background: "#fef2f2", border: "1.5px solid #fecaca", display: "flex", alignItems: "flex-start", gap: 8 }}>
                <span style={{ fontSize: 14, marginTop: 1 }}>⚠️</span>
                <span style={{ fontSize: 12.5, color: "#dc2626", fontWeight: 600, lineHeight: 1.5 }}>{error}</span>
              </div>
            )}

            {/* Info note */}
            <div style={{ padding: "10px 14px", borderRadius: 10, background: active.bgDark, border: `1px solid ${active.border}`, display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ fontSize: 14, marginTop: 1 }}>ℹ️</span>
              <span style={{ fontSize: 12, color: active.color, fontWeight: 600, lineHeight: 1.6 }}>
                After registration, your account requires <strong>admin approval</strong> before you can log in.
              </span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="submit-btn"
              style={{
                padding: "13px 20px", borderRadius: 12, border: "none",
                background: loading ? "#cbd5e1" : active.gradient,
                color: "#fff", fontSize: 13.5, fontWeight: 700,
                letterSpacing: 0.5, cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : `0 5px 18px ${active.shadow}`,
                transition: "all 0.25s", marginTop: 2,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}
            >
              {loading ? (
                <>
                  <span style={{ width: 15, height: 15, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.7s linear infinite" }} />
                  Creating account...
                </>
              ) : (
                <>Create {active.label} Account →</>
              )}
            </button>
          </form>

          {/* Login link */}
          <div style={{ marginTop: 20, textAlign: "center" }}>
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>Already have an account? </span>
            <Link to="/login" style={{ color: active.color, textDecoration: "none", fontWeight: 700, fontSize: 13 }}
              onMouseEnter={e => e.target.style.opacity = "0.75"}
              onMouseLeave={e => e.target.style.opacity = "1"}
            >
              Sign in here
            </Link>
          </div>

          <div style={{ marginTop: 10, textAlign: "center" }}>
            <Link to="/" className="back-link" style={{ fontSize: 12, color: "#94a3b8", textDecoration: "none", fontWeight: 500, fontFamily: "'JetBrains Mono', monospace" }}>
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Signup;