"use client";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import api from "@/lib/api";

const MOCK = {
  total_issues: 24, resolved_issues: 18, resolution_rate: 75, total_users: 312,
  total_events: 5, total_chats: 89, total_energy_kwh: 145230, total_water_kl: 3840,
  co2_saved_kg: 7261, sdg_scores: { "SDG 11": 82, "SDG 7": 74, "SDG 6": 68, "SDG 12": 71, "SDG 13": 65 },
};

const MONTHLY_IMPACT = [
  { month:"Jan", energy:19800, water:255, co2:16236 }, { month:"Feb", energy:19500, water:242, co2:15990 },
  { month:"Mar", energy:21800, water:268, co2:17876 }, { month:"Apr", energy:24500, water:275, co2:20090 },
  { month:"May", energy:26200, water:281, co2:21484 }, { month:"Jun", energy:23420, water:257, co2:19204 },
];

const SDG_DETAILS = [
  { code: "SDG 11", name: "Sustainable Cities", color: "#f0952b", score: 82, actions: "24 issues resolved, 5 events organized" },
  { code: "SDG 7",  name: "Clean Energy",        color: "#fcc30b", score: 74, actions: "145K kWh tracked, 4 optimization alerts" },
  { code: "SDG 6",  name: "Clean Water",          color: "#26bde2", score: 68, actions: "3.84M litres tracked, 2 leaks resolved" },
  { code: "SDG 12", name: "Responsible Consumption", color: "#bf8b2e", score: 71, actions: "312 users tracking waste, 89 AI consults" },
  { code: "SDG 13", name: "Climate Action",       color: "#3f7e44", score: 65, actions: "7.26 tonnes CO₂ tracked, 346 trees equivalent" },
];

export default function AnalyticsPage() {
  const [data, setData] = useState(MOCK);
  useEffect(() => { api.get("/analytics/overview").then(r => setData(r.data)).catch(() => {}); }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return <div style={{ background: "var(--eco-slate-2)", border: "1px solid var(--eco-border)", borderRadius: "10px", padding: "12px 16px" }}><p style={{ color: "var(--eco-text-muted)", fontSize: "0.8rem" }}>{label}</p>{payload.map((p: any) => <p key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value?.toLocaleString()}</p>)}</div>;
  };

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-green" style={{ marginBottom: "12px" }}>📈 Analytics</div>
        <h1 className="section-title">Sustainability Analytics Dashboard</h1>
        <p className="section-subtitle">Comprehensive SDG progress tracking and campus sustainability KPIs</p>
      </div>

      {/* KPI Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: "14px", marginBottom: "28px" }}>
        {[
          { label: "Users", value: data.total_users, icon: "👥", color: "#059669" },
          { label: "Issues Resolved", value: `${data.resolution_rate}%`, icon: "✅", color: "#0d9488" },
          { label: "Energy (MWh)", value: (data.total_energy_kwh/1000).toFixed(1), icon: "⚡", color: "#d97706" },
          { label: "Water (kL)", value: data.total_water_kl, icon: "💧", color: "#0284c7" },
          { label: "CO₂ Saved (kg)", value: data.co2_saved_kg.toLocaleString(), icon: "🌍", color: "#7c3aed" },
        ].map(k => (
          <div key={k.label} className="stat-card">
            <div style={{ fontSize: "20px" }}>{k.icon}</div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: k.color }}>{k.value}</div>
            <div className="stat-label">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
        <div className="glass-card" style={{ padding: "24px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "20px" }}>⚡ Energy vs Water (6 months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_IMPACT}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(52,211,153,0.1)" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="energy" name="Energy (kWh)" fill="#059669" radius={[4,4,0,0]} />
              <Bar dataKey="water" name="Water (kL)" fill="#0284c7" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ padding: "24px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "20px" }}>🌍 CO₂ Emissions Trend (kgCO₂e)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={MONTHLY_IMPACT}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(52,211,153,0.1)" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="co2" name="CO₂e (kg)" stroke="#dc2626" strokeWidth={2} dot={{ fill: "#dc2626", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* SDG Progress Cards */}
      <div className="glass-card" style={{ padding: "28px" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "20px" }}>🎯 SDG Progress Report</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {SDG_DETAILS.map(sdg => (
            <div key={sdg.code} style={{ display: "grid", gridTemplateColumns: "100px 1fr 120px", gap: "16px", alignItems: "center" }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: sdg.color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: "0.8rem" }}>{sdg.code.split(" ")[1]}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>{sdg.code}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--eco-text-muted)" }}>{sdg.name}</div>
                </div>
              </div>
              <div>
                <div className="eco-progress" style={{ marginBottom: "4px" }}>
                  <div className="eco-progress-fill" style={{ width: `${sdg.score}%`, background: `linear-gradient(90deg, ${sdg.color}, ${sdg.color}cc)` }} />
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--eco-text-muted)" }}>{sdg.actions}</div>
              </div>
              <div style={{ textAlign: "right", fontWeight: 800, fontSize: "1.1rem", color: sdg.score >= 75 ? "#34d399" : sdg.score >= 50 ? "#fbbf24" : "#f87171" }}>{sdg.score}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
