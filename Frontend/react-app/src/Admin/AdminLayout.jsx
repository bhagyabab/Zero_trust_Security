import { useNavigate, useLocation, Outlet, Link } from "react-router-dom";
import axios from "axios";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await axios.post("http://localhost:8080/api/auth/logout", {});
    sessionStorage.clear();
    navigate("/login");
  };

  const navLinks = [
    { path: "/admin/dashboard",  label: "Dashboard",     icon: "📊" },
    { path: "/admin/users",      label: "Users",         icon: "👥" },
    { path: "/admin/files",      label: "Files",         icon: "🗂" },
    { path: "/admin/reputation", label: "Reputation",    icon: "⭐" },
    { path: "/admin/merkle",     label: "Merkle Forest", icon: "🌲" },
  ];

  const isActive = (path) => location.pathname === path;
  const currentPage = navLinks.find(n => n.path === location.pathname);

  return (
    <div style={{ minHeight: "100vh", background: "#eef2f7", fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" }}>

      {/* ─── TOP NAVBAR ─── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 200,
        height: 68,
        background: "linear-gradient(100deg, #78350f 0%, #92400e 55%, #b45309 100%)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.35)",
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        padding: "0 36px",
      }}>

        {/* LEFT — Logo */}
        <Link to="/admin/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 13,
            background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 900, color: "#78350f",
            boxShadow: "0 0 20px rgba(251,191,36,0.5), 0 0 40px rgba(251,191,36,0.2)",
          }}>Z</div>
          <div>
            <div style={{ fontSize: 19, fontWeight: 900, color: "#fff", letterSpacing: 1.5, lineHeight: 1.1 }}>
              ZERO<span style={{ color: "#fbbf24" }}>TRUST</span>
            </div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", letterSpacing: 3, fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>
              ADMIN PANEL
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
                  background: active ? "rgba(251,191,36,0.18)" : "transparent",
                  color: active ? "#fbbf24" : "rgba(255,255,255,0.65)",
                  borderBottom: active ? "2.5px solid #fbbf24" : "2.5px solid transparent",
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

          {/* Admin Badge */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "7px 14px", borderRadius: 20,
            background: "rgba(251,191,36,0.12)",
            border: "1px solid rgba(251,191,36,0.35)",
          }}>
            <span style={{ fontSize: 17 }}>👑</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#fbbf24", letterSpacing: 1 }}>ADMIN</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontFamily: "'JetBrains Mono', monospace" }}>SUPER USER</div>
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
        <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>👑 Admin</span>
        <span style={{ color: "#e2e8f0", fontSize: 16 }}>›</span>
        {currentPage && (
          <>
            <span style={{ fontSize: 15 }}>{currentPage.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#b45309", letterSpacing: 0.3 }}>
              {currentPage.label}
            </span>
          </>
        )}
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
          {new Date().toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
        </span>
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
        ::-webkit-scrollbar-thumb { background: linear-gradient(#b45309, #92400e); border-radius: 4px; }
        a { transition: all 0.2s; }
      `}</style>
    </div>
  );
};

export default AdminLayout;