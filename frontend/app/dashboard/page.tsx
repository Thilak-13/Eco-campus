"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

interface Overview {
  total_issues: number; resolved_issues: number; resolution_rate: number;
  total_users: number; total_events: number; total_chats: number;
  total_energy_kwh: number; total_water_kl: number; co2_saved_kg: number;
  sdg_scores: Record<string, number>;
}

const QUICK_STATS = [
  { key: "total_users",      label: "Active Users",       icon: "👥", suffix: "" },
  { key: "total_energy_kwh", label: "Energy Tracked (kWh)",icon: "⚡", suffix: "" },
  { key: "total_water_kl",   label: "Water Tracked (kL)",  icon: "💧", suffix: "" },
  { key: "co2_saved_kg",     label: "CO₂ Saved (kg)",      icon: "🌍", suffix: "" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<Overview | null>(null);

  useEffect(() => {
    api.get("/analytics/overview").then(r => setData(r.data)).catch(() => {
      // Use mock data if backend not running
      setData({
        total_issues: 24, resolved_issues: 18, resolution_rate: 75,
        total_users: 312, total_events: 5, total_chats: 89,
        total_energy_kwh: 145230, total_water_kl: 3840, co2_saved_kg: 7261,
        sdg_scores: { "SDG 11": 82, "SDG 7": 74, "SDG 6": 68, "SDG 12": 71, "SDG 13": 65 },
      });
    });
  }, []);

  const ACTIVITY = [
    { icon: "⚡", text: "Lab Complex used 4,200 kWh this month", time: "2h ago", badge: "Energy" },
    { icon: "💧", text: "Water leak detected in Hostel B — flagged High priority", time: "5h ago", badge: "Water" },
    { icon: "🌿", text: "Tree Plantation Drive registered 47 volunteers", time: "1d ago", badge: "Event" },
    { icon: "🤖", text: "AI Chatbot answered 23 queries about waste segregation", time: "1d ago", badge: "AI" },
    { icon: "📢", text: "3 new campus issues reported and auto-classified", time: "2d ago", badge: "Issues" },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <div className="badge badge-green" style={{ marginBottom: "12px" }}>Dashboard Overview</div>
        <h1 className="section-title">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
        <p className="section-subtitle">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · {user?.college}</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: "16px", marginBottom: "32px" }}>
        {QUICK_STATS.map(s => (
          <div key={s.key} className="stat-card">
            <div style={{ fontSize: "24px" }}>{s.icon}</div>
            <div className="stat-number">{data ? data[s.key as keyof Overview]?.toLocaleString() : "—"}{s.suffix}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
        <div className="stat-card">
          <div style={{ fontSize: "24px" }}>📢</div>
          <div className="stat-number">{data?.resolution_rate ?? "—"}%</div>
          <div className="stat-label">Issue Resolution Rate</div>
          <div className="stat-change down">✅ {data?.resolved_issues} resolved</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "24px" }}>🤖</div>
          <div className="stat-number">{data?.total_chats ?? "—"}</div>
          <div className="stat-label">AI Chat Queries</div>
          <div className="stat-change down">Powered by IBM Granite</div>
        </div>
      </div>

      {/* Two column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "24px" }}>
        {/* SDG Progress */}
        <div className="glass-card" style={{ padding: "28px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "20px", color: "var(--eco-text)" }}>📊 SDG Progress Tracker</h2>
          {data?.sdg_scores && Object.entries(data.sdg_scores).map(([sdg, score]) => (
            <div key={sdg} style={{ marginBottom: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--eco-text)" }}>{sdg}</span>
                <span style={{ fontSize: "0.88rem", fontWeight: 700, color: score >= 75 ? "#34d399" : score >= 50 ? "#fbbf24" : "#f87171" }}>{score}%</span>
              </div>
              <div className="eco-progress">
                <div className="eco-progress-fill" style={{ width: `${score}%` }} />
              </div>
            </div>
          ))}
        </div>

        {/* Recent Activity */}
        <div className="glass-card" style={{ padding: "28px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "20px", color: "var(--eco-text)" }}>🕐 Recent Activity</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {ACTIVITY.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "rgba(16,185,129,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0 }}>{a.icon}</div>
                <div>
                  <p style={{ fontSize: "0.83rem", color: "var(--eco-text)", lineHeight: 1.4, marginBottom: "4px" }}>{a.text}</p>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <span className="badge badge-green" style={{ fontSize: "0.7rem", padding: "2px 8px" }}>{a.badge}</span>
                    <span style={{ fontSize: "0.72rem", color: "var(--eco-text-muted)" }}>{a.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: "24px" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1.1rem", marginBottom: "16px", color: "var(--eco-text)" }}>⚡ Quick Actions</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "12px" }}>
          {[
            { href: "/dashboard/chatbot",    icon: "🤖", label: "Ask AI Chatbot",       color: "#059669" },
            { href: "/dashboard/carbon",     icon: "🌍", label: "Calculate Carbon",     color: "#dc2626" },
            { href: "/dashboard/issues",     icon: "📢", label: "Report Issue",         color: "#0891b2" },
            { href: "/dashboard/leaderboard",icon: "🏆", label: "View Leaderboard",     color: "#d97706" },
          ].map(a => (
            <a key={a.href} href={a.href} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 20px", background: `${a.color}18`, border: `1px solid ${a.color}30`, borderRadius: "12px", textDecoration: "none", color: "var(--eco-text)", fontWeight: 600, fontSize: "0.9rem", transition: "all 0.2s", cursor: "pointer" }}
               onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
               onMouseLeave={e => (e.currentTarget.style.transform = "none")}>
              <span style={{ fontSize: "20px" }}>{a.icon}</span>
              {a.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
