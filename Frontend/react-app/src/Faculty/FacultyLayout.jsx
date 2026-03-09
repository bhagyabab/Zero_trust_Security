import { useNavigate, useLocation, Outlet, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

const FacultyLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [facultyData, setFacultyData] = useState(null);

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    const user = sessionStorage.getItem("user");
    
    if (role !== "FACULTY" || !user) {
      navigate("/login");
      return;
    }
    
    setFacultyData(JSON.parse(user));
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await axios.post("http://localhost:8080/api/auth/logout", {});
    } catch (err) {
      console.error(err);
    }
    sessionStorage.clear();
    navigate("/login");
  };

  const navLinks = [
    { path: "/faculty/dashboard", label: "Dashboard", icon: "📊" },
    { path: "/faculty/upload",    label: "Upload",    icon: "⬆️" },
    { path: "/faculty/my-files",  label: "My Files",  icon: "🗂" },
    { path: "/faculty/browse",    label: "Browse",    icon: "🔍" },
    { path: "/faculty/profile",   label: "Profile",   icon: "👤" },
  ];

  const isActive = (path) => location.pathname === path;
  const currentPage = navLinks.find(n => n.path === location.pathname);

  if (!facultyData) return null;

  return (
    <div style={{ minHeight: "100vh", background: "#eef2f7", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>

      {/* ─── TOP NAVBAR ─── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        height: 68,
        background: "linear-gradient(100deg, #064e3b 0%, #065f46 55%, #059669 100%)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.35)",
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        padding: "0 36px",
      }}>

        {/* LEFT — Logo */}
        <Link to="/faculty/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 13,
            background: "linear-gradient(135deg, #6ee7b7, #34d399)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 900, color: "#064e3b",
            boxShadow: "0 0 20px rgba(110,231,183,0.5), 0 0 40px rgba(110,231,183,0.2)",
          }}>Z</div>
          <div>
            <div style={{ fontSize: 19, fontWeight: 900, color: "#fff", letterSpacing: 1.5, lineHeight: 1.1 }}>
              ZERO<span style={{ color: "#6ee7b7" }}>TRUST</span>
            </div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", letterSpacing: 3, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
              FACULTY PORTAL
            </div>
          </div>
        </Link>

        {/* RIGHT — Nav + Badge + Logout */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>

          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link key={link.path} to={link.path}
                style={{
                  padding: "9px 16px", borderRadius: 10, textDecoration: "none",
                  fontSize: 13, fontWeight: active ? 700 : 500,
                  letterSpacing: 0.3,
                  background: active ? "rgba(110,231,183,0.18)" : "transparent",
                  color: active ? "#6ee7b7" : "rgba(255,255,255,0.65)",
                  borderBottom: active ? "2.5px solid #6ee7b7" : "2.5px solid transparent",
                  borderRadius: active ? "10px 10px 0 0" : "10px",
                  transition: "all 0.2s",
                  display: "flex", alignItems: "center", gap: 7,
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.color = "#fff"; e.currentTarget.style.background = "rgba(255,255,255,0.07)"; }}}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.color = "rgba(255,255,255,0.65)"; e.currentTarget.style.background = "transparent"; }}}
              >
                <span style={{ fontSize: 16 }}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}

          <div style={{ width: 1, height: 30, background: "rgba(255,255,255,0.15)", margin: "0 10px" }} />

          {/* Faculty Badge */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "7px 14px", borderRadius: 20,
            background: "rgba(110,231,183,0.12)",
            border: "1px solid rgba(110,231,183,0.35)",
          }}>
            <span style={{ fontSize: 17 }}>🎓</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#6ee7b7", letterSpacing: 1 }}>FACULTY</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontFamily: "'JetBrains Mono', monospace" }}>{facultyData.username}</div>
            </div>
          </div>

          {/* Logout */}
          <button onClick={handleLogout}
            style={{
              marginLeft: 8, padding: "8px 18px", borderRadius: 10,
              border: "1px solid rgba(255,107,107,0.45)",
              background: "rgba(255,107,107,0.1)",
              color: "#ff6b6b", fontSize: 13, fontWeight: 700,
              cursor: "pointer",
              letterSpacing: 0.5, transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,107,107,0.22)"; e.currentTarget.style.borderColor = "#ff6b6b"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,107,107,0.1)"; e.currentTarget.style.borderColor = "rgba(255,107,107,0.45)"; }}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ─── BREADCRUMB STRIP ─── */}
      <div style={{
        position: "fixed", top: 68, left: 0, right: 0, zIndex: 199,
        height: 44,
        background: "#fff",
        borderBottom: "1px solid #e2e8f0",
        display: "flex", alignItems: "center",
        padding: "0 36px",
        gap: 8,
        boxShadow: "0 1px 6px rgba(0,0,0,0.04)",
      }}>
        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>🎓 Faculty</span>
        <span style={{ color: "#e2e8f0", fontSize: 16 }}>›</span>
        {currentPage && (
          <>
            <span style={{ fontSize: 15 }}>{currentPage.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#065f46", letterSpacing: 0.3 }}>
              {currentPage.label}
            </span>
          </>
        )}
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>Reputation:</span>
          <span style={{ fontSize: 15, fontWeight: 800, color: "#065f46" }}>{facultyData.reputationScore}</span>
        </div>
      </div>

      {/* ─── PAGE CONTENT ─── */}
      <div style={{ paddingTop: 112 }}>
        <Outlet />
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; background: #eef2f7; font-family: 'Plus Jakarta Sans', sans-serif; }
        ::-webkit-scrollbar { width: 7px; }
        ::-webkit-scrollbar-track { background: #eef2f7; }
        ::-webkit-scrollbar-thumb { background: linear-gradient(#065f46, #059669); border-radius: 4px; }
        a { transition: all 0.2s; }
      `}</style>
    </div>
  );
};

export default FacultyLayout;