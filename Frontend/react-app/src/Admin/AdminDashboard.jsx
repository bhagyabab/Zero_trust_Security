import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [pendingUsers, setPendingUsers] = useState({ faculties: [], students: [] });
  const [pendingFiles, setPendingFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("role") !== "ADMIN") { navigate("/login"); return; }
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [a, p, f] = await Promise.all([
        axios.get(BASE + "/api/admin/analytics"),
        axios.get(BASE + "/api/admin/pending-users"),
        axios.get(BASE + "/api/admin/pending-files"),
      ]);
      setAnalytics(a.data);
      setPendingUsers(p.data);
      setPendingFiles(f.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", gap: 20 }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#0e7490", animation: "spin 0.75s linear infinite" }} />
      <span style={{ fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 2 }}>LOADING DASHBOARD...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const statCards = [
    { label: "Total Faculty",          value: analytics?.totalFaculty,                     icon: "🎓", grad: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#0e7490 100%)", glow: "rgba(14,116,144,0.4)",  sub: "Registered educators" },
    { label: "Total Students",         value: analytics?.totalStudents,                     icon: "📚", grad: "linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 50%,#0e7490 100%)", glow: "rgba(29,78,216,0.4)",   sub: "Enrolled learners" },
    { label: "Total Files",            value: analytics?.totalFiles,                        icon: "🗂",  grad: "linear-gradient(135deg,#4c1d95 0%,#6d28d9 50%,#7c3aed 100%)", glow: "rgba(109,40,217,0.4)", sub: "Uploaded & encrypted" },
    { label: "Pending Files",          value: analytics?.pendingFiles,                      icon: "⏳", grad: "linear-gradient(135deg,#92400e 0%,#b45309 50%,#d97706 100%)", glow: "rgba(180,83,9,0.4)",   sub: "Awaiting approval" },
    { label: "Avg Faculty Reputation", value: analytics?.avgFacultyReputation?.toFixed(2),  icon: "⭐", grad: "linear-gradient(135deg,#14532d 0%,#15803d 50%,#16a34a 100%)", glow: "rgba(21,128,61,0.4)",  sub: "Behavioral score" },
    { label: "Avg Student Reputation", value: analytics?.avgStudentReputation?.toFixed(2),  icon: "⭐", grad: "linear-gradient(135deg,#0c4a6e 0%,#0369a1 50%,#0284c7 100%)", glow: "rgba(3,105,161,0.4)",  sub: "Behavioral score" },
  ];

  const pendingCount = (pendingUsers.faculties?.length || 0) + (pendingUsers.students?.length || 0);

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1300, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: 36, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#00d4ff,#00ffb4)", borderRadius: 4 }} />
            <span style={{ fontSize: 11, letterSpacing: 3, color: "#0e7490", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>SYSTEM OVERVIEW</span>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Admin Dashboard</h1>
          <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
            👑 Welcome back, Admin —{" "}
            <span style={{ color: pendingCount > 0 ? "#d97706" : "#16a34a", fontWeight: 700 }}>
              {pendingCount > 0 ? `${pendingCount} pending approval(s)` : "All caught up!"}
            </span>
          </p>
        </div>
        <button onClick={loadAll}
          style={{ padding: "11px 24px", borderRadius: 12, border: "1.5px solid #bae6fd", background: "linear-gradient(135deg,#ecfeff,#e0f2fe)", color: "#0e7490", fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: 0.5, boxShadow: "0 2px 8px rgba(14,116,144,0.15)", transition: "all 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(14,116,144,0.25)"}
          onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(14,116,144,0.15)"}
        >↻ Refresh</button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 22, marginBottom: 32 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{
            background: s.grad, borderRadius: 22, padding: "28px 30px",
            boxShadow: `0 10px 40px ${s.glow}, 0 2px 8px rgba(0,0,0,0.1)`,
            color: "#fff", position: "relative", overflow: "hidden",
            transition: "transform 0.25s, box-shadow 0.25s",
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-5px)"; e.currentTarget.style.boxShadow = `0 20px 56px ${s.glow}, 0 4px 16px rgba(0,0,0,0.15)`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = `0 10px 40px ${s.glow}, 0 2px 8px rgba(0,0,0,0.1)`; }}
          >
            <div style={{ position: "absolute", top: -16, right: -16, fontSize: 100, opacity: 0.1, pointerEvents: "none", userSelect: "none" }}>{s.icon}</div>
            <div style={{ position: "absolute", bottom: -30, left: -20, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 20 }}>{s.icon}</span>
                <span style={{ fontSize: 11, letterSpacing: 2, color: "rgba(255,255,255,0.75)", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{s.label.toUpperCase()}</span>
              </div>
              <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: -3, lineHeight: 1, marginBottom: 8 }}>{s.value ?? "—"}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: 500 }}>{s.sub}</div>
              <div style={{ marginTop: 16, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.15)" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "linear-gradient(90deg,rgba(255,255,255,0.8),rgba(255,255,255,0.4))", width: `${Math.min((parseFloat(s.value) / 50) * 100 || 35, 100)}%`, transition: "width 1s ease" }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── MIDDLE CARDS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 22, marginBottom: 32 }}>

        {/* Pending Users */}
        <div style={{ background: "#fff", borderRadius: 22, padding: "26px", border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
            <div style={{ width: 46, height: 46, borderRadius: 13, background: "linear-gradient(135deg,#fcd34d,#f59e0b)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, boxShadow: "0 4px 12px rgba(245,158,11,0.35)" }}>⏳</div>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#92400e", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>APPROVALS NEEDED</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b", marginTop: 2 }}>Pending Users</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", borderRadius: 14, border: "1px solid #bbf7d0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 22 }}>🎓</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#065f46" }}>Faculty</div>
                  <div style={{ fontSize: 11, color: "#059669", fontWeight: 500 }}>Pending approval</div>
                </div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, color: "#065f46" }}>{pendingUsers.faculties?.length || 0}</div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", background: "linear-gradient(135deg,#f0f9ff,#e0f2fe)", borderRadius: 14, border: "1px solid #bae6fd" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 22 }}>📚</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#0e7490" }}>Students</div>
                  <div style={{ fontSize: 11, color: "#0891b2", fontWeight: 500 }}>Pending approval</div>
                </div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, color: "#0e7490" }}>{pendingUsers.students?.length || 0}</div>
            </div>
          </div>

          <Link to="/admin/users" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px", borderRadius: 12, background: "linear-gradient(135deg,#0e7490,#065f46)", color: "#fff", textDecoration: "none", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, boxShadow: "0 4px 16px rgba(14,116,144,0.35)", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 8px 24px rgba(14,116,144,0.45)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(14,116,144,0.35)"}
          >
            Manage Users →
          </Link>
        </div>

        {/* Pending Files */}
        <div style={{ background: "#fff", borderRadius: 22, padding: "26px", border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
            <div style={{ width: 46, height: 46, borderRadius: 13, background: "linear-gradient(135deg,#c4b5fd,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, boxShadow: "0 4px 12px rgba(124,58,237,0.35)" }}>📋</div>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#4c1d95", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>FILE APPROVALS</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b", marginTop: 2 }}>Pending Files</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20, minHeight: 96 }}>
            {pendingFiles.length === 0 ? (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px", background: "#f8fafc", borderRadius: 12, border: "1px dashed #e2e8f0" }}>
                <span style={{ fontSize: 28, marginBottom: 6 }}>✅</span>
                <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>No pending files</span>
              </div>
            ) : pendingFiles.slice(0, 3).map((f, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", background: "#f8fafc", borderRadius: 10, border: "1px solid #f1f5f9" }}>
                <span style={{ fontSize: 13, color: "#1e293b", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 140 }}>📄 {f.fileName}</span>
                <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 20, background: f.uploaderRole === "FACULTY" ? "#ecfdf5" : "#ecfeff", color: f.uploaderRole === "FACULTY" ? "#065f46" : "#0e7490", fontWeight: 700, border: `1px solid ${f.uploaderRole === "FACULTY" ? "#6ee7b7" : "#a5f3fc"}` }}>
                  {f.uploaderRole}
                </span>
              </div>
            ))}
            {pendingFiles.length > 3 && <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600, textAlign: "center" }}>+{pendingFiles.length - 3} more files</div>}
          </div>

          <Link to="/admin/files" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "13px", borderRadius: 12, background: "linear-gradient(135deg,#4c1d95,#7c3aed)", color: "#fff", textDecoration: "none", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, boxShadow: "0 4px 16px rgba(76,29,149,0.35)", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.boxShadow = "0 8px 24px rgba(76,29,149,0.45)"}
            onMouseLeave={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(76,29,149,0.35)"}
          >
            Manage Files →
          </Link>
        </div>

        {/* Quick Actions */}
        <div style={{ background: "#fff", borderRadius: 22, padding: "26px", border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
            <div style={{ width: 46, height: 46, borderRadius: 13, background: "linear-gradient(135deg,#6ee7b7,#0e7490)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, boxShadow: "0 4px 12px rgba(14,116,144,0.3)" }}>🚀</div>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 2, color: "#0e7490", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>SHORTCUTS</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#1e293b", marginTop: 2 }}>Quick Actions</div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { to: "/admin/users",      label: "Approve Users",       icon: "👥", grad: "linear-gradient(135deg,#f0fdf4,#dcfce7)", color: "#065f46", border: "#bbf7d0" },
              { to: "/admin/files",      label: "Approve Files",       icon: "🗂",  grad: "linear-gradient(135deg,#f0f9ff,#e0f2fe)", color: "#0e7490", border: "#bae6fd" },
              { to: "/admin/reputation", label: "Update Reputation",   icon: "⭐", grad: "linear-gradient(135deg,#fffbeb,#fef3c7)", color: "#92400e", border: "#fde68a" },
              { to: "/admin/merkle",     label: "View Merkle Forest",  icon: "🌲", grad: "linear-gradient(135deg,#f5f3ff,#ede9fe)", color: "#4c1d95", border: "#ddd6fe" },
            ].map((item, i) => (
              <Link key={i} to={item.to}
                style={{ padding: "12px 16px", borderRadius: 12, background: item.grad, border: `1px solid ${item.border}`, color: item.color, textDecoration: "none", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.transform = "translateX(5px)"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{item.icon}</span>
                  {item.label}
                </span>
                <span style={{ fontSize: 16, opacity: 0.6 }}>→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── RECENT PENDING TABLE ── */}
      <div style={{ background: "#fff", borderRadius: 22, border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", overflow: "hidden" }}>

        <div style={{ padding: "22px 28px", background: "linear-gradient(135deg,#0f172a,#1a2f50)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#00d4ff", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, marginBottom: 6 }}>ZERO-TRUST VERIFICATION</div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>Recent Pending Registrations</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {pendingCount > 0 && (
              <div style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(255,217,61,0.15)", border: "1px solid rgba(255,217,61,0.4)", fontSize: 12, color: "#ffd93d", fontWeight: 700 }}>
                ⚡ {pendingCount} pending
              </div>
            )}
            <Link to="/admin/users" style={{ padding: "8px 18px", borderRadius: 10, background: "rgba(0,212,255,0.15)", border: "1px solid rgba(0,212,255,0.35)", color: "#00d4ff", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
              View All →
            </Link>
          </div>
        </div>

        {pendingCount === 0 ? (
          <div style={{ padding: "56px", textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>✅</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>All Caught Up!</div>
            <div style={{ fontSize: 15, color: "#94a3b8", fontWeight: 500 }}>No pending user registrations at the moment.</div>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "2px solid #f1f5f9" }}>
                {["", "User", "Email Address", "Role", "Department", "Joined On"].map((h) => (
                  <th key={h} style={{ padding: "13px 22px", textAlign: "left", fontSize: 11, color: "#64748b", letterSpacing: 2, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ...(pendingUsers.faculties?.slice(0, 3).map(u => ({ ...u, roleLabel: "FACULTY", roleColor: "#065f46", roleGrad: "linear-gradient(135deg,#ecfdf5,#d1fae5)", roleBorder: "#6ee7b7", avatar: "🎓" })) || []),
                ...(pendingUsers.students?.slice(0, 2).map(u => ({ ...u, roleLabel: "STUDENT", roleColor: "#0e7490", roleGrad: "linear-gradient(135deg,#ecfeff,#cffafe)", roleBorder: "#a5f3fc", avatar: "📚" })) || []),
              ].map((u, i) => (
                <tr key={i}
                  style={{ borderBottom: "1px solid #f8fafc", transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fbff"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "16px 22px" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: u.roleGrad, border: `1.5px solid ${u.roleBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{u.avatar}</div>
                  </td>
                  <td style={{ padding: "16px 22px" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{u.username}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500, marginTop: 2 }}>ID #{u.id}</div>
                  </td>
                  <td style={{ padding: "16px 22px" }}>
                    <div style={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{u.email}</div>
                  </td>
                  <td style={{ padding: "16px 22px" }}>
                    <span style={{ padding: "5px 13px", borderRadius: 20, background: u.roleGrad, color: u.roleColor, fontSize: 11, fontWeight: 800, border: `1px solid ${u.roleBorder}` }}>
                      {u.roleLabel}
                    </span>
                  </td>
                  <td style={{ padding: "16px 22px" }}>
                    <span style={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{u.department || <span style={{ color: "#cbd5e1", fontStyle: "italic" }}>Not set</span>}</span>
                  </td>
                  <td style={{ padding: "16px 22px" }}>
                    <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        button:active { transform: scale(0.97) !important; }
      `}</style>
    </div>
  );
};

export default AdminDashboard;