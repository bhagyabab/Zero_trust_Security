import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const MyDownloads = () => {
  const context = useOutletContext();
  const studentData = context?.studentData || null;

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [toast, setToast] = useState(null);

  // FIX #3 – integrity failure state
  const [integrityAlert, setIntegrityAlert] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    if (studentData) loadFiles();
  }, [studentData]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE}/api/student/browse-files`, {
        params: { minReputation: studentData?.reputationScore || 0 }
      });
      setFiles(res.data);
    } catch (err) {
      console.error("Error loading files:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileName) => {
    // FIX #3 – clear previous integrity alert
    setIntegrityAlert(null);

    try {
      const response = await axios.get(`${BASE}/api/data/download/${encodeURIComponent(fileName)}`, {
        headers: {
          userId: studentData.id,
          userRole: "STUDENT",
          userName: studentData.username,
        },
        responseType: "blob",
        // Need to read error body even on 409
        validateStatus: (status) => status < 500,
      });

      // FIX #3 – backend returns 409 CONFLICT when integrity check fails
      if (response.status === 409) {
        // Parse JSON from blob
        const text = await response.data.text();
        let msg = "File integrity check FAILED! The file may have been tampered with.";
        let penalized = false;
        try {
          const json = JSON.parse(text);
          msg = json.message || msg;
          penalized = json.uploaderPenalized || false;
        } catch (_) {}

        setIntegrityAlert({
          fileName,
          message: msg,
          uploaderPenalized: penalized,
        });
        return;
      }

      // FIX #3 – 403 = file not approved
      if (response.status === 403) {
        showToast("File is not approved yet.", "error");
        return;
      }

      if (response.status !== 200) {
        showToast("Download failed. Try again.", "error");
        return;
      }

      // Success path
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();

      showToast("File downloaded successfully! ✓");
      loadFiles();

    } catch (err) {
      // Network or 5xx
      showToast(err.response?.data?.message || "Download failed. Try again.", "error");
    }
  };

  const filteredFiles = files.filter(file => {
    if (filter !== "ALL" && file.category !== filter) return false;
    if (searchTerm && !file.fileName.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const categories = ["ALL", ...new Set(files.map(f => f.category).filter(Boolean))];

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", gap: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#1d4ed8", animation: "spin 0.75s linear infinite" }} />
        <span style={{ fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 2 }}>LOADING FILES...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1400, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 120, right: 24, zIndex: 999,
          padding: "14px 22px", borderRadius: 12,
          background: toast.type === "success" ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#fef2f2,#fee2e2)",
          border: `1.5px solid ${toast.type === "success" ? "#6ee7b7" : "#fecaca"}`,
          color: toast.type === "success" ? "#065f46" : "#dc2626",
          fontSize: 14, fontWeight: 700,
          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <span style={{ fontSize: 18 }}>{toast.type === "success" ? "✅" : "❌"}</span> {toast.msg}
        </div>
      )}

      {/* FIX #3 – Integrity Failure Alert */}
      {integrityAlert && (
        <div style={{
          marginBottom: 24, padding: "20px 24px", borderRadius: 16,
          background: "linear-gradient(135deg,#fef2f2,#fee2e2)",
          border: "2px solid #f87171",
          display: "flex", gap: 16, alignItems: "flex-start",
        }}>
          <span style={{ fontSize: 32, flexShrink: 0 }}>🚨</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#991b1b", marginBottom: 6 }}>
              File Integrity Check FAILED — Punishment Decision Triggered
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#b91c1c", marginBottom: 8, lineHeight: 1.6 }}>
              <strong>{integrityAlert.fileName}</strong> — {integrityAlert.message}
            </div>
            {integrityAlert.uploaderPenalized && (
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "6px 14px", borderRadius: 20,
                background: "#fef2f2", border: "1.5px solid #fca5a5",
                fontSize: 12, fontWeight: 700, color: "#dc2626",
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                ⚖️ Smart Contract: Uploader penalized (FILE_INTEGRITY_FAILED added to NHi)
              </div>
            )}
          </div>
          <button onClick={() => setIntegrityAlert(null)}
            style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#b91c1c", flexShrink: 0 }}>
            ✕
          </button>
        </div>
      )}

      {/* PAGE HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#60a5fa,#3b82f6)", borderRadius: 4 }} />
          <span style={{ fontSize: 11, letterSpacing: 3, color: "#1d4ed8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>ACCESSIBLE FILES</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Available for Download</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Files you can access based on your reputation score:{" "}
          <strong style={{ color: "#1d4ed8" }}>{studentData?.reputationScore?.toFixed(1) || "0.5"}</strong>
        </p>
      </div>

      {/* STATS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18, marginBottom: 24 }}>
        {[
          { label: "Total Files",     value: files.length,                                icon: "📚", bg: "#eff6ff", border: "#bfdbfe", color: "#1d4ed8" },
          { label: "Categories",      value: categories.length - 1,                       icon: "🗂️", bg: "#ecfdf5", border: "#6ee7b7", color: "#065f46" },
          { label: "Your Reputation", value: studentData?.reputationScore?.toFixed(1) || "0.5", icon: "⭐", bg: "#faf5ff", border: "#e9d5ff", color: "#7e22ce" },
        ].map((stat, i) => (
          <div key={i} style={{ padding: "20px 24px", borderRadius: 16, background: stat.bg, border: `1.5px solid ${stat.border}`, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 32 }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 900, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: stat.color, fontWeight: 600, marginTop: 4 }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* SEARCH & FILTER */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
        <input
          type="text"
          placeholder="🔍 Search files by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: "100%", padding: "14px 20px", borderRadius: 12, border: "1.5px solid #e2e8f0", fontSize: 15, fontWeight: 500, background: "#fff", outline: "none", transition: "all 0.2s" }}
          onFocus={e => { e.target.style.borderColor = "#60a5fa"; e.target.style.boxShadow = "0 0 0 3px rgba(96,165,250,0.15)"; }}
          onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setFilter(cat)}
              style={{ padding: "8px 16px", borderRadius: 10, border: filter === cat ? "1.5px solid #60a5fa" : "1.5px solid #e2e8f0", background: filter === cat ? "linear-gradient(135deg,#eff6ff,#dbeafe)" : "#fff", color: filter === cat ? "#1d4ed8" : "#64748b", fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FILES LIST */}
      {filteredFiles.length === 0 ? (
        <div style={{ padding: "80px 40px", textAlign: "center", background: "#fff", borderRadius: 22, border: "1px solid #e8edf4" }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>📥</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#1e293b", marginBottom: 10 }}>No Files Found</div>
          <div style={{ fontSize: 15, color: "#94a3b8", fontWeight: 500 }}>
            {searchTerm || filter !== "ALL" ? "Try adjusting your filters" : "No files are available for download yet"}
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))", gap: 20 }}>
          {filteredFiles.map((file, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 18, border: "1.5px solid #e8edf4", padding: "24px", transition: "all 0.25s", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(29,78,216,0.15)"; e.currentTarget.style.borderColor = "#60a5fa"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.borderColor = "#e8edf4"; }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
                <div style={{ fontSize: 36, flexShrink: 0 }}>📄</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 8 }}>
                    {file.fileName}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ padding: "4px 10px", borderRadius: 20, background: "#f0f9ff", border: "1px solid #bae6fd", color: "#0369a1", fontSize: 11, fontWeight: 700 }}>
                      {file.category || "General"}
                    </span>
                    <span style={{ padding: "4px 10px", borderRadius: 20, background: file.isPublic ? "#ecfeff" : "#fef3c7", border: `1px solid ${file.isPublic ? "#a5f3fc" : "#fde68a"}`, color: file.isPublic ? "#0891b2" : "#92400e", fontSize: 11, fontWeight: 700 }}>
                      {file.isPublic ? "🌐 Public" : "🔒 Private"}
                    </span>
                  </div>
                </div>
              </div>

              {file.description && (
                <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6, marginBottom: 16, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                  {file.description}
                </p>
              )}

              <div style={{ padding: "12px", borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 14 }}>{file.uploaderRole === "FACULTY" ? "🎓" : "📚"}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{file.uploaderName}</span>
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 500 }}>
                  {file.uploaderRole} • {file.fileSize ? (file.fileSize / 1024).toFixed(1) + " KB" : "—"}
                </div>
                {/* FIX #3 – show SHA-256 hash so users can see integrity reference */}
                {file.fileHash && (
                  <div style={{ marginTop: 6, fontSize: 10, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", background: "#ecfdf5", padding: "3px 8px", borderRadius: 6, border: "1px solid #6ee7b7", display: "inline-block" }} title={file.fileHash}>
                    SHA-256: {file.fileHash.substring(0, 12)}...
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#1d4ed8" }}>{file.accessCount || 0}</div>
                  <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600 }}>Downloads</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#7e22ce" }}>{file.reputationThreshold?.toFixed(1) || "0.0"}</div>
                  <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600 }}>Min Rep</div>
                </div>
              </div>

              <button
                onClick={() => handleDownload(file.fileName)}
                disabled={studentData?.reputationScore < file.reputationThreshold}
                style={{
                  width: "100%", padding: "12px", borderRadius: 10, border: "none",
                  background: studentData?.reputationScore < file.reputationThreshold ? "#e2e8f0" : "linear-gradient(135deg,#1d4ed8,#0e7490)",
                  color: "#fff", fontSize: 13, fontWeight: 700,
                  cursor: studentData?.reputationScore < file.reputationThreshold ? "not-allowed" : "pointer",
                  transition: "all 0.2s",
                  boxShadow: studentData?.reputationScore < file.reputationThreshold ? "none" : "0 2px 8px rgba(29,78,216,0.25)",
                }}
                onMouseEnter={e => { if (studentData?.reputationScore >= file.reputationThreshold) e.currentTarget.style.boxShadow = "0 4px 12px rgba(29,78,216,0.4)"; }}
                onMouseLeave={e => { if (studentData?.reputationScore >= file.reputationThreshold) e.currentTarget.style.boxShadow = "0 2px 8px rgba(29,78,216,0.25)"; }}
              >
                {studentData?.reputationScore < file.reputationThreshold
                  ? `🔒 Requires ${file.reputationThreshold} Rep`
                  : "📥 Download"}
              </button>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default MyDownloads;