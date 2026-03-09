import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const StudentFiles = () => {
  const { studentData } = useOutletContext();
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);
  const [toast, setToast] = useState(null);

  // FIX #3 – integrity failure state
  const [integrityAlert, setIntegrityAlert] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => { loadFiles(); }, []);
  useEffect(() => { filterFiles(); }, [searchTerm, category, files]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE}/api/student/browse-files`);
      setFiles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterFiles = () => {
    let filtered = files;
    if (category !== "All") filtered = filtered.filter(f => f.category === category);
    if (searchTerm) filtered = filtered.filter(f =>
      f.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.uploaderName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredFiles(filtered);
  };

  // FIX #3 – handle 409 integrity failure and 403 not approved
  const handleDownload = async (fileName) => {
    setDownloading(fileName);
    setIntegrityAlert(null);

    try {
      const res = await axios.get(`${BASE}/api/data/download/${encodeURIComponent(fileName)}`, {
        headers: {
          userId: studentData?.id,
          userRole: "STUDENT",
          userName: studentData?.username,
        },
        responseType: "blob",
        validateStatus: (status) => status < 500,
      });

      // FIX #3 – 409 = integrity failure
      if (res.status === 409) {
        const text = await res.data.text();
        let message = "File integrity check failed! File may be tampered.";
        let penalized = false;
        try {
          const json = JSON.parse(text);
          message = json.message || message;
          penalized = json.uploaderPenalized || false;
        } catch (_) {}
        setIntegrityAlert({ fileName, message, uploaderPenalized: penalized });
        return;
      }

      // FIX #3 – 403 = not approved
      if (res.status === 403) {
        showToast("This file is not approved for download yet.", "error");
        return;
      }

      if (res.status !== 200) {
        showToast("Download failed. Try again.", "error");
        return;
      }

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();

      showToast("Download successful! ✓");
    } catch (err) {
      showToast(err.response?.data?.message || "Download failed", "error");
    } finally {
      setDownloading(null);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "70vh" }}>
      <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#1d4ed8", animation: "spin 0.75s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1300, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 120, right: 24, zIndex: 999, padding: "14px 22px", borderRadius: 12, background: toast.type === "success" ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#fef2f2,#fee2e2)", border: `1.5px solid ${toast.type === "success" ? "#6ee7b7" : "#fecaca"}`, color: toast.type === "success" ? "#065f46" : "#dc2626", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}>
          {toast.type === "success" ? "✅" : "❌"} {toast.msg}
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
              Integrity Check FAILED — Punishment Decision Triggered
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#b91c1c", marginBottom: 8, lineHeight: 1.6 }}>
              <strong>{integrityAlert.fileName}</strong>: {integrityAlert.message}
            </div>
            {integrityAlert.uploaderPenalized && (
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                padding: "6px 14px", borderRadius: 20,
                background: "#fef2f2", border: "1.5px solid #fca5a5",
                fontSize: 11, fontWeight: 700, color: "#dc2626",
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                ⚖️ Smart Contract: Uploader penalized (FILE_INTEGRITY_FAILED → NHi)
              </div>
            )}
          </div>
          <button onClick={() => setIntegrityAlert(null)}
            style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#b91c1c", flexShrink: 0 }}>
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#60a5fa,#3b82f6)", borderRadius: 4 }} />
          <span style={{ fontSize: 12, letterSpacing: 3, color: "#1d4ed8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>FILE DISCOVERY</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.5 }}>Browse Files</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>Explore and download approved files from faculty</p>
      </div>

      {/* Search & Filter */}
      <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
        <input type="text" placeholder="🔍 Search by file name or uploader..." value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 1, padding: "14px 20px", borderRadius: 12, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, background: "#fff", outline: "none" }}
          onFocus={(e) => e.currentTarget.style.borderColor = "#60a5fa"}
          onBlur={(e) => e.currentTarget.style.borderColor = "#e2e8f0"}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}
          style={{ padding: "14px 20px", borderRadius: 12, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, background: "#fff", outline: "none", cursor: "pointer", minWidth: 180 }}>
          <option value="All">All Categories</option>
          <option value="Research">Research</option>
          <option value="Academic">Academic</option>
          <option value="Projects">Projects</option>
          <option value="General">General</option>
        </select>
      </div>

      {filteredFiles.length === 0 ? (
        <div style={{ padding: "80px", textAlign: "center", background: "#fff", borderRadius: 22, border: "1px solid #e8edf4" }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>🔍</div>
          <h3 style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 10 }}>No Files Found</h3>
          <p style={{ fontSize: 14, color: "#94a3b8", fontWeight: 600 }}>Try adjusting your search or category filter</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {filteredFiles.map((file, i) => (
            <div key={i}
              style={{ background: "#fff", borderRadius: 18, padding: "24px", border: "1px solid #e8edf4", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)"; }}
            >
              <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#0f172a", marginBottom: 8, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={file.fileName}>
                {file.fileName}
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <span style={{ padding: "4px 10px", borderRadius: 20, background: "#eff6ff", border: "1px solid #bfdbfe", color: "#1d4ed8", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{file.category}</span>
                <span style={{ padding: "4px 10px", borderRadius: 20, background: file.uploaderRole === "FACULTY" ? "#ecfdf5" : "#ecfeff", border: `1px solid ${file.uploaderRole === "FACULTY" ? "#6ee7b7" : "#a5f3fc"}`, color: file.uploaderRole === "FACULTY" ? "#065f46" : "#0e7490", fontSize: 10, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{file.uploaderRole}</span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 4 }}>📤 {file.uploaderName}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", marginBottom: 6 }}>
                {file.fileSize ? (file.fileSize / 1024).toFixed(1) + " KB" : "—"}
              </div>

              {/* FIX #3 – show SHA-256 hash as integrity reference */}
              {file.fileHash && (
                <div style={{ fontSize: 10, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", background: "#ecfdf5", padding: "3px 8px", borderRadius: 6, border: "1px solid #6ee7b7", display: "inline-block", marginBottom: 12 }} title={file.fileHash}>
                  SHA-256: {file.fileHash.substring(0, 12)}...
                </div>
              )}

              <div style={{ marginBottom: 12 }} />

              {file.reputationThreshold > (studentData?.reputationScore || 0) ? (
                <div style={{ padding: "10px", borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", fontSize: 11, fontWeight: 700, color: "#dc2626", textAlign: "center" }}>
                  🔒 Need {file.reputationThreshold} reputation
                </div>
              ) : (
                <button onClick={() => handleDownload(file.fileName)} disabled={downloading === file.fileName}
                  style={{ width: "100%", padding: "10px", borderRadius: 10, border: "none", background: downloading === file.fileName ? "#cbd5e1" : "linear-gradient(135deg,#1d4ed8,#0e7490)", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", cursor: downloading === file.fileName ? "not-allowed" : "pointer", boxShadow: "0 2px 8px rgba(29,78,216,0.3)" }}>
                  {downloading === file.fileName ? "DOWNLOADING..." : "📥 DOWNLOAD"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentFiles;