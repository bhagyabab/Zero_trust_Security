import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const ManageFiles = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState("pending");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [allFiles, setAllFiles] = useState([]);
  const [toast, setToast] = useState(null);

  // FIX #1 – Smart contract feedback state
  const [scFeedback, setScFeedback] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Show smart-contract feedback banner then auto-dismiss
  const showSCFeedback = (uploaderRewarded, uploaderPenalized, uploaderName) => {
    if (uploaderRewarded) {
      setScFeedback({ type: "reward", msg: `Smart Contract: Uploader "${uploaderName}" rewarded with +ve behavior (FILE_APPROVED)` });
    } else if (uploaderPenalized) {
      setScFeedback({ type: "penalty", msg: `Smart Contract: Uploader "${uploaderName}" penalized with -ve behavior (FILE_REJECTED)` });
    }
    setTimeout(() => setScFeedback(null), 5000);
  };

  useEffect(() => {
    if (sessionStorage.getItem("role") !== "ADMIN") { navigate("/login"); return; }
    loadPending();
    loadAll();
  }, []);

  const loadPending = async () => {
    try { const res = await axios.get(BASE + "/api/admin/pending-files"); setPendingFiles(res.data); }
    catch (err) { console.error(err); }
  };

  const loadAll = async () => {
    try { const res = await axios.get(BASE + "/api/admin/all-files"); setAllFiles(res.data); }
    catch (err) { console.error(err); }
  };

  // FIX #1 – capture uploaderRewarded from response
  const approveFile = async (fileName, uploaderName) => {
    try {
      const res = await axios.post(`${BASE}/api/admin/approve-file/${encodeURIComponent(fileName)}`);
      showToast("File approved! ✓");
      showSCFeedback(res.data.uploaderRewarded, false, uploaderName);
      loadPending(); loadAll();
    } catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  // FIX #1 – capture uploaderPenalized from response
  const rejectFile = async (fileName, uploaderName) => {
    try {
      const res = await axios.post(`${BASE}/api/admin/reject-file/${encodeURIComponent(fileName)}`);
      showToast("File rejected.", "error");
      showSCFeedback(false, res.data.uploaderPenalized, uploaderName);
      loadPending(); loadAll();
    } catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const deleteFile = async (fileName) => {
    if (!window.confirm(`Delete "${fileName}" permanently?`)) return;
    try {
      await axios.delete(`${BASE}/api/admin/delete-file/${encodeURIComponent(fileName)}`);
      showToast("File deleted permanently.", "error");
      loadAll(); loadPending();
    } catch (err) { showToast(err.response?.data?.message || "Error", "error"); }
  };

  const statusBadge = (status) => {
    const map = {
      PENDING:  { color: "#92400e", bg: "#fffbeb", border: "#fcd34d" },
      APPROVED: { color: "#065f46", bg: "#ecfdf5", border: "#6ee7b7" },
      REJECTED: { color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
    };
    const s = map[status] || { color: "#64748b", bg: "#f1f5f9", border: "#e2e8f0" };
    return { padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, background: s.bg, color: s.color, border: `1px solid ${s.border}` };
  };

  const FileTable = ({ files, isPending }) => (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ background: "linear-gradient(135deg,#f8fafc,#f0f9ff)" }}>
          {["File Name", "Uploader", "Role", "Category", "Size", "SHA-256 Hash", "Uploaded", "Status", "Actions"].map((h) => (
            <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, borderBottom: "2px solid #e2e8f0", whiteSpace: "nowrap" }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {files.length === 0 ? (
          <tr>
            <td colSpan={9} style={{ padding: "52px", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>
                {isPending ? "No Pending Files" : "No Files Found"}
              </div>
              <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>
                {isPending ? "All files have been reviewed." : "No files have been uploaded yet."}
              </div>
            </td>
          </tr>
        ) : files.map((f) => (
          <tr key={f.id}
            style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#fafbff"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <td style={{ padding: "13px 16px", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>📄 {f.fileName}</span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              <span style={{ fontSize: 13, color: "#334155", fontWeight: 600 }}>{f.uploaderName}</span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              <span style={{ padding: "4px 10px", borderRadius: 20, background: f.uploaderRole === "FACULTY" ? "#ecfdf5" : "#ecfeff", color: f.uploaderRole === "FACULTY" ? "#065f46" : "#0e7490", fontSize: 11, fontWeight: 800, border: `1px solid ${f.uploaderRole === "FACULTY" ? "#6ee7b7" : "#a5f3fc"}` }}>
                {f.uploaderRole}
              </span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              <span style={{ fontSize: 13, color: "#334155", fontWeight: 500 }}>{f.category || "—"}</span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              <span style={{ fontSize: 12, color: "#64748b", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, whiteSpace: "nowrap" }}>
                {f.fileSize ? (f.fileSize / 1024).toFixed(1) + " KB" : "—"}
              </span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              {f.fileHash ? (
                <span style={{ fontSize: 10, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, background: "#ecfdf5", padding: "3px 8px", borderRadius: 6, border: "1px solid #6ee7b7" }} title={f.fileHash}>
                  {f.fileHash.substring(0, 10)}...
                </span>
              ) : <span style={{ fontSize: 12, color: "#cbd5e1" }}>—</span>}
            </td>
            <td style={{ padding: "13px 16px" }}>
              <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500, whiteSpace: "nowrap" }}>
                {f.uploadedAt ? new Date(f.uploadedAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—"}
              </span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              <span style={statusBadge(f.status)}>{f.status}</span>
            </td>
            <td style={{ padding: "13px 16px" }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
                {(isPending || f.status === "PENDING") && (
                  <button onClick={() => approveFile(f.fileName, f.uploaderName)}
                    style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#065f46,#0e7490)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 2px 6px rgba(6,95,70,0.3)", transition: "all 0.2s" }}
                    onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                    onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                    ✓ Approve
                  </button>
                )}
                {(isPending || f.status === "PENDING") && (
                  <button onClick={() => rejectFile(f.fileName, f.uploaderName)}
                    style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                    ✗ Reject
                  </button>
                )}
                <button onClick={() => deleteFile(f.fileName)}
                  style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                  🗑
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1300, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", top: 120, right: 24, zIndex: 999, padding: "14px 22px", borderRadius: 12, background: toast.type === "success" ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "linear-gradient(135deg,#fef2f2,#fee2e2)", border: `1.5px solid ${toast.type === "success" ? "#6ee7b7" : "#fecaca"}`, color: toast.type === "success" ? "#065f46" : "#dc2626", fontSize: 14, fontWeight: 700, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 18 }}>{toast.type === "success" ? "✅" : "❌"}</span> {toast.msg}
        </div>
      )}

      {/* FIX #1 – Smart Contract Feedback Banner */}
      {scFeedback && (
        <div style={{
          position: "fixed", top: toast ? 168 : 120, right: 24, zIndex: 998,
          padding: "14px 22px", borderRadius: 12, maxWidth: 420,
          background: scFeedback.type === "reward"
            ? "linear-gradient(135deg,#eff6ff,#dbeafe)"
            : "linear-gradient(135deg,#fef3c7,#fde68a)",
          border: `1.5px solid ${scFeedback.type === "reward" ? "#93c5fd" : "#f59e0b"}`,
          color: scFeedback.type === "reward" ? "#1d4ed8" : "#92400e",
          fontSize: 12, fontWeight: 700,
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
          display: "flex", alignItems: "flex-start", gap: 10,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>{scFeedback.type === "reward" ? "⛓️" : "⚖️"}</span>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 1.5, marginBottom: 4, opacity: 0.7 }}>SMART CONTRACT EVENT</div>
            {scFeedback.msg}
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#4c1d95", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, marginBottom: 6 }}>FILE MANAGEMENT</div>
          <h1 style={{ fontSize: 34, fontWeight: 900, color: "#0f172a", letterSpacing: -1 }}>Manage Files</h1>
          <p style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>Approve, reject and manage uploaded files with SHA-256 hash verification</p>
        </div>
        <button onClick={() => { loadPending(); loadAll(); }}
          style={{ padding: "10px 22px", borderRadius: 10, border: "1.5px solid #c4b5fd", background: "#f5f3ff", color: "#4c1d95", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          ↻ Refresh
        </button>
      </div>

      {/* Stats Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Pending",   value: pendingFiles.length,                                  grad: "linear-gradient(135deg,#92400e,#b45309)", shadow: "rgba(146,64,14,0.25)" },
          { label: "Total",     value: allFiles.length,                                      grad: "linear-gradient(135deg,#4c1d95,#7c3aed)", shadow: "rgba(76,29,149,0.25)" },
          { label: "Approved",  value: allFiles.filter(f => f.status === "APPROVED").length, grad: "linear-gradient(135deg,#065f46,#059669)", shadow: "rgba(6,95,70,0.25)" },
          { label: "Rejected",  value: allFiles.filter(f => f.status === "REJECTED").length, grad: "linear-gradient(135deg,#b91c1c,#dc2626)", shadow: "rgba(185,28,28,0.25)" },
        ].map((s, i) => (
          <div key={i} style={{ background: s.grad, borderRadius: 16, padding: "20px 24px", boxShadow: `0 6px 20px ${s.shadow}`, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: 1.5, color: "rgba(255,255,255,0.75)", fontWeight: 600, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontSize: 38, fontWeight: 900 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, marginBottom: 24, background: "#fff", padding: 5, borderRadius: 14, width: "fit-content", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" }}>
        {[
          { key: "pending", label: "Pending Files", icon: "⏳", count: pendingFiles.length, grad: "linear-gradient(135deg,#92400e,#b45309)" },
          { key: "all",     label: "All Files",     icon: "🗂",  count: allFiles.length,    grad: "linear-gradient(135deg,#4c1d95,#7c3aed)" },
        ].map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ padding: "9px 22px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: tab === t.key ? t.grad : "transparent", color: tab === t.key ? "#fff" : "#64748b", boxShadow: tab === t.key ? "0 4px 12px rgba(0,0,0,0.15)" : "none", transition: "all 0.22s", display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 15 }}>{t.icon}</span>
            {t.label}
            <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: tab === t.key ? "rgba(255,255,255,0.25)" : "#f1f5f9", color: tab === t.key ? "#fff" : "#64748b" }}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", overflow: "auto" }}>
        {tab === "pending" && <FileTable files={pendingFiles} isPending={true} />}
        {tab === "all"     && <FileTable files={allFiles}     isPending={false} />}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        button:active { transform: scale(0.97) !important; }
      `}</style>
    </div>
  );
};

export default ManageFiles;