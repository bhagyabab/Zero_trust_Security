import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE = "http://localhost:8080";
const FONT = "'Plus Jakarta Sans', sans-serif";
const MONO = "'JetBrains Mono', monospace";

const MerkleForest = () => {
  const navigate = useNavigate();
  const [forest, setForest] = useState(null);
  const [traversalStats, setTraversalStats] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyFile, setVerifyFile] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryTree, setCategoryTree] = useState(null);
  const [tab, setTab] = useState("forest");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("role") !== "ADMIN") { navigate("/login"); return; }
    loadForest();
    loadTraversalStats();
  }, []);

  const loadForest = async () => {
    setLoading(true);
    try { const res = await axios.get(BASE + "/api/data/merkle/forest"); setForest(res.data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const loadTraversalStats = async () => {
    try {
      const res = await axios.get(BASE + "/api/data/merkle/traversal-stats");
      setTraversalStats(res.data);
    }
    catch (err) { console.error(err); }
  };

  const loadCategoryTree = async (category) => {
    setSelectedCategory(category);
    try { const res = await axios.get(`${BASE}/api/data/merkle/tree/${encodeURIComponent(category)}`); setCategoryTree(res.data); }
    catch (err) { console.error(err); }
  };

  const verifyFileIntegrity = async () => {
    if (!verifyFile.trim()) return;
    try { const res = await axios.get(`${BASE}/api/data/merkle/verify/${encodeURIComponent(verifyFile)}`); setVerifyResult(res.data); }
    catch (err) { setVerifyResult({ isValid: false, message: err.response?.data?.message || "File not found" }); }
  };

  // Backend returns { categories: [...], totalFiles, totalTrees }
  // Each category item: { category, fileCount, rootHash, treeDepth, totalNodes }
  // FIX: read traversalStats.categories (not traversalStats.traversalStats)
  const categoryStats = traversalStats?.categories || [];

  const TH = ({ children }) => (
    <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, borderBottom: "2px solid #e2e8f0", background: "linear-gradient(135deg,#f8fafc,#f0f9ff)", whiteSpace: "nowrap" }}>
      {children}
    </th>
  );

  return (
    <div style={{ padding: "32px 40px", maxWidth: 1200, margin: "0 auto", fontFamily: FONT }}>

      {/* Header */}
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#065f46", fontFamily: MONO, fontWeight: 700, marginBottom: 6 }}>BLOCKCHAIN INTEGRITY</div>
          <h1 style={{ fontSize: 34, fontWeight: 900, color: "#0f172a", letterSpacing: -1 }}>🌲 Merkle Forest</h1>
          <p style={{ fontSize: 15, color: "#64748b", marginTop: 6, fontWeight: 500 }}>Real-time SHA-256 Merkle tree visualization and file integrity verification</p>
        </div>
        <button onClick={() => { loadForest(); loadTraversalStats(); }}
          style={{ padding: "10px 22px", borderRadius: 10, border: "1.5px solid #6ee7b7", background: "#ecfdf5", color: "#065f46", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
          ↻ Refresh
        </button>
      </div>

      {/* Summary Stats */}
      {forest && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: "Total Trees",  value: forest.totalTrees,     grad: "linear-gradient(135deg,#065f46,#059669)", shadow: "rgba(6,95,70,0.25)" },
            { label: "Total Files",  value: forest.totalFiles,     grad: "linear-gradient(135deg,#0e7490,#0284c7)", shadow: "rgba(14,116,144,0.25)" },
            { label: "Categories",  value: forest.forest?.length,  grad: "linear-gradient(135deg,#4c1d95,#7c3aed)", shadow: "rgba(76,29,149,0.25)" },
          ].map((s, i) => (
            <div key={i} style={{ background: s.grad, borderRadius: 16, padding: "20px 26px", boxShadow: `0 6px 20px ${s.shadow}`, color: "#fff" }}>
              <div style={{ fontSize: 11, letterSpacing: 1.5, color: "rgba(255,255,255,0.75)", fontWeight: 600, marginBottom: 6 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontSize: 38, fontWeight: 900 }}>{s.value ?? "—"}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0, marginBottom: 24, background: "#fff", padding: 5, borderRadius: 14, width: "fit-content", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" }}>
        {[
          { key: "forest", label: "Forest View",     icon: "🌲", grad: "linear-gradient(135deg,#065f46,#059669)" },
          { key: "stats",  label: "Traversal Stats", icon: "📊", grad: "linear-gradient(135deg,#0e7490,#0284c7)" },
          { key: "verify", label: "Verify File",     icon: "🔍", grad: "linear-gradient(135deg,#4c1d95,#7c3aed)" },
        ].map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ padding: "9px 20px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: tab === t.key ? t.grad : "transparent", color: tab === t.key ? "#fff" : "#64748b", boxShadow: tab === t.key ? "0 4px 12px rgba(0,0,0,0.15)" : "none", transition: "all 0.22s", display: "flex", alignItems: "center", gap: 7 }}>
            <span style={{ fontSize: 15 }}>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* ── FOREST VIEW ── */}
      {tab === "forest" && (
        <div style={{ display: "grid", gridTemplateColumns: selectedCategory ? "1fr 1fr" : "1fr", gap: 24 }}>
          <div>
            <p style={{ fontSize: 14, color: "#64748b", fontWeight: 500, marginBottom: 16 }}>Click on a category to view its Merkle tree structure</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
              {forest?.forest?.map((tree, i) => (
                <div key={i} onClick={() => loadCategoryTree(tree.category)}
                  style={{ background: selectedCategory === tree.category ? "#ecfdf5" : "#fff", border: `1.5px solid ${selectedCategory === tree.category ? "#6ee7b7" : "#e2e8f0"}`, borderRadius: 16, padding: "22px", cursor: "pointer", transition: "all 0.2s", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                  onMouseEnter={e => { if (selectedCategory !== tree.category) { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 10px 28px rgba(0,0,0,0.1)"; } }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 10, color: "#065f46", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, marginBottom: 4 }}>CATEGORY</div>
                      <div style={{ fontSize: 18, fontWeight: 900, color: "#1e293b" }}>{tree.category}</div>
                    </div>
                    <span style={{ padding: "5px 12px", background: "#ecfdf5", borderRadius: 20, fontSize: 12, fontWeight: 700, color: "#065f46", border: "1px solid #6ee7b7" }}>{tree.fileCount} files</span>
                  </div>

                  <div style={{ padding: "10px 12px", background: "#f8fafc", borderRadius: 9, marginBottom: 12 }}>
                    <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, marginBottom: 4 }}>ROOT HASH</div>
                    <div style={{ fontSize: 10, color: "#065f46", fontFamily: MONO, fontWeight: 600, wordBreak: "break-all" }}>{tree.rootHash || "—"}</div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {tree.files?.slice(0, 2).map((file, j) => (
                      <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "6px 10px", background: "#f8fafc", borderRadius: 7 }}>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 130 }}>📄 {file.fileName}</span>
                        <span style={{ fontSize: 10, color: "#94a3b8", fontFamily: MONO, fontWeight: 500 }}>{file.fileHash?.substring(0, 6)}...</span>
                      </div>
                    ))}
                    {tree.files?.length > 2 && <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, textAlign: "center", padding: "2px" }}>+{tree.files.length - 2} more</div>}
                  </div>
                </div>
              ))}
              {(!forest?.forest || forest.forest.length === 0) && (
                <div style={{ background: "#fff", borderRadius: 16, padding: "52px", textAlign: "center", gridColumn: "1/-1", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
                  <div style={{ fontSize: 48, marginBottom: 14 }}>🌲</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>No Merkle Trees Yet</div>
                  <div style={{ fontSize: 14, color: "#94a3b8", fontWeight: 500 }}>Merkle forest will appear once files are uploaded and approved.</div>
                </div>
              )}
            </div>
          </div>

          {/* Selected Category Tree Detail */}
          {selectedCategory && categoryTree && (
            <div style={{ background: "#fff", borderRadius: 16, padding: "24px", border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 10, color: "#065f46", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, marginBottom: 4 }}>MERKLE TREE</div>
                  <h3 style={{ fontSize: 20, fontWeight: 900, color: "#1e293b" }}>{selectedCategory}</h3>
                </div>
                <button onClick={() => { setSelectedCategory(null); setCategoryTree(null); }}
                  style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  ✕ Close
                </button>
              </div>

              {/* Root */}
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <div style={{ display: "inline-block", padding: "10px 24px", background: "#ecfdf5", border: "2px solid #065f46", borderRadius: 10 }}>
                  <div style={{ fontSize: 10, color: "#065f46", fontFamily: MONO, fontWeight: 700, letterSpacing: 1.5, marginBottom: 4 }}>ROOT HASH</div>
                  <div style={{ fontSize: 11, color: "#065f46", fontFamily: MONO, fontWeight: 700 }}>{categoryTree.rootHash?.substring(0, 20)}...</div>
                </div>
              </div>

              {/* Tree Levels */}
              {categoryTree.treeLevels?.slice().reverse().map((level, i) => (
                <div key={i} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, marginBottom: 6, textAlign: "center" }}>
                    LEVEL {categoryTree.treeLevels.length - 1 - i}
                  </div>
                  <div style={{ display: "flex", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                    {level.map((hash, j) => (
                      <div key={j} title={hash} style={{ padding: "6px 12px", background: i === 0 ? "#ecfdf5" : "#f0f9ff", border: `1px solid ${i === 0 ? "#6ee7b7" : "#a5f3fc"}`, borderRadius: 6, fontSize: 10, color: i === 0 ? "#065f46" : "#0e7490", fontFamily: MONO, fontWeight: 600, cursor: "help" }}>
                        {hash.substring(0, 8)}...
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* Files */}
              <div style={{ marginTop: 18, borderTop: "1px solid #f1f5f9", paddingTop: 18 }}>
                <div style={{ fontSize: 11, color: "#475569", letterSpacing: 1.5, fontFamily: MONO, fontWeight: 700, marginBottom: 10 }}>FILES IN TREE</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                  {categoryTree.files?.map((f, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 13px", background: "#f8fafc", borderRadius: 9, border: "1px solid #f1f5f9" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>📄 {f.fileName}</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 10, color: "#64748b", fontFamily: MONO, fontWeight: 500 }}>{f.fileHash?.substring(0, 12)}...</span>
                        <span style={{ padding: "3px 8px", borderRadius: 10, background: f.status === "APPROVED" ? "#ecfdf5" : "#fffbeb", color: f.status === "APPROVED" ? "#065f46" : "#92400e", fontSize: 10, fontWeight: 800 }}>{f.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TRAVERSAL STATS ── */}
      
      {tab === "stats" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          
          {/* FIX: replaced traversalStats.note (doesn't exist) with a static explanation */}
          <div style={{ background: "#ecfdf5", borderRadius: 16, padding: "20px 24px", border: "1.5px solid #6ee7b7" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#065f46", marginBottom: 8 }}>📊 Efficiency Proof</div>
            <p style={{ fontSize: 14, color: "#064e3b", fontWeight: 500, lineHeight: 1.8 }}>
              The Merkle Forest stores one tree per data category. Each tree has depth <strong>⌈log₂(n)⌉</strong> where <em>n</em> is the number of files.
              Verification of any single file requires only <strong>O(log n)</strong> hash comparisons — traversing from the leaf up to the root —
              instead of scanning all <em>n</em> files. This matches the efficiency proof in <strong>Section IV-A</strong> of the paper.
            </p>
          </div>

          <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)", overflow: "hidden" }}>
            <div style={{ padding: "18px 24px", background: "linear-gradient(135deg,#0f172a,#1a2f50)", borderBottom: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: 10, letterSpacing: 2.5, color: "#00d4ff", fontFamily: MONO, fontWeight: 600, marginBottom: 4 }}>O(LOG N) TRAVERSAL</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>Traversal Stats Per Category</h3>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {/* FIX: removed "Traversal Time" (not returned by backend), replaced with "Total Nodes" */}
                  {["Category", "File Count (n)", "Tree Depth ⌈log₂n⌉", "Total Nodes (2n−1)", "Root Hash"].map(h => <TH key={h}>{h}</TH>)}
                </tr>
              </thead>
              <tbody>
                {/* FIX: read categoryStats (= traversalStats.categories) instead of traversalStats.traversalStats */}
                {categoryStats.length > 0 ? categoryStats.map((s, i) => (
                  <tr key={i}
                    style={{ borderBottom: "1px solid #f1f5f9", transition: "background 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#fafbff"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{s.category}</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ fontSize: 20, fontWeight: 900, color: "#0e7490" }}>{s.fileCount}</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ fontSize: 18, fontWeight: 900, color: "#065f46" }}>{s.treeDepth}</span>
                      <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, marginLeft: 6 }}>levels</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      {/* FIX: show totalNodes (returned by backend) instead of missing traversalTimeMs */}
                      <span style={{ fontSize: 18, fontWeight: 900, color: "#4c1d95" }}>{s.totalNodes}</span>
                      <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, marginLeft: 6 }}>nodes</span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ fontSize: 11, color: "#065f46", fontFamily: MONO, fontWeight: 700, background: "#ecfdf5", padding: "3px 8px", borderRadius: 6, border: "1px solid #6ee7b7" }}>
                        {s.rootHash ? s.rootHash.substring(0, 16) + "..." : "—"}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} style={{ padding: "48px", textAlign: "center" }}>
                    <div style={{ fontSize: 36, marginBottom: 10 }}>📊</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>No Stats Yet</div>
                    <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>Traversal stats appear once files are approved.</div>
                  </td></tr>
                )}
              </tbody>
            </table>

            {/* Summary footer */}
            {categoryStats.length > 0 && (
              <div style={{ padding: "14px 24px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", display: "flex", gap: 32 }}>
                <div>
                  <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: MONO, fontWeight: 600 }}>TOTAL APPROVED FILES: </span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{traversalStats?.totalFiles ?? 0}</span>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: MONO, fontWeight: 600 }}>ACTIVE TREES: </span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#0f172a" }}>{traversalStats?.totalTrees ?? 0}</span>
                </div>
                <div>
                  <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: MONO, fontWeight: 600 }}>COMPLEXITY: </span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#065f46" }}>O(log n)</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── VERIFY FILE ── */}
      {tab === "verify" && (
        <div style={{ maxWidth: 620 }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: "28px", border: "1px solid #e2e8f0", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#4c1d95,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, boxShadow: "0 4px 12px rgba(76,29,149,0.35)" }}>🔍</div>
              <div>
                <div style={{ fontSize: 11, letterSpacing: 2, color: "#4c1d95", fontFamily: MONO, fontWeight: 700 }}>INTEGRITY CHECK</div>
                <div style={{ fontSize: 17, fontWeight: 800, color: "#1e293b", marginTop: 2 }}>File Integrity Verification</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, marginBottom: 22 }}>
              <input type="text" placeholder="Enter exact file name to verify..." value={verifyFile}
                onChange={(e) => setVerifyFile(e.target.value)}
                style={{ flex: 1, padding: "12px 16px", borderRadius: 11, border: "1.5px solid #e2e8f0", background: "#f8fafc", fontSize: 14, fontWeight: 500, color: "#1e293b", fontFamily: FONT, outline: "none" }}
                onFocus={e => { e.target.style.borderColor = "#4c1d95"; e.target.style.background = "#f5f3ff"; e.target.style.boxShadow = "0 0 0 3px #c4b5fd44"; }}
                onBlur={e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.background = "#f8fafc"; e.target.style.boxShadow = "none"; }}
                onKeyDown={e => e.key === "Enter" && verifyFileIntegrity()}
              />
              <button onClick={verifyFileIntegrity}
                style={{ padding: "12px 22px", borderRadius: 11, border: "none", background: "linear-gradient(135deg,#4c1d95,#7c3aed)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(76,29,149,0.35)", whiteSpace: "nowrap" }}>
                Verify →
              </button>
            </div>

            {verifyResult && (
              <div style={{ padding: "22px", borderRadius: 14, background: verifyResult.isValid ? "#ecfdf5" : "#fef2f2", border: `1.5px solid ${verifyResult.isValid ? "#6ee7b7" : "#fecaca"}` }}>
                <div style={{ fontSize: 40, marginBottom: 14, textAlign: "center" }}>{verifyResult.isValid ? "✅" : "❌"}</div>
                <div style={{ textAlign: "center", fontSize: 17, fontWeight: 800, color: verifyResult.isValid ? "#065f46" : "#dc2626", marginBottom: 18 }}>{verifyResult.message}</div>
                {verifyResult.fileName && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {[
                      { label: "File Name",    value: verifyResult.fileName },
                      { label: "Stored Hash",  value: verifyResult.storedHash?.substring(0, 20) + "...", mono: true, color: "#065f46" },
                      { label: "Current Hash", value: verifyResult.currentHash?.substring(0, 20) + "...", mono: true, color: verifyResult.isValid ? "#065f46" : "#dc2626" },
                    ].map((row, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 13px", background: "rgba(255,255,255,0.65)", borderRadius: 9 }}>
                        <span style={{ fontSize: 13, color: "#64748b", fontWeight: 600 }}>{row.label}</span>
                        <span style={{ fontSize: row.mono ? 11 : 13, fontFamily: row.mono ? MONO : FONT, fontWeight: 700, color: row.color || "#1e293b" }}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap'); * { box-sizing: border-box; }`}</style>
    </div>
  );
};

export default MerkleForest;