import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";
const FONT = "'Plus Jakarta Sans', sans-serif";
const MONO = "'JetBrains Mono', monospace";

// FIX #2 & #4 – Warning threshold matches backend Definition 1
const L_BASELINE = 0.3;

const Reputation = () => {
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState({ faculties: [], students: [] });
  const [form, setForm] = useState({ userId: "", role: "FACULTY", newReputation: "" });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [roleTab, setRoleTab] = useState("FACULTY");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (sessionStorage.getItem("role") !== "ADMIN") { navigate("/login"); return; }
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try { const res = await axios.get(BASE + "/api/admin/all-users"); setAllUsers(res.data); }
    catch (err) { console.error(err); }
  };

  const updateReputation = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(BASE + "/api/admin/update-reputation", {
        userId: parseInt(form.userId),
        role: form.role,
        newReputation: parseFloat(form.newReputation),
      });
      showToast("Reputation updated! ✓");
      setForm({ userId: "", role: "FACULTY", newReputation: "" });
      loadUsers();
    } catch (err) {
      showToast(err.response?.data?.message || "Error updating reputation", "error");
    } finally { setLoading(false); }
  };

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 11,
    border: "1.5px solid #e2e8f0", background: "#f8fafc",
    fontSize: 14, fontWeight: 500, color: "#1e293b",
    fontFamily: FONT, outline: "none", transition: "all 0.2s",
  };

  const labelStyle = { fontSize: 11, fontWeight: 700, color: "#0e7490", letterSpacing: 1.2, fontFamily: MONO, display: "block", marginBottom: 7 };

  const displayUsers = roleTab === "FACULTY"
    ? (allUsers.faculties || []).map(u => ({ ...u, roleLabel: "FACULTY", color: "#065f46", bg: "#ecfdf5", border: "#6ee7b7" }))
    : (allUsers.students  || []).map(u => ({ ...u, roleLabel: "STUDENT", color: "#0e7490", bg: "#ecfeff", border: "#a5f3fc" }));

  // FIX #4 – count warning nodes
  const warningFaculty = (allUsers.faculties || []).filter(u => u.reputationScore < L_BASELINE).length;
  const warningStudents = (allUsers.students || []).filter(u => u.reputationScore < L_BASELINE).length;
  const totalWarning = warningFaculty + warningStudents;

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1200, margin: "0 auto", fontFamily: FONT }}>
      {toast && (
        <div style={{ position: "fixed", top: 120, right: 24, zIndex: 999, padding: "14px 22px", borderRadius: 12, background: toast.type === "success" ? "#ecfdf5" : "#fef2f2", border: `1.5px solid ${toast.type === "success" ? "#6ee7b7" : "#fecaca"}`, color: toast.type === "success" ? "#065f46" : "#dc2626", fontSize: 14, fontWeight: 700, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{toast.type === "success" ? "✅" : "❌"}</span> {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, letterSpacing: 3, color: "#d97706", fontFamily: MONO, fontWeight: 700, marginBottom: 6 }}>BEHAVIORAL SCORING</div>
        <h1 style={{ fontSize: 34, fontWeight: 900, color: "#0f172a", letterSpacing: -1 }}>Reputation Management</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>Monitor behavioral scores — positive & negative action counts visible below</p>
      </div>

      {/* FIX #4 – Warning Node alert banner */}
      {totalWarning > 0 && (
        <div style={{
          marginBottom: 24, padding: "16px 22px", borderRadius: 14,
          background: "linear-gradient(135deg,#fef2f2,#fee2e2)",
          border: "1.5px solid #fca5a5",
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <span style={{ fontSize: 26 }}>⚠️</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: "#991b1b", marginBottom: 3 }}>
              Warning Nodes Detected — Zero-Trust Alert (Definition 1)
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#b91c1c" }}>
              {totalWarning} user{totalWarning > 1 ? "s" : ""} below LBaseline ({L_BASELINE}) — data sharing blocked by Smart Contract.
              {warningFaculty > 0 && ` Faculty: ${warningFaculty}.`}
              {warningStudents > 0 && ` Students: ${warningStudents}.`}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 24 }}>

        {/* Update Form */}
        <div style={{ background: "#fff", borderRadius: 20, padding: "28px", border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#d97706,#b45309)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 4px 12px rgba(217,119,6,0.35)" }}>⭐</div>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 2, color: "#92400e", fontFamily: MONO, fontWeight: 700 }}>SCORE EDITOR</div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#1e293b", marginTop: 2 }}>Update Reputation</div>
            </div>
          </div>

          <form onSubmit={updateReputation} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label style={labelStyle}>ROLE</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={{ ...inputStyle, cursor: "pointer" }}
                onFocus={e => { e.target.style.borderColor = "#0e7490"; e.target.style.background = "#f0f9ff"; }}
                onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}>
                <option value="FACULTY">Faculty</option>
                <option value="STUDENT">Student</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>USER ID</label>
              <input type="number" placeholder="Enter user ID (e.g. 3)" value={form.userId}
                onChange={(e) => setForm({ ...form, userId: e.target.value })} required style={inputStyle}
                onFocus={e => { e.target.style.borderColor = "#0e7490"; e.target.style.background = "#f0f9ff"; e.target.style.boxShadow = "0 0 0 3px #bae6fd66"; }}
                onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; e.target.style.boxShadow = "none"; }}
              />
            </div>
            <div>
              <label style={labelStyle}>NEW REPUTATION SCORE</label>
              <input type="number" step="0.1" min="0" max="5" placeholder="0.0 – 5.0 (e.g. 2.5)" value={form.newReputation}
                onChange={(e) => setForm({ ...form, newReputation: e.target.value })} required style={inputStyle}
                onFocus={e => { e.target.style.borderColor = "#0e7490"; e.target.style.background = "#f0f9ff"; e.target.style.boxShadow = "0 0 0 3px #bae6fd66"; }}
                onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; e.target.style.boxShadow = "none"; }}
              />
            </div>
            <div style={{ padding: "12px 14px", borderRadius: 10, background: "#fffbeb", border: "1.5px solid #fcd34d", display: "flex", gap: 8 }}>
              <span style={{ fontSize: 16 }}>💡</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#92400e", marginBottom: 2 }}>Default Scores</div>
                <div style={{ fontSize: 12, color: "#78350f", fontWeight: 500 }}>Faculty: <strong>1.0</strong> &nbsp;·&nbsp; Student: <strong>0.5</strong></div>
                <div style={{ fontSize: 11, color: "#b45309", fontWeight: 600, marginTop: 4 }}>Warning Threshold (LBaseline): <strong>{L_BASELINE}</strong></div>
              </div>
            </div>
            <button type="submit" disabled={loading}
              style={{ padding: "13px", borderRadius: 12, border: "none", background: loading ? "#cbd5e1" : "linear-gradient(135deg,#d97706,#b45309)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "0 5px 16px rgba(217,119,6,0.35)", transition: "all 0.25s", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              {loading ? (<><span style={{ width: 15, height: 15, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.7s linear infinite" }} />Updating...</>) : "Update Reputation →"}
            </button>
          </form>
        </div>

        {/* Users Table */}
        <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", overflow: "hidden" }}>

          <div style={{ padding: "18px 24px", background: "linear-gradient(135deg,#0f172a,#1a2f50)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 10, letterSpacing: 2.5, color: "#00d4ff", fontFamily: MONO, fontWeight: 600, marginBottom: 5 }}>BEHAVIORAL SCORES</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>User Reputation Scores</h3>
            </div>
            <div style={{ display: "flex", gap: 0, background: "rgba(255,255,255,0.08)", padding: 4, borderRadius: 10 }}>
              {[
                { key: "FACULTY", label: "Faculty", icon: "🎓", count: allUsers.faculties?.length || 0 },
                { key: "STUDENT", label: "Student", icon: "📚", count: allUsers.students?.length || 0 },
              ].map((r) => (
                <button key={r.key} onClick={() => setRoleTab(r.key)}
                  style={{ padding: "7px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, background: roleTab === r.key ? "rgba(255,255,255,0.18)" : "transparent", color: roleTab === r.key ? "#fff" : "rgba(255,255,255,0.5)", transition: "all 0.2s", display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontSize: 14 }}>{r.icon}</span>{r.label}
                  <span style={{ padding: "1px 7px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: roleTab === r.key ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)", color: "#fff" }}>{r.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "linear-gradient(135deg,#f8fafc,#f0f9ff)" }}>
                  {/* FIX #2 – Added +Actions / -Actions columns */}
                  {["ID", "Username", "Email", "Department", "Reputation Score", "+Actions", "-Actions", "Status"].map(h => (
                    <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, borderBottom: "2px solid #e2e8f0", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayUsers.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: "48px", textAlign: "center" }}>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>👤</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>No users found</div>
                    <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>No {roleTab.toLowerCase()} accounts registered yet.</div>
                  </td></tr>
                ) : displayUsers.map((u) => {
                  // FIX #4 – detect warning node
                  const isWarning = u.reputationScore < L_BASELINE;
                  return (
                    <tr key={u.id}
                      style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.15s", background: isWarning ? "#fff5f5" : "transparent" }}
                      onMouseEnter={e => e.currentTarget.style.background = isWarning ? "#fee2e2" : "#fafbff"}
                      onMouseLeave={e => e.currentTarget.style.background = isWarning ? "#fff5f5" : "transparent"}>

                      <td style={{ padding: "13px 14px" }}><span style={{ fontSize: 12, color: "#94a3b8", fontFamily: MONO, fontWeight: 600 }}>#{u.id}</span></td>

                      {/* FIX #4 – Warning node badge next to username */}
                      <td style={{ padding: "13px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{u.username}</span>
                          {isWarning && (
                            <span style={{
                              padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 800,
                              background: "#fef2f2", color: "#dc2626", border: "1px solid #fca5a5",
                              fontFamily: MONO, letterSpacing: 0.5,
                            }}>
                              ⚠ WARNING NODE
                            </span>
                          )}
                        </div>
                      </td>

                      <td style={{ padding: "13px 14px" }}><span style={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{u.email}</span></td>
                      <td style={{ padding: "13px 14px" }}>
                        {u.department
                          ? <span style={{ fontSize: 12, padding: "4px 10px", borderRadius: 20, background: "#f8fafc", border: "1px solid #e2e8f0", color: "#334155", fontWeight: 600 }}>{u.department}</span>
                          : <span style={{ fontSize: 12, color: "#cbd5e1", fontStyle: "italic" }}>Not set</span>}
                      </td>

                      {/* Reputation score + bar */}
                      <td style={{ padding: "13px 14px", minWidth: 160 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontSize: 17, fontWeight: 900, color: isWarning ? "#dc2626" : u.color, minWidth: 36 }}>{u.reputationScore}</span>
                          <div style={{ flex: 1, height: 7, background: "#f1f5f9", borderRadius: 4, maxWidth: 100 }}>
                            <div style={{ height: "100%", borderRadius: 4, background: isWarning ? "#ef4444" : u.color, width: `${Math.min((u.reputationScore / 5) * 100, 100)}%`, transition: "width 0.6s ease" }} />
                          </div>
                        </div>
                      </td>

                      {/* FIX #2 – Positive behavior count */}
                      <td style={{ padding: "13px 14px" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 20, background: "#ecfdf5", border: "1px solid #6ee7b7" }}>
                          <span style={{ fontSize: 12 }}>✅</span>
                          <span style={{ fontSize: 13, fontWeight: 800, color: "#065f46", fontFamily: MONO }}>{u.positiveActions ?? 0}</span>
                        </div>
                      </td>

                      {/* FIX #2 – Negative behavior count */}
                      <td style={{ padding: "13px 14px" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 20, background: "#fef2f2", border: "1px solid #fecaca" }}>
                          <span style={{ fontSize: 12 }}>❌</span>
                          <span style={{ fontSize: 13, fontWeight: 800, color: "#dc2626", fontFamily: MONO }}>{u.negativeActions ?? 0}</span>
                        </div>
                      </td>

                      <td style={{ padding: "13px 14px" }}>
                        <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: u.isActive ? "#ecfdf5" : "#fffbeb", color: u.isActive ? "#065f46" : "#92400e", border: `1px solid ${u.isActive ? "#6ee7b7" : "#fcd34d"}` }}>
                          {u.isActive ? "● ACTIVE" : "○ PENDING"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        select option { color: #1e293b; }
      `}</style>
    </div>
  );
};

export default Reputation;