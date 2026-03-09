import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [facultyData, setFacultyData] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentUploads, setRecentUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { navigate("/login"); return; }
    
    const faculty = JSON.parse(user);
    setFacultyData(faculty);
    loadData(faculty.id);
  }, [navigate]);

  const loadData = async (facultyId) => {
    setLoading(true);
    try {
      // GET /api/faculty/stats/{facultyId} → { totalUploads, totalDownloads, reputation }
      const statsRes = await axios.get(`${BASE}/api/faculty/stats/${facultyId}`);
      
      // GET /api/faculty/my-uploads/{facultyId} → array of UploadDetails
      const uploadsRes = await axios.get(`${BASE}/api/faculty/my-uploads/${facultyId}`);
      
      const uploads = uploadsRes.data;
      
      // Calculate approved/pending from actual files
      const approved = uploads.filter(f => f.status === "APPROVED").length;
      const pending = uploads.filter(f => f.status === "PENDING").length;
      
      setStats({
        totalUploads: statsRes.data.totalUploads,
        approvedFiles: approved,
        pendingFiles: pending,
        totalDownloads: statsRes.data.totalDownloads,
      });
      
      setRecentUploads(uploads.slice(0, 5));
    } catch (err) {
      console.error("Error loading faculty data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", gap: 20 }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#065f46", animation: "spin 0.75s linear infinite" }} />
      <span style={{ fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 2 }}>LOADING DASHBOARD...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const statCards = [
    { label: "Total Uploads",    value: stats?.totalUploads || 0,    icon: "📤", grad: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#059669 100%)", glow: "rgba(5,150,105,0.4)",  sub: "Files uploaded" },
    { label: "Approved Files",   value: stats?.approvedFiles || 0,   icon: "✅", grad: "linear-gradient(135deg,#14532d 0%,#15803d 50%,#16a34a 100%)", glow: "rgba(22,163,74,0.4)",  sub: "Ready for sharing" },
    { label: "Pending Files",    value: stats?.pendingFiles || 0,    icon: "⏳", grad: "linear-gradient(135deg,#92400e 0%,#b45309 50%,#d97706 100%)", glow: "rgba(217,119,6,0.4)", sub: "Awaiting review" },
    { label: "Total Downloads",  value: stats?.totalDownloads || 0,  icon: "📥", grad: "linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 50%,#0e7490 100%)", glow: "rgba(14,116,144,0.4)", sub: "By other users" },
  ];

  const statusBadge = (status) => {
    const map = {
      PENDING:  { c: "#92400e", bg: "#fffbeb", border: "#fcd34d" },
      APPROVED: { c: "#065f46", bg: "#ecfdf5", border: "#6ee7b7" },
      REJECTED: { c: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
    };
    const s = map[status] || { c: "#475569", bg: "#f1f5f9", border: "#e2e8f0" };
    return { padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: s.bg, color: s.c, border: `1px solid ${s.border}` };
  };

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1300, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: 36, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#6ee7b7,#34d399)", borderRadius: 4 }} />
            <span style={{ fontSize: 11, letterSpacing: 3, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>DATA PROVIDER</span>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Welcome back, {facultyData?.username}! 🎓</h1>
          <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
            Here's your activity overview on ZeroTrust network
          </p>
        </div>
        <button onClick={() => loadData(facultyData?.id)}
          style={{ padding: "11px 24px", borderRadius: 12, border: "1.5px solid #6ee7b7", background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", color: "#065f46", fontSize: 13, fontWeight: 700, cursor: "pointer", letterSpacing: 0.5, boxShadow: "0 2px 8px rgba(6,95,70,0.15)", transition: "all 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(6,95,70,0.25)"}
          onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(6,95,70,0.15)"}
        >↻ Refresh</button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22, marginBottom: 32 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{
            background: s.grad, borderRadius: 22, padding: "28px 26px",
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
              <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: -3, lineHeight: 1, marginBottom: 8 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", fontWeight: 500 }}>{s.sub}</div>
              <div style={{ marginTop: 16, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.15)" }}>
                <div style={{ height: "100%", borderRadius: 2, background: "linear-gradient(90deg,rgba(255,255,255,0.8),rgba(255,255,255,0.4))", width: `${Math.min((parseFloat(s.value) / 50) * 100 || 35, 100)}%`, transition: "width 1s ease" }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── REPUTATION CARD ── */}
      <div style={{ background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", borderRadius: 22, padding: "28px 32px", marginBottom: 32, border: "1.5px solid #6ee7b7", boxShadow: "0 4px 20px rgba(6,95,70,0.15)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, marginBottom: 6 }}>BEHAVIORAL SCORE</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <span style={{ fontSize: 52, fontWeight: 900, color: "#065f46" }}>{facultyData?.reputationScore}</span>
              <span style={{ fontSize: 18, color: "#059669", fontWeight: 600 }}>/ 5.0</span>
            </div>
            <p style={{ fontSize: 13, color: "#059669", marginTop: 8, fontWeight: 500 }}>
              Faculty members start with 1.0 reputation score
            </p>
          </div>
          <div style={{ width: 200 }}>
            <div style={{ height: 12, background: "#d1fae5", borderRadius: 6, overflow: "hidden", border: "1px solid #6ee7b7" }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg,#065f46,#16a34a)", borderRadius: 6, width: `${(facultyData?.reputationScore / 5) * 100}%`, transition: "width 1s ease" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <span key={n} style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{n}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── QUICK ACTIONS ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 32 }}>
        {[
          { to: "/faculty/upload",   label: "Upload New File",   icon: "⬆️", grad: "linear-gradient(135deg,#ecfdf5,#d1fae5)", color: "#065f46", border: "#6ee7b7" },
          { to: "/faculty/my-files", label: "My Files",          icon: "🗂",  grad: "linear-gradient(135deg,#ecfeff,#cffafe)", color: "#0e7490", border: "#a5f3fc" },
          { to: "/faculty/browse",   label: "Browse All Files",  icon: "🔍", grad: "linear-gradient(135deg,#f5f3ff,#ede9fe)", color: "#4c1d95", border: "#ddd6fe" },
          { to: "/faculty/profile",  label: "Edit Profile",      icon: "👤", grad: "linear-gradient(135deg,#fffbeb,#fef3c7)", color: "#92400e", border: "#fde68a" },
        ].map((btn, i) => (
          <Link key={i} to={btn.to}
            style={{ padding: "20px", borderRadius: 16, background: btn.grad, border: `1.5px solid ${btn.border}`, textDecoration: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transition: "all 0.2s", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"; }}
          >
            <span style={{ fontSize: 36 }}>{btn.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: btn.color, textAlign: "center" }}>{btn.label}</span>
          </Link>
        ))}
      </div>

      {/* ── RECENT UPLOADS TABLE ── */}
      <div style={{ background: "#fff", borderRadius: 22, border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", overflow: "hidden" }}>

        <div style={{ padding: "22px 28px", background: "linear-gradient(135deg,#064e3b,#065f46)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#6ee7b7", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, marginBottom: 6 }}>RECENT ACTIVITY</div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>Recent Uploads</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {recentUploads.length > 0 && (
              <div style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(110,231,183,0.15)", border: "1px solid rgba(110,231,183,0.4)", fontSize: 12, color: "#6ee7b7", fontWeight: 700 }}>
                {recentUploads.length} recent
              </div>
            )}
            <Link to="/faculty/my-files" style={{ padding: "8px 18px", borderRadius: 10, background: "rgba(110,231,183,0.15)", border: "1px solid rgba(110,231,183,0.35)", color: "#6ee7b7", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
              View All →
            </Link>
          </div>
        </div>

        {recentUploads.length === 0 ? (
          <div style={{ padding: "56px", textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>📤</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>No Files Yet</div>
            <div style={{ fontSize: 15, color: "#94a3b8", fontWeight: 500, marginBottom: 20 }}>Start by uploading your first file</div>
            <Link to="/faculty/upload" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 12, background: "linear-gradient(135deg,#065f46,#059669)", color: "#fff", textDecoration: "none", fontSize: 14, fontWeight: 700, boxShadow: "0 4px 16px rgba(6,95,70,0.35)" }}>
              ⬆️ Upload File
            </Link>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "2px solid #f1f5f9" }}>
                {["File Name", "Category", "Size", "Status", "Uploaded", "Downloads"].map((h) => (
                  <th key={h} style={{ padding: "13px 22px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentUploads.map((file, i) => (
                <tr key={i}
                  style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f8fbff"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "14px 22px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 22 }}>📄</span>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{file.fileName}</div>
                        {file.fileHash && (
                          <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, marginTop: 2 }}>
                            {file.fileHash.substring(0, 12)}...
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ padding: "4px 10px", borderRadius: 20, background: "#f0f9ff", border: "1px solid #bae6fd", color: "#0e7490", fontSize: 11, fontWeight: 700 }}>
                      {file.category || "General"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
                      {file.fileSize ? (file.fileSize / 1024).toFixed(1) + " KB" : "—"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={statusBadge(file.status)}>{file.status}</span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: "#475569" }}>
                      {file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#065f46" }}>{file.accessCount || 0}</span>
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

export default FacultyDashboard;