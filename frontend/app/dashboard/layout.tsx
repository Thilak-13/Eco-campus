"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const NAV_ITEMS = [
  { href: "/dashboard",             icon: "📊", label: "Overview" },
  { href: "/dashboard/chatbot",     icon: "🤖", label: "AI Chatbot" },
  { href: "/dashboard/electricity", icon: "⚡", label: "Electricity" },
  { href: "/dashboard/water",       icon: "💧", label: "Water Usage" },
  { href: "/dashboard/waste",       icon: "♻️", label: "Waste AI" },
  { href: "/dashboard/carbon",      icon: "🌍", label: "Carbon Calc" },
  { href: "/dashboard/leaderboard", icon: "🏆", label: "Leaderboard" },
  { href: "/dashboard/issues",      icon: "📢", label: "Issue Reports" },
  { href: "/dashboard/analytics",   icon: "📈", label: "Analytics" },
  { href: "/dashboard/events",      icon: "🎉", label: "Events" },
  { href: "/dashboard/admin",       icon: "🔧", label: "Admin Panel", adminOnly: true },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px", animation: "float 2s ease-in-out infinite" }}>🌿</div>
          <p style={{ color: "var(--eco-text-muted)" }}>Loading EcoCampus AI…</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "block", minHeight: "100vh", background: "#0f172a" }}>
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "32px", padding: "0 8px" }}>
          <div style={{ width: "36px", height: "36px", background: "linear-gradient(135deg,#059669,#0d9488)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>🌿</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "0.95rem", fontFamily: "var(--font-inter)", background: "linear-gradient(135deg,#34d399,#5eead4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>EcoCampus AI</div>
            <div style={{ fontSize: "0.68rem", color: "var(--eco-text-muted)", marginTop: "-2px" }}>Sustainability Platform</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2px" }}>
          {NAV_ITEMS.filter(item => !item.adminOnly || user.role === "admin").map(item => (
            <Link key={item.href} href={item.href} className={`sidebar-item ${pathname === item.href ? "active" : ""}`}>
              <span style={{ fontSize: "16px", width: "20px", textAlign: "center" }}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User card */}
        <div style={{ marginTop: "auto", padding: "12px", background: "rgba(16,185,129,0.06)", border: "1px solid var(--eco-border)", borderRadius: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg,#059669,#0d9488)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--eco-text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--eco-text-muted)", textTransform: "capitalize" }}>{user.role}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div className="badge badge-green" style={{ fontSize: "0.72rem" }}>🌿 {user.green_points} pts</div>
            <button onClick={logout} style={{ background: "none", border: "none", color: "var(--eco-text-muted)", cursor: "pointer", fontSize: "0.78rem", padding: "4px 8px", borderRadius: "6px", transition: "all 0.2s" }}>Logout</button>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
