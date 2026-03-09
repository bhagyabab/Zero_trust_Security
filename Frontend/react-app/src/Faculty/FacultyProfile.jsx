import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const FacultyProfile = () => {
  const navigate = useNavigate();
  const [facultyData, setFacultyData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: "",
    department: "",
    bio: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { navigate("/login"); return; }
    
    const faculty = JSON.parse(user);
    setFacultyData(faculty);
    setEditForm({
      username: faculty.username || "",
      department: faculty.department || "",
      bio: faculty.bio || "",
    });
    loadData(faculty.id);
  }, [navigate]);

  const loadData = async (facultyId) => {
    setLoading(true);
    try {
      const [profileRes, statsRes] = await Promise.all([
        axios.get(`${BASE}/api/faculty/profile/${facultyId}`),
        axios.get(`${BASE}/api/faculty/stats/${facultyId}`),
      ]);
      
      setFacultyData(profileRes.data);
      setStats(statsRes.data);
      setEditForm({
        username: profileRes.data.username || "",
        department: profileRes.data.department || "",
        bio: profileRes.data.bio || "",
      });
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await axios.put(`${BASE}/api/faculty/profile/${facultyData.id}`, editForm);
      
      setFacultyData(res.data);
      sessionStorage.setItem("user", JSON.stringify(res.data));
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", gap: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#065f46", animation: "spin 0.75s linear infinite" }} />
        <span style={{ fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 2 }}>LOADING PROFILE...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1200, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* PAGE HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#6ee7b7,#34d399)", borderRadius: 4 }} />
          <span style={{ fontSize: 11, letterSpacing: 3, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>ACCOUNT SETTINGS</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Faculty Profile</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Manage your account information and view your activity statistics
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

        {/* LEFT COLUMN - PROFILE INFO */}
        <div>
          {/* Profile Card */}
          <div style={{ 
            background: "#fff", borderRadius: 22, padding: "32px", 
            border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
            marginBottom: 24,
          }}>
            
            {/* Avatar & Name */}
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28, paddingBottom: 24, borderBottom: "2px solid #f1f5f9" }}>
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: "linear-gradient(135deg,#064e3b,#065f46,#059669)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 36, fontWeight: 900, color: "#fff",
                boxShadow: "0 8px 24px rgba(6,95,70,0.35)",
              }}>
                {facultyData.username?.charAt(0).toUpperCase() || "F"}
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: 24, fontWeight: 900, color: "#0f172a", marginBottom: 4 }}>{facultyData.username}</h2>
                <div style={{ 
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "4px 12px", borderRadius: 20,
                  background: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
                  border: "1px solid #6ee7b7",
                }}>
                  <span style={{ fontSize: 14 }}>🎓</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#065f46" }}>FACULTY MEMBER</span>
                </div>
              </div>
            </div>

            {/* Info Fields */}
            {editing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                
                {/* Username */}
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#065f46", marginBottom: 8, letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>
                    USERNAME
                  </label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                    style={{
                      width: "100%", padding: "12px 16px", borderRadius: 10,
                      border: "1.5px solid #e2e8f0", background: "#f8fafc",
                      fontSize: 14, fontWeight: 600, color: "#0f172a", outline: "none",
                      transition: "all 0.2s",
                    }}
                    onFocus={e => { e.target.style.borderColor = "#6ee7b7"; e.target.style.background = "#fff"; }}
                    onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
                  />
                </div>

                {/* Department */}
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#065f46", marginBottom: 8, letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>
                    DEPARTMENT
                  </label>
                  <input
                    type="text"
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                    placeholder="e.g., Computer Science"
                    style={{
                      width: "100%", padding: "12px 16px", borderRadius: 10,
                      border: "1.5px solid #e2e8f0", background: "#f8fafc",
                      fontSize: 14, fontWeight: 600, color: "#0f172a", outline: "none",
                      transition: "all 0.2s",
                    }}
                    onFocus={e => { e.target.style.borderColor = "#6ee7b7"; e.target.style.background = "#fff"; }}
                    onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
                  />
                </div>

                {/* Bio */}
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#065f46", marginBottom: 8, letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>
                    BIO
                  </label>
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    style={{
                      width: "100%", padding: "12px 16px", borderRadius: 10,
                      border: "1.5px solid #e2e8f0", background: "#f8fafc",
                      fontSize: 14, fontWeight: 500, color: "#0f172a", outline: "none",
                      resize: "vertical", lineHeight: 1.6, transition: "all 0.2s",
                    }}
                    onFocus={e => { e.target.style.borderColor = "#6ee7b7"; e.target.style.background = "#fff"; }}
                    onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; }}
                  />
                </div>

                {/* Action Buttons */}
                <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                  <button
                    onClick={() => {
                      setEditing(false);
                      setEditForm({
                        username: facultyData.username || "",
                        department: facultyData.department || "",
                        bio: facultyData.bio || "",
                      });
                    }}
                    style={{
                      flex: 1, padding: "12px", borderRadius: 10,
                      border: "1.5px solid #e2e8f0", background: "#f8fafc",
                      color: "#64748b", fontSize: 14, fontWeight: 700,
                      cursor: "pointer", transition: "all 0.2s",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    style={{
                      flex: 1, padding: "12px", borderRadius: 10, border: "none",
                      background: saving ? "#cbd5e1" : "linear-gradient(135deg,#065f46,#059669)",
                      color: "#fff", fontSize: 14, fontWeight: 700,
                      cursor: saving ? "not-allowed" : "pointer",
                      boxShadow: saving ? "none" : "0 4px 16px rgba(6,95,70,0.35)",
                      transition: "all 0.2s",
                    }}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                
                {/* Email */}
                <div style={{ padding: "16px", borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>EMAIL</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", fontFamily: "'JetBrains Mono', monospace" }}>{facultyData.email}</div>
                </div>

                {/* Department */}
                <div style={{ padding: "16px", borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>DEPARTMENT</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#0f172a" }}>{facultyData.department || "Not specified"}</div>
                </div>

                {/* Bio */}
                <div style={{ padding: "16px", borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: 1, fontFamily: "'JetBrains Mono', monospace" }}>BIO</div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "#475569", lineHeight: 1.7 }}>
                    {facultyData.bio || "No bio provided yet."}
                  </div>
                </div>

                {/* Edit Button */}
                <button
                  onClick={() => setEditing(true)}
                  style={{
                    width: "100%", padding: "12px", borderRadius: 10,
                    border: "1.5px solid #6ee7b7", background: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
                    color: "#065f46", fontSize: 14, fontWeight: 700,
                    cursor: "pointer", transition: "all 0.2s",
                    boxShadow: "0 2px 8px rgba(6,95,70,0.15)",
                  }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(6,95,70,0.25)"}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(6,95,70,0.15)"}
                >
                  ✏️ Edit Profile
                </button>
              </div>
            )}
          </div>

          {/* Account Status */}
          <div style={{ 
            background: "#fff", borderRadius: 22, padding: "24px", 
            border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 16 }}>Account Status</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>Account Status</span>
                <span style={{ 
                  padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800,
                  background: facultyData.isActive ? "#ecfdf5" : "#fef2f2",
                  color: facultyData.isActive ? "#065f46" : "#dc2626",
                  border: `1px solid ${facultyData.isActive ? "#6ee7b7" : "#fecaca"}`,
                }}>
                  {facultyData.isActive ? "✅ ACTIVE" : "⏳ PENDING"}
                </span>
              </div>
              
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>Member Since</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", fontFamily: "'JetBrains Mono', monospace" }}>
                  {facultyData.createdAt ? new Date(facultyData.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>User ID</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", fontFamily: "'JetBrains Mono', monospace" }}>
                  #{facultyData.id}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - STATS */}
        <div>
          
          {/* Reputation Card */}
          <div style={{ 
            background: "linear-gradient(135deg,#064e3b,#065f46)", 
            borderRadius: 22, padding: "32px", marginBottom: 24,
            boxShadow: "0 10px 40px rgba(6,95,70,0.35)",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: -30, right: -30, width: 150, height: 150, borderRadius: "50%", background: "rgba(110,231,183,0.1)" }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#6ee7b7", marginBottom: 8, letterSpacing: 2, fontFamily: "'JetBrains Mono', monospace" }}>
                REPUTATION SCORE
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
                <span style={{ fontSize: 56, fontWeight: 900, color: "#fff", lineHeight: 1 }}>{facultyData.reputationScore?.toFixed(1) || "1.0"}</span>
                <span style={{ fontSize: 24, fontWeight: 600, color: "#6ee7b7" }}>/ 5.0</span>
              </div>
              <div style={{ height: 12, background: "rgba(110,231,183,0.2)", borderRadius: 6, overflow: "hidden" }}>
                <div style={{ 
                  height: "100%", 
                  background: "linear-gradient(90deg,#6ee7b7,#34d399)", 
                  borderRadius: 6,
                  width: `${(facultyData.reputationScore / 5) * 100}%`,
                  transition: "width 1s ease",
                }} />
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginTop: 16, fontWeight: 500 }}>
                Your reputation reflects your contributions and behavior in the network
              </p>
            </div>
          </div>

          {/* Activity Stats */}
          {stats && (
            <div style={{ 
              background: "#fff", borderRadius: 22, padding: "28px", 
              border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
              marginBottom: 24,
            }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 20 }}>Activity Overview</h3>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div style={{ 
                  padding: "20px", borderRadius: 14, 
                  background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", 
                  border: "1.5px solid #6ee7b7",
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#065f46", marginBottom: 4, letterSpacing: 1 }}>TOTAL UPLOADS</div>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#065f46", lineHeight: 1 }}>{stats.totalUploads || 0}</div>
                    </div>
                    <div style={{ fontSize: 40 }}>📤</div>
                  </div>
                </div>

                <div style={{ 
                  padding: "20px", borderRadius: 14, 
                  background: "linear-gradient(135deg,#f0f9ff,#e0f2fe)", 
                  border: "1.5px solid #7dd3fc",
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#0369a1", marginBottom: 4, letterSpacing: 1 }}>TOTAL DOWNLOADS</div>
                      <div style={{ fontSize: 32, fontWeight: 900, color: "#0369a1", lineHeight: 1 }}>{stats.totalDownloads || 0}</div>
                    </div>
                    <div style={{ fontSize: 40 }}>📥</div>
                  </div>
                  <div style={{ fontSize: 12, color: "#0891b2", marginTop: 10, fontWeight: 600 }}>
                    Your files have been accessed by others
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div style={{ 
            background: "#fff", borderRadius: 22, padding: "24px", 
            border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)",
          }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 16 }}>Quick Actions</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                onClick={() => navigate("/faculty/upload")}
                style={{
                  padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0",
                  background: "#f8fafc", color: "#0f172a", fontSize: 13, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.2s", textAlign: "left",
                  display: "flex", alignItems: "center", gap: 10,
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#ecfdf5"; e.currentTarget.style.borderColor = "#6ee7b7"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
              >
                <span style={{ fontSize: 18 }}>⬆️</span>
                Upload New File
              </button>
              
              <button
                onClick={() => navigate("/faculty/my-files")}
                style={{
                  padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0",
                  background: "#f8fafc", color: "#0f172a", fontSize: 13, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.2s", textAlign: "left",
                  display: "flex", alignItems: "center", gap: 10,
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#ecfdf5"; e.currentTarget.style.borderColor = "#6ee7b7"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
              >
                <span style={{ fontSize: 18 }}>🗂</span>
                View My Files
              </button>

              <button
                onClick={() => navigate("/faculty/browse")}
                style={{
                  padding: "12px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0",
                  background: "#f8fafc", color: "#0f172a", fontSize: 13, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.2s", textAlign: "left",
                  display: "flex", alignItems: "center", gap: 10,
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#ecfdf5"; e.currentTarget.style.borderColor = "#6ee7b7"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
              >
                <span style={{ fontSize: 18 }}>🔍</span>
                Browse All Files
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
};

export default FacultyProfile;