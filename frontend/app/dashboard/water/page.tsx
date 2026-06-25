"use client";
import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import api from "@/lib/api";

const MOCK_SUMMARY = {
  total_liters: 257000, total_kl: 257, per_student_liters: 51.4, change_pct: -4.1,
  locations: [
    { name: "Main Campus", liters: 85000 }, { name: "Hostel A", liters: 62000 },
    { name: "Hostel B", liters: 58000 }, { name: "Canteen", liters: 22000 },
    { name: "Labs", liters: 18000 }, { name: "Sports Ground", liters: 12000 },
  ]
};

const MOCK_TRENDS = [
  { month: "Jul", liters: 285000, kl: 285 }, { month: "Aug", liters: 291000, kl: 291 },
  { month: "Sep", liters: 278000, kl: 278 }, { month: "Oct", liters: 265000, kl: 265 },
  { month: "Nov", liters: 252000, kl: 252 }, { month: "Dec", liters: 248000, kl: 248 },
  { month: "Jan", liters: 255000, kl: 255 }, { month: "Feb", liters: 242000, kl: 242 },
  { month: "Mar", liters: 268000, kl: 268 }, { month: "Apr", liters: 275000, kl: 275 },
  { month: "May", liters: 281000, kl: 281 }, { month: "Jun", liters: 257000, kl: 257 },
];

const COLORS = ["#059669", "#0d9488", "#0284c7", "#7c3aed", "#dc2626", "#d97706"];

export default function WaterPage() {
  const [summary, setSummary] = useState(MOCK_SUMMARY);
  const [trends, setTrends] = useState(MOCK_TRENDS);

  useEffect(() => {
    api.get("/water/summary").then(r => setSummary(r.data)).catch(() => {});
    api.get("/water/trends").then(r => setTrends(r.data)).catch(() => {});
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "var(--eco-slate-2)", border: "1px solid var(--eco-border)", borderRadius: "10px", padding: "12px 16px" }}>
        <p style={{ color: "var(--eco-text-muted)", fontSize: "0.8rem" }}>{label}</p>
        {payload.map((p: any) => <p key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value?.toLocaleString()}</p>)}
      </div>
    );
  };

  const benchmark = 45;   // litres/student/day benchmark for Indian colleges
  const actual = summary.per_student_liters;
  const statusColor = actual <= benchmark ? "#34d399" : "#f87171";

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-blue" style={{ marginBottom: "12px" }}>💧 Water Management</div>
        <h1 className="section-title">Water Usage Dashboard</h1>
        <p className="section-subtitle">Monthly water tracking across all campus locations · Benchmark: 45L/student/day (IGBC)</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "28px" }}>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>💧</div>
          <div className="stat-number">{summary.total_kl} kL</div>
          <div className="stat-label">Total Water This Month</div>
          <div className={`stat-change ${summary.change_pct < 0 ? "down" : "up"}`}>{summary.change_pct > 0 ? "↑" : "↓"} {Math.abs(summary.change_pct)}% vs last month</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>👤</div>
          <div className="stat-number" style={{ color: statusColor }}>{actual} L</div>
          <div className="stat-label">Per Student Per Day</div>
          <div style={{ fontSize: "0.75rem", color: statusColor }}>{actual <= benchmark ? "✅ Below benchmark" : "⚠️ Above benchmark"}</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>🚨</div>
          <div className="stat-number" style={{ color: "#fbbf24" }}>2</div>
          <div className="stat-label">Leak Alerts This Month</div>
          <div style={{ fontSize: "0.75rem", color: "var(--eco-text-muted)" }}>Hostel B + Labs</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>♻️</div>
          <div className="stat-number">38%</div>
          <div className="stat-label">STP Water Recycled</div>
          <div style={{ fontSize: "0.75rem", color: "#34d399" }}>Target: 50%</div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
        <div className="glass-card" style={{ padding: "24px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "20px" }}>📈 12-Month Water Trend (kL)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(52,211,153,0.1)" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="kl" name="kL" stroke="#0284c7" fill="url(#water)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ padding: "24px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "20px" }}>🗺️ Location-wise Distribution</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={summary.locations} dataKey="liters" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                {summary.locations.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => `${(v / 1000).toFixed(1)} kL`} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Conservation Tips */}
      <div className="glass-card" style={{ padding: "24px" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "16px" }}>💡 Conservation Recommendations (AI-Generated)</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "12px" }}>
          {[
            { icon: "🚰", tip: "Install sensor-based taps in all washrooms — auto-shutoff reduces water waste by up to 30%.", badge: "High Impact" },
            { icon: "🌧️", tip: "Rainwater harvesting is mandatory per Tamil Nadu Ground Water Regulation — install collection at Library roof.", badge: "Compliance" },
            { icon: "♻️", tip: "Increase STP treated water reuse from 38% to 50% for horticulture — saves 19kL/day.", badge: "Quick Win" },
            { icon: "🔧", tip: "Hostel B shows anomaly pattern — schedule leak audit within 48 hours to prevent ~5kL/day loss.", badge: "Urgent" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "14px 16px", background: "rgba(2,132,199,0.06)", border: "1px solid rgba(2,132,199,0.15)", borderRadius: "10px" }}>
              <div style={{ fontSize: "20px", marginBottom: "8px" }}>{s.icon}</div>
              <p style={{ fontSize: "0.85rem", color: "var(--eco-text)", lineHeight: 1.5, marginBottom: "8px" }}>{s.tip}</p>
              <div className="badge badge-blue" style={{ fontSize: "0.72rem" }}>{s.badge}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
