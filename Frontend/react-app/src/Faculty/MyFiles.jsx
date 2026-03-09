import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const MyFiles = () => {
  const navigate = useNavigate();
  const [facultyData, setFacultyData] = useState(null);
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingFile, setEditingFile] = useState(null);
  const [editForm, setEditForm] = useState({ isPublic: true, reputationThreshold: 0.5 });

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { navigate("/login"); return; }
    
    const faculty = JSON.parse(user);
    setFacultyData(faculty);
    loadFiles(faculty.id);
  }, [navigate]);

  const loadFiles = async (facultyId) => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE}/api/faculty/my-uploads/${facultyId}`);
      setFiles(res.data);
      setFilteredFiles(res.data);
    } catch (err) {
      console.error("Error loading files:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = files;

    // Filter by status
    if (filter !== "ALL") {
      result = result.filter(f => f.status === filter);
    }

    // Search by filename or description
    if (searchTerm) {
      result = result.filter(f => 
        f.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredFiles(result);
  }, [filter, searchTerm, files]);

  const handleDelete = async (fileName) => {
    if (!window.confirm(`Are you sure you want to delete "${fileName}"?`)) return;

    try {
      await axios.delete(`${BASE}/api/data/delete/${fileName}`);
      setFiles(files.filter(f => f.fileName !== fileName));
      alert("File deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete file");
    }
  };

  const handleEdit = (file) => {
    setEditingFile(file);
    setEditForm({
      isPublic: file.isPublic,
      reputationThreshold: file.reputationThreshold,
    });
  };

  const handleSaveEdit = async () => {
    try {
      await axios.put(`${BASE}/api/faculty/update-file-settings/${editingFile.fileName}`, editForm);
      
      // Update local state
      setFiles(files.map(f => 
        f.fileName === editingFile.fileName 
          ? { ...f, isPublic: editForm.isPublic, reputationThreshold: editForm.reputationThreshold }
          : f
      ));
      
      setEditingFile(null);
      alert("File settings updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update settings");
    }
  };

  const statusBadge = (status) => {
    const map = {
      PENDING:  { c: "#92400e", bg: "#fffbeb", border: "#fcd34d", icon: "⏳" },
      APPROVED: { c: "#065f46", bg: "#ecfdf5", border: "#6ee7b7", icon: "✅" },
      REJECTED: { c: "#dc2626", bg: "#fef2f2", border: "#fecaca", icon: "❌" },
    };
    const s = map[status] || { c: "#475569", bg: "#f1f5f9", border: "#e2e8f0", icon: "❓" };
    return (
      <span style={{ 
        padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, 
        background: s.bg, color: s.c, border: `1px solid ${s.border}`,
        display: "inline-flex", alignItems: "center", gap: 6,
      }}>
        {s.icon} {status}
      </span>
    );
  };

  const categoryBadge = (category) => {
    const colors = {
      Research: { bg: "#ecfdf5", border: "#6ee7b7", color: "#065f46" },
      Academic: { bg: "#f0f9ff", border: "#7dd3fc", color: "#0369a1" },
      Projects: { bg: "#fef3c7", border: "#fde68a", color: "#92400e" },
      General: { bg: "#f5f3ff", border: "#ddd6fe", color: "#5b21b6" },
    };
    const c = colors[category] || colors.General;
    return (
      <span style={{ 
        padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
        background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      }}>
        {category}
      </span>
    );
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", gap: 20 }}>
        <div style={{ width: 52, height: 52, borderRadius: "50%", border: "4px solid #e2e8f0", borderTopColor: "#065f46", animation: "spin 0.75s linear infinite" }} />
        <span style={{ fontSize: 14, fontWeight: 600, color: "#64748b", letterSpacing: 2 }}>LOADING FILES...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const stats = {
    total: files.length,
    approved: files.filter(f => f.status === "APPROVED").length,
    pending: files.filter(f => f.status === "PENDING").length,
    rejected: files.filter(f => f.status === "REJECTED").length,
  };

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1400, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* PAGE HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#6ee7b7,#34d399)", borderRadius: 4 }} />
          <span style={{ fontSize: 11, letterSpacing: 3, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>FILE MANAGEMENT</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>My Uploaded Files</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Manage all your uploaded files and track their approval status
        </p>
      </div>

      {/* STATS CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginBottom: 32 }}>
        {[
          { label: "Total Files", value: stats.total, icon: "📁", color: "#0369a1", bg: "#f0f9ff", border: "#7dd3fc" },
          { label: "Approved", value: stats.approved, icon: "✅", color: "#065f46", bg: "#ecfdf5", border: "#6ee7b7" },
          { label: "Pending", value: stats.pending, icon: "⏳", color: "#92400e", bg: "#fffbeb", border: "#fcd34d" },
          { label: "Rejected", value: stats.rejected, icon: "❌", color: "#dc2626", bg: "#fef2f2", border: "#fecaca" },
        ].map((stat, i) => (
          <div key={i} style={{ 
            padding: "24px", borderRadius: 18, background: stat.bg, border: `1.5px solid ${stat.border}`,
            display: "flex", alignItems: "center", gap: 16, transition: "transform 0.2s",
          }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}
          >
            <div style={{ fontSize: 36 }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 900, color: stat.color, lineHeight: 1 }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: stat.color, fontWeight: 600, marginTop: 4 }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* SEARCH & FILTER */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
        <input
          type="text"
          placeholder="🔍 Search files by name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ 
            flex: 1, padding: "12px 18px", borderRadius: 12, border: "1.5px solid #e2e8f0",
            fontSize: 14, fontWeight: 500, background: "#fff", outline: "none", transition: "all 0.2s",
          }}
          onFocus={e => { e.target.style.borderColor = "#6ee7b7"; e.target.style.boxShadow = "0 0 0 3px rgba(110,231,183,0.15)"; }}
          onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          {["ALL", "APPROVED", "PENDING", "REJECTED"].map((f) => (
            <button key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "10px 20px", borderRadius: 12, border: filter === f ? "1.5px solid #6ee7b7" : "1.5px solid #e2e8f0",
                background: filter === f ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "#fff",
                color: filter === f ? "#065f46" : "#64748b", fontSize: 13, fontWeight: 700,
                cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap",
              }}
              onMouseEnter={e => { if (filter !== f) e.currentTarget.style.borderColor = "#cbd5e1"; }}
              onMouseLeave={e => { if (filter !== f) e.currentTarget.style.borderColor = "#e2e8f0"; }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* FILES TABLE */}
      <div style={{ background: "#fff", borderRadius: 22, border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)", overflow: "hidden" }}>
        
        <div style={{ padding: "22px 28px", background: "linear-gradient(135deg,#064e3b,#065f46)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 3, color: "#6ee7b7", fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, marginBottom: 6 }}>YOUR UPLOADS</div>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>{filteredFiles.length} Files Found</h3>
          </div>
        </div>

        {filteredFiles.length === 0 ? (
          <div style={{ padding: "56px", textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>📂</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 8 }}>No Files Found</div>
            <div style={{ fontSize: 15, color: "#94a3b8", fontWeight: 500 }}>
              {searchTerm || filter !== "ALL" ? "Try adjusting your filters" : "Start by uploading your first file"}
            </div>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "2px solid #f1f5f9" }}>
                  {["File Name", "Category", "Size", "Status", "Visibility", "Downloads", "Uploaded", "Actions"].map((h) => (
                    <th key={h} style={{ padding: "14px 20px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file, i) => (
                  <tr key={i}
                    style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#f8fbff"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ fontSize: 24 }}>📄</span>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{file.fileName}</div>
                          {file.fileHash && (
                            <div style={{ fontSize: 10, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, marginTop: 2 }}>
                              Hash: {file.fileHash.substring(0, 16)}...
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      {categoryBadge(file.category || "General")}
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
                        {file.fileSize ? (file.fileSize / 1024).toFixed(1) + " KB" : "—"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      {statusBadge(file.status)}
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ 
                        padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                        background: file.isPublic ? "#ecfeff" : "#fef3c7",
                        color: file.isPublic ? "#0891b2" : "#92400e",
                        border: `1px solid ${file.isPublic ? "#a5f3fc" : "#fde68a"}`,
                      }}>
                        {file.isPublic ? "🌐 Public" : "🔒 Private"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ fontSize: 16, fontWeight: 800, color: "#065f46" }}>{file.accessCount || 0}</span>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: "#475569" }}>
                        {file.uploadedAt ? new Date(file.uploadedAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                      </span>
                    </td>
                    <td style={{ padding: "16px 20px" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => handleEdit(file)}
                          style={{ 
                            padding: "6px 12px", borderRadius: 8, border: "1px solid #e2e8f0",
                            background: "#f8fafc", color: "#0369a1", fontSize: 11, fontWeight: 700,
                            cursor: "pointer", transition: "all 0.2s",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#f0f9ff"; e.currentTarget.style.borderColor = "#7dd3fc"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(file.fileName)}
                          style={{ 
                            padding: "6px 12px", borderRadius: 8, border: "1px solid #fecaca",
                            background: "#fef2f2", color: "#dc2626", fontSize: 11, fontWeight: 700,
                            cursor: "pointer", transition: "all 0.2s",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = "#fee2e2"; e.currentTarget.style.borderColor = "#dc2626"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.borderColor = "#fecaca"; }}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EDIT MODAL */}
      {editingFile && (
        <div style={{ 
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
          background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 1000, padding: 24,
        }}
          onClick={() => setEditingFile(null)}
        >
          <div style={{ 
            background: "#fff", borderRadius: 24, padding: "32px", maxWidth: 500, width: "100%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          }}
            onClick={e => e.stopPropagation()}
          >
            <h3 style={{ fontSize: 24, fontWeight: 900, color: "#0f172a", marginBottom: 8 }}>Edit File Settings</h3>
            <p style={{ fontSize: 13, color: "#64748b", marginBottom: 24 }}>{editingFile.fileName}</p>

            {/* Visibility */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#0f172a", marginBottom: 12, letterSpacing: 0.5 }}>VISIBILITY</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[
                  { value: true, label: "Public", icon: "🌐", color: "#0891b2", bg: "#ecfeff", border: "#a5f3fc" },
                  { value: false, label: "Private", icon: "🔒", color: "#92400e", bg: "#fffbeb", border: "#fde68a" },
                ].map((opt) => (
                  <button key={opt.value} type="button"
                    onClick={() => setEditForm({ ...editForm, isPublic: opt.value })}
                    style={{
                      padding: "16px", borderRadius: 12, cursor: "pointer",
                      border: `2px solid ${editForm.isPublic === opt.value ? opt.border : "#e2e8f0"}`,
                      background: editForm.isPublic === opt.value ? opt.bg : "#f8fafc",
                      transition: "all 0.2s",
                    }}
                  >
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{opt.icon}</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: editForm.isPublic === opt.value ? opt.color : "#64748b" }}>{opt.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Reputation Threshold */}
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: "#0f172a", letterSpacing: 0.5 }}>REPUTATION THRESHOLD</label>
                <span style={{ fontSize: 16, fontWeight: 900, color: "#065f46" }}>{editForm.reputationThreshold.toFixed(1)}</span>
              </div>
              <input type="range" min="0" max="5" step="0.1" value={editForm.reputationThreshold}
                onChange={(e) => setEditForm({ ...editForm, reputationThreshold: parseFloat(e.target.value) })}
                style={{ width: "100%", height: 8, borderRadius: 4, outline: "none", appearance: "none", background: `linear-gradient(to right, #065f46 0%, #065f46 ${(editForm.reputationThreshold / 5) * 100}%, #e2e8f0 ${(editForm.reputationThreshold / 5) * 100}%, #e2e8f0 100%)`, cursor: "pointer" }}
              />
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setEditingFile(null)}
                style={{ 
                  flex: 1, padding: "12px", borderRadius: 12, border: "1.5px solid #e2e8f0",
                  background: "#f8fafc", color: "#64748b", fontSize: 14, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.2s",
                }}
              >
                Cancel
              </button>
              <button onClick={handleSaveEdit}
                style={{ 
                  flex: 1, padding: "12px", borderRadius: 12, border: "none",
                  background: "linear-gradient(135deg,#065f46,#059669)", color: "#fff", fontSize: 14, fontWeight: 700,
                  cursor: "pointer", boxShadow: "0 4px 16px rgba(6,95,70,0.35)", transition: "all 0.2s",
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        input[type="range"]::-webkit-slider-thumb { 
          appearance: none; width: 18px; height: 18px; border-radius: 50%; 
          background: #065f46; cursor: pointer; 
        }
        input[type="range"]::-moz-range-thumb { 
          width: 18px; height: 18px; border-radius: 50%; 
          background: #065f46; cursor: pointer; border: none; 
        }
      `}</style>
    </div>
  );
};

export default MyFiles;