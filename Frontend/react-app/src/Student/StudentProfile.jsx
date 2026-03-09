import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const StudentProfile = () => {
  const { studentData } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (studentData?.id) loadProfile(studentData.id);
  }, [studentData]);

  const loadProfile = async (studentId) => {
    setLoading(true);
    try {
      // GET /api/student/profile/{id}
      const res = await axios.get(`${BASE}/api/student/profile/${studentId}`);
      setProfile(res.data);
      setForm(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // PUT /api/student/profile/{id}
      await axios.put(`${BASE}/api/student/profile/${studentData.id}`, {
        username: form.username,
        email: form.email,
        department: form.department,
        bio: form.bio,
      });
      setProfile(form);
      setEditing(false);
      setToast({ msg: "Profile updated successfully!", type: "success" });
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setToast({ msg: err.response?.data?.message || "Update failed", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "70vh" }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#1d4ed8", animation: "spin 0.75s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ padding: "32px 40px", maxWidth: 900, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      
      {toast && (
        <div style={{ position: "fixed", top: 120, right: 24, zIndex: 999, padding: "14px 22px", borderRadius: 12, background: toast.type === "success" ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#fef2f2,#fee2e2)", border: `1.5px solid ${toast.type === "success" ? "#6ee7b7" : "#fecaca"}`, color: toast.type === "success" ? "#065f46" : "#dc2626", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
        </div>
      )}

      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#60a5fa,#3b82f6)", borderRadius: 4 }} />
          <span style={{ fontSize: 12, letterSpacing: 3, color: "#1d4ed8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>ACCOUNT SETTINGS</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.5 }}>My Profile</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>View and update your personal information</p>
      </div>

      <div style={{ background: "#fff", borderRadius: 22, padding: "36px", border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#60a5fa,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "#fff", fontWeight: 900, boxShadow: "0 8px 24px rgba(29,78,216,0.3)" }}>
            {profile?.username?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>{profile?.username}</h2>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "linear-gradient(135deg,#eff6ff,#dbeafe)", borderRadius: 20, border: "1px solid #bfdbfe" }}>
              <span style={{ fontSize: 14 }}>📚</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#1d4ed8", fontFamily: "'JetBrains Mono', monospace" }}>STUDENT</span>
            </div>
          </div>
        </div>

        {editing ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>USERNAME</label>
              <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
                style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, background: "#fff", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>EMAIL</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, background: "#fff", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>DEPARTMENT</label>
              <input type="text" value={form.department || ""} onChange={(e) => setForm({ ...form, department: e.target.value })}
                style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, background: "#fff", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>BIO</label>
              <textarea value={form.bio || ""} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4}
                style={{ width: "100%", padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, background: "#fff", outline: "none", resize: "vertical" }}
              />
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={handleSave} disabled={saving}
                style={{ flex: 1, padding: "12px", borderRadius: 10, border: "none", background: saving ? "#cbd5e1" : "linear-gradient(135deg,#1d4ed8,#0e7490)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", fontFamily: "'JetBrains Mono', monospace" }}>
                {saving ? "SAVING..." : "💾 SAVE CHANGES"}
              </button>
              <button onClick={() => { setEditing(false); setForm(profile); }}
                style={{ padding: "12px 24px", borderRadius: 10, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'JetBrains Mono', monospace" }}>
                CANCEL
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>USERNAME</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{profile?.username}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>EMAIL</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{profile?.email}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>DEPARTMENT</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{profile?.department || "Not set"}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>JOINED</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}</div>
              </div>
            </div>
            {profile?.bio && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>BIO</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#475569", lineHeight: 1.6 }}>{profile.bio}</div>
              </div>
            )}
            <button onClick={() => setEditing(true)}
              style={{ alignSelf: "flex-start", padding: "12px 24px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#1d4ed8,#0e7490)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'JetBrains Mono', monospace", boxShadow: "0 4px 16px rgba(29,78,216,0.3)" }}>
              ✏️ EDIT PROFILE
            </button>
          </div>
        )}
      </div>

      <div style={{ background: "linear-gradient(135deg,#eff6ff,#dbeafe)", borderRadius: 22, padding: "28px", border: "1.5px solid #bfdbfe" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#1d4ed8", marginBottom: 6, fontFamily: "'JetBrains Mono', monospace" }}>REPUTATION SCORE</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <span style={{ fontSize: 44, fontWeight: 900, color: "#1d4ed8" }}>{profile?.reputationScore}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#2563eb", fontFamily: "'JetBrains Mono', monospace" }}>/ 5.0</span>
            </div>
          </div>
          <div style={{ width: 180 }}>
            <div style={{ height: 10, background: "#dbeafe", borderRadius: 5, overflow: "hidden", marginBottom: 8 }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg,#1d4ed8,#3b82f6)", borderRadius: 5, width: `${(profile?.reputationScore / 5) * 100}%` }} />
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: "#2563eb", textAlign: "center", fontFamily: "'JetBrains Mono', monospace" }}>
              {((profile?.reputationScore / 5) * 100).toFixed(0)}% Complete
            </div>
          </div>
        </div>
        <p style={{ fontSize: 13, fontWeight: 600, color: "#2563eb", marginTop: 12 }}>
          💡 Increase reputation by actively downloading files and participating in the system
        </p>
      </div>
    </div>
  );
};

export default StudentProfile;