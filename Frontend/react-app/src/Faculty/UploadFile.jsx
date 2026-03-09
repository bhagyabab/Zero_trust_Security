import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";

const UploadFile = () => {
  const navigate = useNavigate();
  const [facultyData, setFacultyData] = useState(null);
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({
    category: "Research",
    description: "",
    isPublic: true,
    reputationThreshold: 0.5,
  });
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // FIX #5 – capture upload result instead of just boolean
  const [uploadResult, setUploadResult] = useState(null);

  useEffect(() => {
    const user = sessionStorage.getItem("user");
    if (!user) { navigate("/login"); return; }
    setFacultyData(JSON.parse(user));
  }, [navigate]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) { setFile(selectedFile); setError(""); }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) { setError("Please select a file to upload"); return; }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("uploaderId", facultyData.id);
      formData.append("uploaderRole", "FACULTY");
      formData.append("uploaderName", facultyData.username);
      formData.append("uploaderEmail", facultyData.email);
      formData.append("secretKey", "zerotrust2025");
      formData.append("category", form.category);
      formData.append("description", form.description);
      formData.append("isPublic", form.isPublic);
      formData.append("reputationThreshold", form.reputationThreshold);

      const res = await axios.post(`${BASE}/api/data/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // FIX #5 – store full response data (fileHash, merkleRootHash, category)
      setUploadResult({
        fileHash:       res.data.fileHash       || null,
        merkleRootHash: res.data.merkleRootHash || null,
        category:       res.data.category       || form.category,
        behaviorRecorded: res.data.behaviorRecorded || false,
      });

      setTimeout(() => navigate("/faculty/my-files"), 6000);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // FIX #5 – Success screen shows real Merkle root hash
  if (uploadResult) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "70vh", fontFamily: "'Plus Jakarta Sans', sans-serif", padding: "32px" }}>
        <div style={{ maxWidth: 600, width: "100%", textAlign: "center", background: "#fff", borderRadius: 24, padding: "52px 48px", boxShadow: "0 10px 40px rgba(6,95,70,0.15)", border: "1.5px solid #6ee7b7" }}>
          <div style={{ width: 80, height: 80, margin: "0 auto 24px", borderRadius: "50%", background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, boxShadow: "0 8px 24px rgba(6,95,70,0.25)" }}>
            ✅
          </div>
          <h2 style={{ fontSize: 32, fontWeight: 900, color: "#065f46", marginBottom: 12, letterSpacing: -0.5 }}>Upload Successful!</h2>
          <p style={{ fontSize: 15, fontWeight: 600, color: "#64748b", lineHeight: 1.8, marginBottom: 24 }}>
            Your file has been encrypted with AES-256 and securely uploaded to AWS S3.
          </p>

          {/* Status badge */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 20px", background: "linear-gradient(135deg,#fffbeb,#fef3c7)", borderRadius: 20, border: "1.5px solid #fde68a", marginBottom: 28 }}>
            <span style={{ fontSize: 16 }}>⏳</span>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#92400e", letterSpacing: 0.5 }}>STATUS: PENDING APPROVAL</span>
          </div>

          {/* FIX #5 – Real SHA-256 and Merkle root display */}
          <div style={{ padding: "20px 24px", background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", borderRadius: 16, border: "1.5px solid #6ee7b7", textAlign: "left", marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", marginBottom: 14 }}>
              🔐 SECURITY APPLIED
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#059669", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a", flexShrink: 0 }} />
                AES-256 encryption enabled
              </div>

              {/* SHA-256 file hash */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#059669", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a", flexShrink: 0 }} />
                  SHA-256 integrity hash generated
                </div>
                {uploadResult.fileHash && (
                  <div style={{ marginLeft: 14, padding: "6px 10px", background: "#d1fae5", borderRadius: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#064e3b", wordBreak: "break-all", border: "1px solid #6ee7b7" }}>
                    {uploadResult.fileHash}
                  </div>
                )}
              </div>

              {/* FIX #5 – Merkle Root Hash */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "#059669", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a", flexShrink: 0 }} />
                  Merkle tree updated: <strong>{uploadResult.category}</strong>
                </div>
                {uploadResult.merkleRootHash ? (
                  <div style={{ marginLeft: 14, padding: "6px 10px", background: "#d1fae5", borderRadius: 8, fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#064e3b", wordBreak: "break-all", border: "1px solid #6ee7b7" }}>
                    <span style={{ color: "#059669", fontWeight: 700 }}>Root: </span>{uploadResult.merkleRootHash}
                  </div>
                ) : (
                  <div style={{ marginLeft: 14, fontSize: 11, color: "#6b7280", fontStyle: "italic" }}>
                    (First file in category — root = file hash)
                  </div>
                )}
              </div>

              {/* Smart contract behavior */}
              {uploadResult.behaviorRecorded && (
                <div style={{ fontSize: 12, fontWeight: 600, color: "#059669", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a", flexShrink: 0 }} />
                  Smart Contract: FILE_UPLOAD_SUCCESS → +ve behavior recorded
                </div>
              )}
            </div>
          </div>

          <p style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>
            Redirecting to My Files in a few seconds...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1100, margin: "0 auto", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* PAGE HEADER */}
      <div style={{ marginBottom: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <div style={{ width: 4, height: 28, background: "linear-gradient(180deg,#6ee7b7,#34d399)", borderRadius: 4 }} />
          <span style={{ fontSize: 11, letterSpacing: 3, color: "#065f46", fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>FILE MANAGEMENT</span>
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", letterSpacing: -1.2, lineHeight: 1 }}>Upload New File</h1>
        <p style={{ fontSize: 15, color: "#64748b", marginTop: 8, fontWeight: 500 }}>
          Files are automatically encrypted with AES-256 and stored securely on AWS S3
        </p>
      </div>

      {/* UPLOAD FORM */}
      <form onSubmit={handleUpload} style={{ background: "#fff", borderRadius: 22, padding: "40px", border: "1px solid #e8edf4", boxShadow: "0 4px 20px rgba(0,0,0,0.07)" }}>

        {/* File Picker */}
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 12, letterSpacing: 0.5 }}>
            SELECT FILE *
          </label>
          <div style={{ border: "2px dashed #cbd5e1", borderRadius: 18, padding: "40px", textAlign: "center", background: file ? "linear-gradient(135deg,#ecfdf5,#d1fae5)" : "#f8fafc", transition: "all 0.25s", cursor: "pointer", borderColor: file ? "#6ee7b7" : "#cbd5e1" }}
            onClick={() => document.getElementById("fileInput").click()}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.style.borderColor = "#6ee7b7"; e.currentTarget.style.background = "linear-gradient(135deg,#ecfdf5,#d1fae5)"; }}
            onDragLeave={(e) => { e.currentTarget.style.borderColor = "#cbd5e1"; e.currentTarget.style.background = "#f8fafc"; }}
            onMouseEnter={(e) => { if (!file) { e.currentTarget.style.background = "#f1f5f9"; e.currentTarget.style.borderColor = "#94a3b8"; }}}
            onMouseLeave={(e) => { if (!file) { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#cbd5e1"; }}}
          >
            <input id="fileInput" type="file" onChange={handleFileChange} style={{ display: "none" }} />
            <div style={{ fontSize: 56, marginBottom: 16 }}>{file ? "📄" : "📁"}</div>
            {file ? (
              <>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#065f46", marginBottom: 8 }}>{file.name}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#16a34a", fontFamily: "'JetBrains Mono', monospace" }}>
                  {(file.size / 1024).toFixed(2)} KB
                </div>
                <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "#ecfdf5", borderRadius: 20, border: "1px solid #6ee7b7" }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#16a34a", animation: "pulse 2s infinite" }} />
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#065f46" }}>READY TO UPLOAD</span>
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>Click to select or drag & drop file here</div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8", fontFamily: "'JetBrains Mono', monospace" }}>
                  Supported: PDF, DOCX, ZIP, CSV, TXT, XLS (Max 100MB)
                </div>
              </>
            )}
          </div>
        </div>

        {/* Category */}
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 12, letterSpacing: 0.5 }}>CATEGORY *</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            style={{ width: "100%", padding: "14px 18px", borderRadius: 12, border: "1.5px solid #e2e8f0", fontSize: 15, fontWeight: 600, background: "#fff", color: "#0f172a", outline: "none", cursor: "pointer", transition: "all 0.2s" }}
            onFocus={(e) => e.currentTarget.style.borderColor = "#6ee7b7"}
            onBlur={(e) => e.currentTarget.style.borderColor = "#e2e8f0"}
          >
            <option value="Research">📚 Research Papers</option>
            <option value="Academic">🎓 Academic Materials</option>
            <option value="Projects">💼 Project Files</option>
            <option value="General">📁 General Documents</option>
          </select>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 12, letterSpacing: 0.5 }}>DESCRIPTION</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Add a brief description of the file contents and purpose..."
            rows={4}
            style={{ width: "100%", padding: "14px 18px", borderRadius: 12, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 500, background: "#fff", color: "#0f172a", outline: "none", resize: "vertical", transition: "all 0.2s", lineHeight: 1.6 }}
            onFocus={(e) => e.currentTarget.style.borderColor = "#6ee7b7"}
            onBlur={(e) => e.currentTarget.style.borderColor = "#e2e8f0"}
          />
        </div>

        {/* Visibility */}
        <div style={{ marginBottom: 28 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 12, letterSpacing: 0.5 }}>VISIBILITY SETTINGS</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {[
              { value: true,  label: "Public Access",  desc: "Visible to all users",    icon: "🌐", color: "#0e7490", bg: "#ecfeff", border: "#a5f3fc" },
              { value: false, label: "Private Access", desc: "Restricted visibility",   icon: "🔒", color: "#92400e", bg: "#fffbeb", border: "#fde68a" },
            ].map((opt) => (
              <button key={String(opt.value)} type="button"
                onClick={() => setForm({ ...form, isPublic: opt.value })}
                style={{ padding: "20px", borderRadius: 14, cursor: "pointer", border: `2px solid ${form.isPublic === opt.value ? opt.border : "#e2e8f0"}`, background: form.isPublic === opt.value ? opt.bg : "#f8fafc", transition: "all 0.2s", position: "relative" }}>
                {form.isPublic === opt.value && (
                  <div style={{ position: "absolute", top: 8, right: 8, width: 20, height: 20, borderRadius: "50%", background: opt.color, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 10, fontWeight: 900 }}>✓</div>
                )}
                <div style={{ fontSize: 28, marginBottom: 12 }}>{opt.icon}</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: form.isPublic === opt.value ? opt.color : "#64748b", marginBottom: 6 }}>{opt.label}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: form.isPublic === opt.value ? opt.color : "#94a3b8" }}>{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Reputation Threshold */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", letterSpacing: 0.5 }}>REPUTATION THRESHOLD</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", borderRadius: 20, border: "1px solid #6ee7b7" }}>
              <span style={{ fontSize: 20, fontWeight: 900, color: "#065f46" }}>{form.reputationThreshold.toFixed(1)}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#059669" }}>/ 5.0</span>
            </div>
          </div>
          <input type="range" min="0" max="5" step="0.1" value={form.reputationThreshold}
            onChange={(e) => setForm({ ...form, reputationThreshold: parseFloat(e.target.value) })}
            style={{ width: "100%", height: 10, borderRadius: 5, outline: "none", appearance: "none", background: `linear-gradient(to right, #065f46 0%, #16a34a ${(form.reputationThreshold / 5) * 100}%, #e2e8f0 ${(form.reputationThreshold / 5) * 100}%, #e2e8f0 100%)`, cursor: "pointer" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <span key={n} style={{ fontSize: 11, fontWeight: 700, color: n <= form.reputationThreshold ? "#065f46" : "#cbd5e1", fontFamily: "'JetBrains Mono', monospace" }}>{n}</span>
            ))}
          </div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#64748b", marginTop: 12 }}>
            Students need <strong style={{ color: "#065f46" }}>{form.reputationThreshold.toFixed(1)}+</strong> reputation to download this file
          </p>
        </div>

        {/* Security Info Box */}
        <div style={{ marginBottom: 28, padding: "20px 24px", background: "linear-gradient(135deg,#ecfeff,#cffafe)", borderRadius: 16, border: "1.5px solid #a5f3fc" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span style={{ fontSize: 20 }}>🔐</span>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#0e7490", letterSpacing: 1 }}>SECURITY FEATURES</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {["AES-256 encryption", "SHA-256 hashing", "Merkle tree verification", "Admin approval required"].map(f => (
              <div key={f} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#0891b2" }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: "#0891b2" }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ marginBottom: 24, padding: "16px 20px", borderRadius: 14, background: "#fef2f2", border: "1.5px solid #fecaca", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20 }}>⚠️</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: "#dc2626", flex: 1 }}>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button type="submit" disabled={uploading || !file}
          style={{ width: "100%", padding: "18px", borderRadius: 14, border: "none", background: uploading || !file ? "#e2e8f0" : "linear-gradient(135deg,#064e3b,#065f46,#059669)", color: "#fff", fontSize: 15, fontWeight: 800, letterSpacing: 1.5, cursor: uploading || !file ? "not-allowed" : "pointer", boxShadow: uploading || !file ? "none" : "0 6px 20px rgba(6,95,70,0.4)", transition: "all 0.2s" }}
          onMouseEnter={(e) => { if (!uploading && file) e.currentTarget.style.boxShadow = "0 8px 28px rgba(6,95,70,0.5)"; }}
          onMouseLeave={(e) => { if (!uploading && file) e.currentTarget.style.boxShadow = "0 6px 20px rgba(6,95,70,0.4)"; }}
        >
          {uploading ? (
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <span style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
              ENCRYPTING & UPLOADING...
            </span>
          ) : "⬆️ UPLOAD FILE"}
        </button>
      </form>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        input[type="range"]::-webkit-slider-thumb { appearance: none; width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(135deg,#065f46,#16a34a); cursor: pointer; box-shadow: 0 2px 8px rgba(6,95,70,0.4); transition: all 0.2s; }
        input[type="range"]::-webkit-slider-thumb:hover { transform: scale(1.15); }
        input[type="range"]::-moz-range-thumb { width: 22px; height: 22px; border-radius: 50%; background: linear-gradient(135deg,#065f46,#16a34a); cursor: pointer; border: none; box-shadow: 0 2px 8px rgba(6,95,70,0.4); }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        button:active { transform: scale(0.98) !important; }
      `}</style>
    </div>
  );
};

export default UploadFile;