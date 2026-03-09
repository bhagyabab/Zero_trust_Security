import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const BrowseFiles = () => {
  const navigate = useNavigate();
  const [facultyData, setFacultyData] = useState(null);
  const [files, setFiles] = useState([]);
  const [filteredFiles, setFilteredFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { navigate("/login"); return; }
    
    const faculty = JSON.parse(user);
    setFacultyData(faculty);
    loadFiles();
  }, [navigate]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE}/api/data/search`, {
        params: { keyword: "", category: "", uploaderRole: "" }
      });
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

    // Filter by category
    if (categoryFilter !== "ALL") {
      result = result.filter(f => f.category === categoryFilter);
    }

    // Filter by uploader role
    if (roleFilter !== "ALL") {
      result = result.filter(f => f.uploaderRole === roleFilter);
    }

    // Search by filename or description
    if (searchTerm) {
      result = result.filter(f => 
        f.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (f.uploaderName && f.uploaderName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredFiles(result);
  }, [searchTerm, categoryFilter, roleFilter, files]);

  const handleDownload = async (fileName) => {
    try {
      const response = await axios.get(`${BASE}/api/data/download/${fileName}`, {
        headers: {
          userId: facultyData.id,
          userRole: "FACULTY",
          userName: facultyData.username,
        },
        responseType: "blob",
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();

      alert("File downloaded successfully!");
      loadFiles(); // Refresh to update download count
    } catch (err) {
      alert(err.response?.data?.message || "Failed to download file");
    }
  };

  const handleViewDetails = async (file) => {
    try {
      const res = await axios.get(`${BASE}/api/data/access-stats/${file.fileName}`);
      setSelectedFile({ ...file, stats: res.data });
    } catch (err) {
      setSelectedFile(file);
    }
  };

  const categoryBadge = (category) => {
    const colors = {
      Research: { bg: "#ecfdf5", border: "#6ee7b7", color: "#065f46", icon: "📚" },
      Academic: { bg: "#f0f9ff", border: "#7dd3fc", color: "#0369a1", icon: "🎓" },
      Projects: { bg: "#fef3c7", border: "#fde68a", color: "#92400e", icon: "💼" },
      General: { bg: "#f5f3ff", border: "#ddd6fe", color: "#5b21b6", icon: "📁" },
    };
    const c = colors[category] || colors.General;
    return (
      <span style={{ 
        padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700,
        background: c.bg, color: c.color, border: `1px solid ${c.border}`,
        display: "inline-flex", alignItems: "center", gap: 4,
      }}>
        {c.icon} {category}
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

  const categories = ["ALL", ...new Set(files.map(f => f.category).filter(Boolean))];

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1400, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* PAGE HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#6ee7b7,#34d399)", borderRadius: 4 }} />
          <span style={{ fontSize: 11, letterSpacing: 3, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>FILE REPOSITORY</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Browse All Files</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Explore and download approved files from faculty and students
        </p>
      </div>

      {/* SEARCH & FILTERS */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 }}>
        
        {/* Search Bar */}
        <input
          type="text"
          placeholder="🔍 Search files by name, description, or uploader..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ 
            width: "100%", padding: "14px 20px", borderRadius: 12, border: "1.5px solid #e2e8f0",
            fontSize: 15, fontWeight: 500, background: "#fff", outline: "none", transition: "all 0.2s",
          }}
          onFocus={e => { e.target.style.borderColor = "#6ee7b7"; e.target.style.boxShadow = "0 0 0 3px rgba(110,231,183,0.15)"; }}
          onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; }}
        />

        {/* Category Filter */}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", letterSpacing: 0.5 }}>CATEGORY:</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {categories.map((cat) => (
              <button key={cat}
                onClick={() => setCategoryFilter(cat)}
                style={{
                  padding: "8px 16px", borderRadius: 10, border: categoryFilter === cat ? "1.5px solid #6ee7b7" : "1.5px solid #e2e8f0",
                  background: categoryFilter === cat ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "#fff",
                  color: categoryFilter === cat ? "#065f46" : "#64748b", fontSize: 12, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.2s",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Role Filter */}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", letterSpacing: 0.5 }}>UPLOADER:</span>
          <div style={{ display: "flex", gap: 8 }}>
            {["ALL", "FACULTY", "STUDENT"].map((role) => (
              <button key={role}
                onClick={() => setRoleFilter(role)}
                style={{
                  padding: "8px 16px", borderRadius: 10, border: roleFilter === role ? "1.5px solid #6ee7b7" : "1.5px solid #e2e8f0",
                  background: roleFilter === role ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "#fff",
                  color: roleFilter === role ? "#065f46" : "#64748b", fontSize: 12, fontWeight: 700,
                  cursor: "pointer", transition: "all 0.2s",
                }}
              >
                {role === "FACULTY" ? "🎓" : role === "STUDENT" ? "📚" : "🌐"} {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RESULTS COUNT */}
      <div style={{ 
        padding: "12px 20px", borderRadius: 12, background: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
        border: "1.5px solid #6ee7b7", marginBottom: 24,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: "#065f46" }}>
          📊 Found {filteredFiles.length} file{filteredFiles.length !== 1 ? "s" : ""}
        </span>
        <button onClick={loadFiles}
          style={{ 
            padding: "6px 14px", borderRadius: 8, border: "1px solid #6ee7b7",
            background: "#fff", color: "#065f46", fontSize: 12, fontWeight: 700,
            cursor: "pointer", transition: "all 0.2s",
          }}
        >
          ↻ Refresh
        </button>
      </div>

      {/* FILES GRID */}
      {filteredFiles.length === 0 ? (
        <div style={{ 
          padding: "80px 40px", textAlign: "center",
          background: "#fff", borderRadius: 22, border: "1px solid #e8edf4",
        }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>🔍</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#1e293b", marginBottom: 10 }}>No Files Found</div>
          <div style={{ fontSize: 15, color: "#94a3b8", fontWeight: 500 }}>
            Try adjusting your search or filters
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
          {filteredFiles.map((file, i) => (
            <div key={i} style={{
              background: "#fff", borderRadius: 18, border: "1.5px solid #e8edf4",
              padding: "24px", transition: "all 0.25s", cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
              onMouseEnter={e => { 
                e.currentTarget.style.transform = "translateY(-6px)"; 
                e.currentTarget.style.boxShadow = "0 12px 32px rgba(6,95,70,0.15)";
                e.currentTarget.style.borderColor = "#6ee7b7";
              }}
              onMouseLeave={e => { 
                e.currentTarget.style.transform = "none"; 
                e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)";
                e.currentTarget.style.borderColor = "#e8edf4";
              }}
              onClick={() => handleViewDetails(file)}
            >
              {/* File Icon & Name */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
                <div style={{ fontSize: 36, flexShrink: 0 }}>📄</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ 
                    fontSize: 16, fontWeight: 800, color: "#0f172a", 
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    marginBottom: 6,
                  }}>
                    {file.fileName}
                  </div>
                  {categoryBadge(file.category || "General")}
                </div>
              </div>

              {/* Description */}
              {file.description && (
                <p style={{ 
                  fontSize: 13, color: "#64748b", lineHeight: 1.6, marginBottom: 16,
                  overflow: "hidden", textOverflow: "ellipsis",
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                }}>
                  {file.description}
                </p>
              )}

              {/* Uploader Info */}
              <div style={{ 
                padding: "10px 12px", borderRadius: 10, background: "#f8fafc",
                border: "1px solid #e2e8f0", marginBottom: 16,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14 }}>{file.uploaderRole === "FACULTY" ? "🎓" : "📚"}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#0f172a" }}>{file.uploaderName}</span>
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace", fontWeight: 500 }}>
                  {file.uploaderRole} • {file.fileSize ? (file.fileSize / 1024).toFixed(1) + " KB" : "—"}
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#065f46" }}>{file.accessCount || 0}</div>
                  <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600 }}>Downloads</div>
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: "#0369a1" }}>{file.reputationThreshold?.toFixed(1) || "0.0"}</div>
                  <div style={{ fontSize: 10, color: "#64748b", fontWeight: 600 }}>Min Rep</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ 
                    padding: "4px 8px", borderRadius: 6,
                    background: file.isPublic ? "#ecfeff" : "#fef3c7",
                    border: `1px solid ${file.isPublic ? "#a5f3fc" : "#fde68a"}`,
                    fontSize: 10, fontWeight: 700,
                    color: file.isPublic ? "#0891b2" : "#92400e",
                    textAlign: "center",
                  }}>
                    {file.isPublic ? "🌐 PUBLIC" : "🔒 PRIVATE"}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDownload(file.fileName); }}
                  style={{
                    flex: 1, padding: "10px", borderRadius: 10, border: "none",
                    background: "linear-gradient(135deg,#065f46,#059669)",
                    color: "#fff", fontSize: 12, fontWeight: 700,
                    cursor: "pointer", transition: "all 0.2s",
                    boxShadow: "0 2px 8px rgba(6,95,70,0.25)",
                  }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 12px rgba(6,95,70,0.4)"}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(6,95,70,0.25)"}
                >
                  📥 Download
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); handleViewDetails(file); }}
                  style={{
                    padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e2e8f0",
                    background: "#fff", color: "#64748b", fontSize: 12, fontWeight: 700,
                    cursor: "pointer", transition: "all 0.2s",
                  }}
                >
                  ℹ️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FILE DETAILS MODAL */}
      {selectedFile && (
        <div style={{ 
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
          background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 1000, padding: 24,
        }}
          onClick={() => setSelectedFile(null)}
        >
          <div style={{ 
            background: "#fff", borderRadius: 24, padding: "32px", maxWidth: 600, width: "100%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)", maxHeight: "90vh", overflowY: "auto",
          }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 24 }}>
              <div style={{ fontSize: 48 }}>📄</div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 24, fontWeight: 900, color: "#0f172a", marginBottom: 8 }}>{selectedFile.fileName}</h3>
                {categoryBadge(selectedFile.category || "General")}
              </div>
            </div>

            {selectedFile.description && (
              <div style={{ 
                padding: "16px", borderRadius: 12, background: "#f8fafc", 
                border: "1px solid #e2e8f0", marginBottom: 20,
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: 0.5 }}>DESCRIPTION</div>
                <p style={{ fontSize: 14, color: "#1e293b", lineHeight: 1.7, margin: 0 }}>{selectedFile.description}</p>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
              <div style={{ padding: "14px", borderRadius: 12, background: "#ecfdf5", border: "1px solid #6ee7b7" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#065f46", marginBottom: 4 }}>UPLOADER</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#065f46" }}>{selectedFile.uploaderName}</div>
                <div style={{ fontSize: 11, color: "#059669", fontFamily: "'JetBrains Mono', monospace", marginTop: 2 }}>{selectedFile.uploaderRole}</div>
              </div>
              <div style={{ padding: "14px", borderRadius: 12, background: "#f0f9ff", border: "1px solid #7dd3fc" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#0369a1", marginBottom: 4 }}>FILE SIZE</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#0369a1" }}>
                  {selectedFile.fileSize ? (selectedFile.fileSize / 1024).toFixed(2) + " KB" : "—"}
                </div>
              </div>
              <div style={{ padding: "14px", borderRadius: 12, background: "#fffbeb", border: "1px solid #fcd34d" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#92400e", marginBottom: 4 }}>MIN REPUTATION</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#92400e" }}>{selectedFile.reputationThreshold?.toFixed(1) || "0.0"}</div>
              </div>
              <div style={{ padding: "14px", borderRadius: 12, background: "#fef2f2", border: "1px solid #fecaca" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#dc2626", marginBottom: 4 }}>DOWNLOADS</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#dc2626" }}>{selectedFile.accessCount || 0}</div>
              </div>
            </div>

            {selectedFile.fileHash && (
              <div style={{ 
                padding: "12px 16px", borderRadius: 10, background: "#f8fafc",
                border: "1px solid #e2e8f0", marginBottom: 20,
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", marginBottom: 6 }}>FILE HASH (SHA-256)</div>
                <div style={{ fontSize: 11, color: "#475569", fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, wordBreak: "break-all" }}>
                  {selectedFile.fileHash}
                </div>
              </div>
            )}

            <button
              onClick={() => { setSelectedFile(null); handleDownload(selectedFile.fileName); }}
              style={{
                width: "100%", padding: "14px", borderRadius: 12, border: "none",
                background: "linear-gradient(135deg,#065f46,#059669)",
                color: "#fff", fontSize: 14, fontWeight: 700,
                cursor: "pointer", boxShadow: "0 4px 16px rgba(6,95,70,0.35)",
                transition: "all 0.2s",
              }}
            >
              📥 Download File
            </button>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
};

export default BrowseFiles;