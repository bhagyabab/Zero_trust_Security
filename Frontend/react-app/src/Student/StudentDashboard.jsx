import { useState, useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const StudentDashboard = () => {
  const context = useOutletContext();
  const studentData = context?.studentData || null;
  
  const [stats, setStats] = useState(null);
  const [availableFiles, setAvailableFiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (studentData?.id) {
      loadData(studentData.id);
    }
  }, [studentData]);

  const loadData = async (studentId) => {
    setLoading(true);
    try {
      // GET /api/student/stats/{studentId}
      const statsRes = await axios.get(`${BASE}/api/student/stats/${studentId}`);
      setStats(statsRes.data);

      // GET /api/student/browse-files (get some recent files)
      const filesRes = await axios.get(`${BASE}/api/student/browse-files`, {
        params: { minReputation: studentData.reputationScore || 0 }
      });
      setAvailableFiles(filesRes.data.slice(0, 5));
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", gap: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#1d4ed8", animation: "spin 0.75s linear infinite" }} />
        <span style={{ fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 2 }}>LOADING DASHBOARD...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const statCards = [
    { 
      label: "Reputation Score", 
      value: studentData?.reputationScore?.toFixed(1) || "0.5", 
      icon: "⭐", 
      bg: "linear-gradient(135deg,#eff6ff,#dbeafe)", 
      iconBg: "linear-gradient(135deg,#3b82f6,#2563eb)",
      color: "#1d4ed8",
      border: "#bfdbfe",
      sub: "Your trust level" 
    },
    { 
      label: "Available Files",  
      value: availableFiles.length || 0, 
      icon: "📚", 
      bg: "linear-gradient(135deg,#ecfdf5,#d1fae5)", 
      iconBg: "linear-gradient(135deg,#10b981,#059669)",
      color: "#065f46",
      border: "#6ee7b7",
      sub: "Files you can access" 
    },
    { 
      label: "Account Status",   
      value: studentData?.isActive ? "Active" : "Pending", 
      icon: studentData?.isActive ? "✅" : "⏳", 
      bg: studentData?.isActive ? "linear-gradient(135deg,#f0fdf4,#dcfce7)" : "linear-gradient(135deg,#fffbeb,#fef3c7)", 
      iconBg: studentData?.isActive ? "linear-gradient(135deg,#16a34a,#15803d)" : "linear-gradient(135deg,#f59e0b,#d97706)",
      color: studentData?.isActive ? "#15803d" : "#92400e",
      border: studentData?.isActive ? "#bbf7d0" : "#fde68a",
      sub: studentData?.isActive ? "Approved account" : "Awaiting approval" 
    },
    { 
      label: "Total Categories",     
      value: new Set(availableFiles.map(f => f.category)).size || 0, 
      icon: "🗂️", 
      bg: "linear-gradient(135deg,#faf5ff,#f3e8ff)", 
      iconBg: "linear-gradient(135deg,#a855f7,#9333ea)",
      color: "#7e22ce",
      border: "#e9d5ff",
      sub: "Different file types" 
    },
  ];

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1300, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* PAGE HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#60a5fa,#3b82f6)", borderRadius: 4 }} />
          <span style={{ fontSize: 11, letterSpacing: 3, color: "#1d4ed8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>STUDENT PORTAL</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Welcome back, {studentData?.username}! 📚</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Access approved files and manage your downloads
        </p>
      </div>

      {/* STAT CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 32 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{
            background: s.bg,
            borderRadius: 20,
            padding: "24px",
            border: `1.5px solid ${s.border}`,
            boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
            transition: "all 0.25s",
            position: "relative",
            overflow: "hidden",
          }}
            onMouseEnter={e => { 
              e.currentTarget.style.transform = "translateY(-6px)"; 
              e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.15)"; 
            }}
            onMouseLeave={e => { 
              e.currentTarget.style.transform = "none"; 
              e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"; 
            }}
          >
            {/* Icon Circle */}
            <div style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: s.iconBg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              marginBottom: 16,
              boxShadow: `0 6px 20px ${s.color}40`,
            }}>
              {s.icon}
            </div>

            {/* Label */}
            <div style={{ 
              fontSize: 11, 
              letterSpacing: 1.5, 
              color: s.color, 
              fontFamily: "'JetBrains Mono', monospace", 
              fontWeight: 700,
              marginBottom: 8,
              opacity: 0.8,
            }}>
              {s.label.toUpperCase()}
            </div>

            {/* Value */}
            <div style={{ 
              fontSize: 36, 
              fontWeight: 900, 
              color: s.color,
              letterSpacing: -1,
              lineHeight: 1,
              marginBottom: 8,
            }}>
              {s.value}
            </div>

            {/* Subtitle */}
            <div style={{ 
              fontSize: 12, 
              color: s.color,
              fontWeight: 600,
              opacity: 0.7,
            }}>
              {s.sub}
            </div>

            {/* Decorative Circle */}
            <div style={{
              position: "absolute",
              bottom: -20,
              right: -20,
              width: 100,
              height: 100,
              borderRadius: "50%",
              background: s.color,
              opacity: 0.05,
              pointerEvents: "none",
            }} />
          </div>
        ))}
      </div>

      {/* REPUTATION CARD */}
      <div style={{ background: "linear-gradient(135deg,#eff6ff,#dbeafe)", borderRadius: 22, padding: "28px 32px", marginBottom: 32, border: "1.5px solid #bfdbfe", boxShadow: "0 4px 20px rgba(29,78,216,0.15)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: "#1d4ed8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, marginBottom: 6 }}>BEHAVIORAL SCORE</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <span style={{ fontSize: 52, fontWeight: 900, color: "#1d4ed8" }}>{studentData?.reputationScore?.toFixed(1) || "0.5"}</span>
              <span style={{ fontSize: 18, color: "#2563eb", fontWeight: 600 }}>/ 5.0</span>
            </div>
            <p style={{ fontSize: 13, color: "#2563eb", marginTop: 8, fontWeight: 500 }}>
              Students start with 0.5 reputation score. Build trust to access more files!
            </p>
          </div>
          <div style={{ width: 200 }}>
            <div style={{ height: 12, background: "#dbeafe", borderRadius: 6, overflow: "hidden", border: "1px solid #bfdbfe" }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg,#1d4ed8,#3b82f6)", borderRadius: 6, width: `${((studentData?.reputationScore || 0.5) / 5) * 100}%`, transition: "width 1s ease" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <span key={n} style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{n}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, marginBottom: 32 }}>
        {[
          { to: "/student/files",   label: "Browse All Files",  icon: "🔍", grad: "linear-gradient(135deg,#ecfdf5,#d1fae5)", color: "#065f46", border: "#6ee7b7" },
          { to: "/student/my-downloads", label: "My Downloads", icon: "📥", grad: "linear-gradient(135deg,#eff6ff,#dbeafe)", color: "#1d4ed8", border: "#bfdbfe" },
          { to: "/student/profile", label: "Edit Profile",      icon: "👤", grad: "linear-gradient(135deg,#fffbeb,#fef3c7)", color: "#92400e", border: "#fde68a" },
        ].map((btn, i) => (
          <Link key={i} to={btn.to}
            style={{ 
              padding: "20px", borderRadius: 16, background: btn.grad, border: `1.5px solid ${btn.border}`, 
              textDecoration: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, 
              transition: "all 0.2s", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" 
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"; }}
          >
            <span style={{ fontSize: 36 }}>{btn.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: btn.color, textAlign: "center" }}>{btn.label}</span>
          </Link>
        ))}
      </div>

      {/* AVAILABLE FILES TABLE */}
      <div style={{ background: "#fff", borderRadius: 22, border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", overflow: "hidden" }}>
        
        <div style={{ padding: "22px 28px", background: "linear-gradient(135deg,#1e3a8a,#1d4ed8)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#60a5fa", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, marginBottom: 6 }}>FILE REPOSITORY</div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>Recently Available Files</h3>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {availableFiles.length > 0 && (
              <div style={{ padding: "6px 14px", borderRadius: 20, background: "rgba(96,165,250,0.15)", border: "1px solid rgba(96,165,250,0.4)", fontSize: 12, color: "#60a5fa", fontWeight: 700 }}>
                {availableFiles.length} available
              </div>
            )}
            <Link to="/student/files" style={{ padding: "8px 18px", borderRadius: 10, background: "rgba(96,165,250,0.15)", border: "1px solid rgba(96,165,250,0.35)", color: "#60a5fa", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
              View All →
            </Link>
          </div>
        </div>

        {availableFiles.length === 0 ? (
          <div style={{ padding: "56px", textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>🔍</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>No Files Available Yet</div>
            <div style={{ fontSize: 15, color: "#94a3b8", fontWeight: 500, marginBottom: 20 }}>
              {studentData?.isActive 
                ? "Check back later or browse all files" 
                : "Your account is pending admin approval"}
            </div>
            {studentData?.isActive && (
              <Link to="/student/files" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 12, background: "linear-gradient(135deg,#1d4ed8,#0e7490)", color: "#fff", textDecoration: "none", fontSize: 14, fontWeight: 700, boxShadow: "0 4px 16px rgba(29,78,216,0.35)" }}>
                🔍 Browse Files
              </Link>
            )}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f8fafc", borderBottom: "2px solid #f1f5f9" }}>
                {["File Name", "Category", "Uploader", "Size", "Min Rep", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "13px 22px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {availableFiles.map((file, i) => (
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
                        {file.description && (
                          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {file.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ padding: "4px 10px", borderRadius: 20, background: "#f0f9ff", border: "1px solid #bae6fd", color: "#0369a1", fontSize: 11, fontWeight: 700 }}>
                      {file.category || "General"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#475569" }}>{file.uploaderName}</div>
                      <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{file.uploaderRole}</div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
                      {file.fileSize ? (file.fileSize / 1024).toFixed(1) + " KB" : "—"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#1d4ed8" }}>{file.reputationThreshold?.toFixed(1) || "0.0"}</span>
                  </td>
                  <td style={{ padding: "14px 22px" }}>
                    <Link to="/student/files"
                      style={{ 
                        padding: "6px 14px", borderRadius: 8, 
                        background: "linear-gradient(135deg,#1d4ed8,#0e7490)", 
                        color: "#fff", textDecoration: "none", 
                        fontSize: 11, fontWeight: 700,
                        display: "inline-block",
                        transition: "all 0.2s",
                        boxShadow: "0 2px 8px rgba(29,78,216,0.25)",
                      }}
                    >
                      View
                    </Link>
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

export default StudentDashboard;