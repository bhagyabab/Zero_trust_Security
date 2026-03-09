import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("FACULTY");
  const [form, setForm] = useState({ email: "", password: "", username: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);

  const roles = [
    {
      key: "ADMIN",
      label: "Admin",
      icon: "👑",
      color: "#b45309",
      colorLight: "#fbbf24",
      bg: "#fffbeb",
      bgDark: "#fef3c7",
      border: "#fcd34d",
      gradient: "linear-gradient(135deg, #d97706, #b45309)",
      shadow: "rgba(180,83,9,0.35)",
      desc: "System administrator",
    },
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
    },
  ];

  const active = roles.find((r) => r.key === role);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      let res;
      if (role === "ADMIN") {
        res = await axios.post("http://localhost:8080/api/auth/admin-login", {
          username: form.username,
          password: form.password,
        });
        sessionStorage.setItem("role", "ADMIN");
        sessionStorage.setItem("user", JSON.stringify(res.data));
        navigate("/admin/dashboard");
      } else if (role === "FACULTY") {
        res = await axios.post("http://localhost:8080/api/auth/faculty-login", {
          email: form.email,
          password: form.password,
        });
        sessionStorage.setItem("role", "FACULTY");
        sessionStorage.setItem("user", JSON.stringify(res.data));
        navigate("/faculty/dashboard");
      } else {
        res = await axios.post("http://localhost:8080/api/auth/student-login", {
          email: form.email,
          password: form.password,
        });
        sessionStorage.setItem("role", "STUDENT");
        sessionStorage.setItem("user", JSON.stringify(res.data));
        navigate("/student/dashboard");
      }
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;
      if (status === 401) setError("Invalid credentials. Please check your password.");
      else if (status === 403) setError("Account pending admin approval. Please wait.");
      else if (status === 404) setError("Account not found. Please register first.");
      else if (!err.response) setError("Cannot connect to server. Ensure backend is running on port 8080.");
      else setError(msg || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; }
        input { font-family: 'Plus Jakarta Sans', sans-serif; }
        input::placeholder { color: #94a3b8; }
        .role-btn:hover { transform: translateY(-2px); }
        .back-link:hover { color: #475569 !important; }
        .submit-btn:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.08); }
      `}</style>

      <div style={{
        minHeight: "100vh",
        background: `linear-gradient(140deg, ${active.bg} 0%, #fff 45%, ${active.bg} 100%)`,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24,
        transition: "background 0.4s ease",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>

        {/* Decorative blobs */}
        <div style={{ position: "fixed", top: "8%", left: "4%", width: 260, height: 260, borderRadius: "50%", background: `radial-gradient(circle, ${active.border}55, transparent 70%)`, pointerEvents: "none", transition: "background 0.4s", zIndex: 0 }} />
        <div style={{ position: "fixed", bottom: "8%", right: "4%", width: 200, height: 200, borderRadius: "50%", background: `radial-gradient(circle, ${active.border}44, transparent 70%)`, pointerEvents: "none", transition: "background 0.4s", zIndex: 0 }} />

        <div style={{
          position: "relative", zIndex: 1,
          width: "100%", maxWidth: 460,
          background: "#ffffff",
          borderRadius: 24,
          padding: "44px 40px 36px",
          boxShadow: `0 24px 64px rgba(0,0,0,0.09), 0 0 0 1px ${active.border}`,
          transition: "box-shadow 0.4s ease",
        }}>

          {/* Top accent line */}
          <div style={{
            position: "absolute", top: 0, left: "8%", right: "8%", height: 4,
            background: active.gradient,
            borderRadius: "0 0 6px 6px",
            transition: "background 0.4s",
          }} />

          {/* Logo + Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: active.gradient,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 800, color: "#fff",
              boxShadow: `0 4px 14px ${active.shadow}`,
              transition: "all 0.4s",
            }}>Z</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1, letterSpacing: -0.3 }}>
                <span style={{ color: active.color, transition: "color 0.4s" }}>ZERO</span>
                <span style={{ color: "#1e293b" }}>TRUST</span>
              </div>
              <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1.5, marginTop: 2 }}>
                SECURE DATA FRAMEWORK
              </div>
            </div>
          </div>

          {/* Heading */}
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "#0f172a", letterSpacing: -0.6, marginBottom: 4 }}>
            Welcome back
          </h1>
          <p style={{ fontSize: 13.5, color: "#64748b", fontWeight: 500, marginBottom: 28, lineHeight: 1.5 }}>
            Sign in as{" "}
            <span style={{ color: active.color, fontWeight: 700, transition: "color 0.3s" }}>
              {active.label}
            </span>{" "}
            to access your dashboard
          </p>

          {/* Role Tabs */}
          <div style={{
            display: "flex", gap: 8, marginBottom: 28,
            padding: 5, borderRadius: 14,
            background: "#f1f5f9",
          }}>
            {roles.map((r) => {
              const isActive = role === r.key;
              return (
                <button
                  key={r.key}
                  className="role-btn"
                  onClick={() => { setRole(r.key); setError(""); setForm({ email: "", password: "", username: "" }); setShowPass(false); }}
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

          {/* Role description badge */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "8px 14px", borderRadius: 10,
            background: active.bgDark,
            border: `1px solid ${active.border}`,
            marginBottom: 22,
            transition: "all 0.3s",
          }}>
            <span style={{ fontSize: 15 }}>{active.icon}</span>
            <span style={{ fontSize: 12, color: active.color, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>
              {active.desc}
            </span>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            {/* Username / Email */}
            {role === "ADMIN" ? (
              <div>
                <label style={{
                  fontSize: 11, fontWeight: 700, color: active.color,
                  letterSpacing: 1.2, fontFamily: "'JetBrains Mono', monospace",
                  display: "block", marginBottom: 7, transition: "color 0.3s",
                }}>USERNAME</label>
                <input
                  type="text"
                  placeholder="Enter admin username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: 11,
                    border: `1.5px solid ${active.border}`,
                    background: active.bg,
                    fontSize: 14, fontWeight: 500, color: "#1e293b",
                    outline: "none", transition: "all 0.2s",
                  }}
                  onFocus={e => { e.target.style.borderColor = active.color; e.target.style.boxShadow = `0 0 0 3px ${active.border}66`; }}
                  onBlur={e => { e.target.style.borderColor = active.border; e.target.style.boxShadow = "none"; }}
                />
              </div>
            ) : (
              <div>
                <label style={{
                  fontSize: 11, fontWeight: 700, color: active.color,
                  letterSpacing: 1.2, fontFamily: "'JetBrains Mono', monospace",
                  display: "block", marginBottom: 7, transition: "color 0.3s",
                }}>EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  style={{
                    width: "100%", padding: "12px 16px", borderRadius: 11,
                    border: `1.5px solid ${active.border}`,
                    background: active.bg,
                    fontSize: 14, fontWeight: 500, color: "#1e293b",
                    outline: "none", transition: "all 0.2s",
                  }}
                  onFocus={e => { e.target.style.borderColor = active.color; e.target.style.boxShadow = `0 0 0 3px ${active.border}66`; }}
                  onBlur={e => { e.target.style.borderColor = active.border; e.target.style.boxShadow = "none"; }}
                />
              </div>
            )}

            {/* Password */}
            <div>
              <label style={{
                fontSize: 11, fontWeight: 700, color: active.color,
                letterSpacing: 1.2, fontFamily: "'JetBrains Mono', monospace",
                display: "block", marginBottom: 7, transition: "color 0.3s",
              }}>PASSWORD</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  style={{
                    width: "100%", padding: "12px 44px 12px 16px", borderRadius: 11,
                    border: `1.5px solid ${active.border}`,
                    background: active.bg,
                    fontSize: 14, fontWeight: 500, color: "#1e293b",
                    outline: "none", transition: "all 0.2s",
                  }}
                  onFocus={e => { e.target.style.borderColor = active.color; e.target.style.boxShadow = `0 0 0 3px ${active.border}66`; }}
                  onBlur={e => { e.target.style.borderColor = active.border; e.target.style.boxShadow = "none"; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: 15, color: "#94a3b8", padding: 2, lineHeight: 1,
                  }}
                >
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Admin hint */}
            {role === "ADMIN" && (
              <div style={{
                padding: "10px 14px", borderRadius: 10,
                background: "#fffbeb", border: "1.5px solid #fcd34d",
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <span style={{ fontSize: 14 }}>💡</span>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#92400e", fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.5 }}>DEFAULT CREDENTIALS</div>
                  <div style={{ fontSize: 12, color: "#78350f", marginTop: 2, fontWeight: 600 }}>
                    username &nbsp;/&nbsp; password
                  </div>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{
                padding: "11px 14px", borderRadius: 10,
                background: "#fef2f2", border: "1.5px solid #fecaca",
                display: "flex", alignItems: "flex-start", gap: 8,
              }}>
                <span style={{ fontSize: 14, marginTop: 1 }}>⚠️</span>
                <span style={{ fontSize: 12.5, color: "#dc2626", fontWeight: 600, lineHeight: 1.5 }}>{error}</span>
              </div>
            )}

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
                  Signing in...
                </>
              ) : (
                <>Sign in as {active.label} →</>
              )}
            </button>
          </form>

          {/* Register link */}
          {role !== "ADMIN" && (
            <div style={{ marginTop: 22, textAlign: "center" }}>
              <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>Don't have an account? </span>
              <Link
                to={role === "FACULTY" ? "/register/faculty" : "/register/student"}
                style={{ color: active.color, textDecoration: "none", fontWeight: 700, fontSize: 13, transition: "opacity 0.2s" }}
                onMouseEnter={e => e.target.style.opacity = "0.75"}
                onMouseLeave={e => e.target.style.opacity = "1"}
              >
                Register here
              </Link>
            </div>
          )}

          {/* Back to home */}
          <div style={{ marginTop: 12, textAlign: "center" }}>
            <Link
              to="/"
              className="back-link"
              style={{ fontSize: 12, color: "#94a3b8", textDecoration: "none", fontWeight: 500, fontFamily: "'JetBrains Mono', monospace" }}
            >
              ← Back to Home
            </Link>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
};

export default Login;