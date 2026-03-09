import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const UserManagement = () => {
  const navigate = useNavigate();
  const [mainTab, setMainTab] = useState("pending");   // "pending" | "all"
  const [roleTab, setRoleTab] = useState("FACULTY");   // "FACULTY" | "STUDENT"
  const [pendingUsers, setPendingUsers] = useState({ faculties: [], students: [] });
  const [allUsers, setAllUsers] = useState({ faculties: [], students: [] });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (sessionStorage.getItem("role") !== "ADMIN") { navigate("/login"); return; }
    loadPending();
    loadAll();
  }, []);

  const loadPending = async () => {
    setLoading(true);
    try { const res = await axios.get(BASE + "/api/admin/pending-users"); setPendingUsers(res.data); }
    catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const loadAll = async () => {
    try { const res = await axios.get(BASE + "/api/admin/all-users"); setAllUsers(res.data); }
    catch (err) { console.error(err); }
  };

  const approveFaculty = async (id) => {
    try { await axios.post(`${BASE}/api/admin/approve-faculty/${id}`); showToast("Faculty approved! ✓"); loadPending(); loadAll(); }
    catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const approveStudent = async (id) => {
    try { await axios.post(`${BASE}/api/admin/approve-student/${id}`); showToast("Student approved! ✓"); loadPending(); loadAll(); }
    catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const rejectUser = async (role, id) => {
    try { await axios.post(`${BASE}/api/admin/reject-user/${role}/${id}`); showToast("User rejected.", "error"); loadPending(); loadAll(); }
    catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const suspendUser = async (role, id) => {
    try { await axios.post(`${BASE}/api/admin/suspend-user/${role}/${id}`); showToast("User suspended."); loadAll(); }
    catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const activateUser = async (role, id) => {
    try { await axios.post(`${BASE}/api/admin/activate-user/${role}/${id}`); showToast("User activated! ✓"); loadAll(); }
    catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const pendingCount  = (pendingUsers.faculties?.length || 0) + (pendingUsers.students?.length || 0);
  const allCount      = (allUsers.faculties?.length || 0) + (allUsers.students?.length || 0);

  // Derive which users to show based on both tabs
  const isFaculty  = roleTab === "FACULTY";
  const users      = mainTab === "pending"
    ? (isFaculty ? pendingUsers.faculties : pendingUsers.students)
    : (isFaculty ? allUsers.faculties     : allUsers.students);

  const roleColor  = isFaculty ? "#065f46" : "#0e7490";
  const roleGrad   = isFaculty ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#ecfeff,#cffafe)";
  const roleBorder = isFaculty ? "#6ee7b7" : "#a5f3fc";
  const roleIcon   = isFaculty ? "🎓" : "📚";
  const isPending  = mainTab === "pending";

  const ReputationBar = ({ score, color }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 15, fontWeight: 800, color, minWidth: 36 }}>{score}</span>
      <div style={{ flex: 1, height: 6, background: "#f1f5f9", borderRadius: 4, minWidth: 60 }}>
        <div style={{ height: "100%", borderRadius: 4, background: color, width: `${Math.min((score / 5) * 100, 100)}%`, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1280, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── Toast ── */}
      {toast && (
        <div style={{ position: "fixed", top: 120, right: 24, zIndex: 999, padding: "14px 22px", borderRadius: 12, background: toast.type === "success" ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#fef2f2,#fee2e2)", border: `1.5px solid ${toast.type === "success" ? "#6ee7b7" : "#fecaca"}`, color: toast.type === "success" ? "#065f46" : "#dc2626", fontSize: 14, fontWeight: 700, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{toast.type === "success" ? "✅" : "❌"}</span> {toast.msg}
        </div>
      )}

      {/* ── Page Header ── */}
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#0e7490", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, marginBottom: 6 }}>ZERO-TRUST VERIFICATION</div>
          <h1 style={{ fontSize: 34, fontWeight: 900, color: "#0f172a", letterSpacing: -1 }}>User Management</h1>
          <p style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>Approve, suspend and manage faculty & students</p>
        </div>
        <button onClick={() => { loadPending(); loadAll(); }}
          style={{ padding: "10px 22px", borderRadius: 10, border: "1.5px solid #a5f3fc", background: "#ecfeff", color: "#0e7490", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          ↻ Refresh
        </button>
      </div>

      {/* ── Stat Cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Pending Faculty",  value: pendingUsers.faculties?.length || 0, icon: "🎓", grad: "linear-gradient(135deg,#065f46,#0e7490)", shadow: "rgba(6,95,70,0.25)" },
          { label: "Pending Students", value: pendingUsers.students?.length || 0,  icon: "📚", grad: "linear-gradient(135deg,#0e7490,#0284c7)", shadow: "rgba(14,116,144,0.25)" },
          { label: "Total Faculty",    value: allUsers.faculties?.length || 0,     icon: "👨‍🏫", grad: "linear-gradient(135deg,#4c1d95,#7c3aed)", shadow: "rgba(76,29,149,0.25)" },
          { label: "Total Students",   value: allUsers.students?.length || 0,      icon: "🎒",  grad: "linear-gradient(135deg,#92400e,#b45309)", shadow: "rgba(146,64,14,0.25)" },
        ].map((s, i) => (
          <div key={i} style={{ background: s.grad, borderRadius: 16, padding: "18px 22px", boxShadow: `0 6px 20px ${s.shadow}`, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 1.5, color: "rgba(255,255,255,0.75)", fontWeight: 600, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontSize: 36, fontWeight: 900 }}>{s.value}</div>
            </div>
            <span style={{ fontSize: 32, opacity: 0.7 }}>{s.icon}</span>
          </div>
        ))}
      </div>

      {/* ── TAB ROW: Pending/All  +  Faculty/Student ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>

        {/* LEFT — Pending / All */}
        <div style={{ display: "flex", gap: 0, background: "#fff", padding: 5, borderRadius: 14, boxShadow: "0 2px 10px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" }}>
          {[
            { key: "pending", label: "Pending Approvals", count: pendingCount, icon: "⏳", grad: "linear-gradient(135deg,#92400e,#b45309)" },
            { key: "all",     label: "All Users",         count: allCount,     icon: "👥", grad: "linear-gradient(135deg,#0e7490,#065f46)" },
          ].map((t) => (
            <button key={t.key} onClick={() => setMainTab(t.key)}
              style={{
                padding: "9px 22px", borderRadius: 10, border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: 700,
                background: mainTab === t.key ? t.grad : "transparent",
                color: mainTab === t.key ? "#fff" : "#64748b",
                boxShadow: mainTab === t.key ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
                transition: "all 0.22s",
                display: "flex", alignItems: "center", gap: 7,
              }}>
              <span style={{ fontSize: 15 }}>{t.icon}</span>
              {t.label}
              <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: mainTab === t.key ? "rgba(255,255,255,0.25)" : "#f1f5f9", color: mainTab === t.key ? "#fff" : "#64748b" }}>
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* RIGHT — Faculty / Student */}
        <div style={{ display: "flex", gap: 0, background: "#fff", padding: 5, borderRadius: 14, boxShadow: "0 2px 10px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" }}>
          {[
            { key: "FACULTY", label: "Faculty", icon: "🎓", grad: "linear-gradient(135deg,#065f46,#059669)", count: mainTab === "pending" ? pendingUsers.faculties?.length || 0 : allUsers.faculties?.length || 0 },
            { key: "STUDENT", label: "Student", icon: "📚", grad: "linear-gradient(135deg,#0e7490,#0284c7)", count: mainTab === "pending" ? pendingUsers.students?.length || 0 : allUsers.students?.length || 0 },
          ].map((r) => (
            <button key={r.key} onClick={() => setRoleTab(r.key)}
              style={{
                padding: "9px 22px", borderRadius: 10, border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: 700,
                background: roleTab === r.key ? r.grad : "transparent",
                color: roleTab === r.key ? "#fff" : "#64748b",
                boxShadow: roleTab === r.key ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
                transition: "all 0.22s",
                display: "flex", alignItems: "center", gap: 7,
              }}>
              <span style={{ fontSize: 15 }}>{r.icon}</span>
              {r.label}
              <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: roleTab === r.key ? "rgba(255,255,255,0.25)" : "#f1f5f9", color: roleTab === r.key ? "#fff" : "#64748b" }}>
                {r.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ── SINGLE TABLE CARD ── */}
      <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", overflow: "hidden" }}>

        {/* Card Header */}
        <div style={{ padding: "18px 24px", background: roleGrad, borderBottom: `1px solid ${roleBorder}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 11, background: isFaculty ? "linear-gradient(135deg,#065f46,#0e7490)" : "linear-gradient(135deg,#0e7490,#0284c7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, boxShadow: `0 4px 12px ${isFaculty ? "rgba(6,95,70,0.35)" : "rgba(14,116,144,0.35)"}` }}>
              {roleIcon}
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: roleColor }}>
                {isPending ? "Pending" : "All"} {isFaculty ? "Faculty" : "Students"}
              </div>
              <div style={{ fontSize: 12, color: isFaculty ? "#059669" : "#0891b2", fontWeight: 500 }}>
                {isPending ? "Awaiting admin approval" : (isFaculty ? "Default reputation: 1.0" : "Default reputation: 0.5")}
              </div>
            </div>
          </div>
          <span style={{ padding: "5px 16px", borderRadius: 20, background: roleColor, color: "#fff", fontSize: 13, fontWeight: 700 }}>
            {users?.length || 0} {isPending ? "pending" : "total"}
          </span>
        </div>

        {/* Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
            <thead>
              <tr style={{ background: "linear-gradient(135deg,#f8fafc,#f0f9ff)" }}>
                {["", "User", "Email", "Department", "Reputation", "Status", "Actions"].map((h, i) => (
                  <th key={i} style={{ padding: "13px 18px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, borderBottom: "2px solid #e2e8f0", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!users || users.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "52px", textAlign: "center" }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>{isPending ? "✅" : "👤"}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>
                      {isPending ? "No Pending Approvals" : `No ${isFaculty ? "Faculty" : "Students"} Found`}
                    </div>
                    <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>
                      {isPending ? `All ${isFaculty ? "faculty" : "students"} are already approved.` : `No ${isFaculty ? "faculty" : "students"} registered yet.`}
                    </div>
                  </td>
                </tr>
              ) : users.map((u) => (
                <tr key={u.id}
                  style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#fafbff"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  {/* Avatar */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: roleGrad, border: `1.5px solid ${roleBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
                      {roleIcon}
                    </div>
                  </td>

                  {/* Name + ID */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{u.username}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500, marginTop: 2 }}>ID #{u.id}</div>
                  </td>

                  {/* Email */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{u.email}</div>
                  </td>

                  {/* Department */}
                  <td style={{ padding: "14px 18px" }}>
                    {u.department
                      ? <span style={{ fontSize: 12, padding: "4px 10px", borderRadius: 20, background: "#f8fafc", border: "1px solid #e2e8f0", color: "#334155", fontWeight: 600 }}>{u.department}</span>
                      : <span style={{ fontSize: 12, color: "#cbd5e1", fontStyle: "italic" }}>Not set</span>}
                  </td>

                  {/* Reputation */}
                  <td style={{ padding: "14px 18px", minWidth: 130 }}>
                    <ReputationBar score={u.reputationScore} color={roleColor} />
                  </td>

                  {/* Status */}
                  <td style={{ padding: "14px 18px" }}>
                    <span style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: u.isActive ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#fffbeb,#fef3c7)", color: u.isActive ? "#065f46" : "#92400e", border: `1px solid ${u.isActive ? "#6ee7b7" : "#fcd34d"}` }}>
                      {u.isActive ? "● ACTIVE" : "○ PENDING"}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: "14px 18px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {isPending ? (
                        <>
                          <button
                            onClick={() => isFaculty ? approveFaculty(u.id) : approveStudent(u.id)}
                            style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#065f46,#0e7490)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 8px rgba(6,95,70,0.3)", transition: "all 0.2s" }}
                            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                            onMouseLeave={e => e.currentTarget.style.transform = "none"}
                          >✓ Approve</button>
                          <button
                            onClick={() => rejectUser(roleTab, u.id)}
                            style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                            ✗ Reject
                          </button>
                        </>
                      ) : (
                        <>
                          {u.isActive
                            ? <button onClick={() => suspendUser(roleTab, u.id)}
                                style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #fcd34d", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", color: "#92400e", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                                ⏸ Suspend
                              </button>
                            : <button onClick={() => activateUser(roleTab, u.id)}
                                style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#065f46,#0e7490)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                                ▶ Activate
                              </button>
                          }
                          <button onClick={() => rejectUser(roleTab, u.id)}
                            style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                            🗑
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        button:active { transform: scale(0.97) !important; }
      `}</style>
    </div>
  );
};

export default UserManagement;