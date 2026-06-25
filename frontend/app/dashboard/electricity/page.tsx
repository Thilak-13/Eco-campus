"use client";
import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import api from "@/lib/api";

const MOCK_SUMMARY = { total_kwh: 23420, total_cost_inr: 175650, co2_kg: 19204, change_pct: -3.2,
  buildings: [
    { name: "Main Block", kwh: 4500, cost: 33750 }, { name: "Lab Complex", kwh: 6200, cost: 46500 },
    { name: "Library", kwh: 1800, cost: 13500 }, { name: "Hostel A", kwh: 3200, cost: 24000 },
    { name: "Hostel B", kwh: 3000, cost: 22500 }, { name: "Canteen", kwh: 2100, cost: 15750 },
    { name: "Sports Block", kwh: 900, cost: 6750 }, { name: "Admin Block", kwh: 1720, cost: 12900 },
  ]};

const MOCK_TRENDS = [
  { month: "Jul", kwh: 19800, cost: 148500 }, { month: "Aug", kwh: 21200, cost: 159000 },
  { month: "Sep", kwh: 22500, cost: 168750 }, { month: "Oct", kwh: 24100, cost: 180750 },
  { month: "Nov", kwh: 23800, cost: 178500 }, { month: "Dec", kwh: 22100, cost: 165750 },
  { month: "Jan", kwh: 20300, cost: 152250 }, { month: "Feb", kwh: 19500, cost: 146250 },
  { month: "Mar", kwh: 21800, cost: 163500 }, { month: "Apr", kwh: 24500, cost: 183750 },
  { month: "May", kwh: 26200, cost: 196500 }, { month: "Jun", kwh: 23420, cost: 175650 },
];

export default function ElectricityPage() {
  const [summary, setSummary] = useState(MOCK_SUMMARY);
  const [trends, setTrends] = useState(MOCK_TRENDS);

  useEffect(() => {
    api.get("/electricity/summary").then(r => setSummary(r.data)).catch(() => {});
    api.get("/electricity/trends").then(r => setTrends(r.data)).catch(() => {});
  }, []);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: "var(--eco-slate-2)", border: "1px solid var(--eco-border)", borderRadius: "10px", padding: "12px 16px" }}>
        <p style={{ color: "var(--eco-text-muted)", fontSize: "0.8rem", marginBottom: "4px" }}>{label}</p>
        {payload.map((p: any) => <p key={p.name} style={{ color: p.color, fontSize: "0.9rem", fontWeight: 600 }}>{p.name}: {p.value?.toLocaleString()}</p>)}
      </div>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-green" style={{ marginBottom: "12px" }}>⚡ Energy Monitoring</div>
        <h1 className="section-title">Electricity Dashboard</h1>
        <p className="section-subtitle">Building-wise energy consumption tracking for SRM Institute of Technology, Chennai</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", marginBottom: "28px" }}>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>⚡</div>
          <div className="stat-number">{(summary.total_kwh / 1000).toFixed(1)}k</div>
          <div className="stat-label">Total kWh This Month</div>
          <div className={`stat-change ${summary.change_pct < 0 ? "down" : "up"}`}>{summary.change_pct > 0 ? "↑" : "↓"} {Math.abs(summary.change_pct)}% vs last month</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>💰</div>
          <div className="stat-number">₹{(summary.total_cost_inr / 1000).toFixed(0)}k</div>
          <div className="stat-label">Electricity Cost (INR)</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>🌫️</div>
          <div className="stat-number">{(summary.co2_kg / 1000).toFixed(1)}t</div>
          <div className="stat-label">CO₂ Emissions (tonnes)</div>
          <div style={{ fontSize: "0.75rem", color: "var(--eco-text-muted)" }}>@ 0.82 kgCO₂e/kWh (TN grid)</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: "22px" }}>🏢</div>
          <div className="stat-number">{summary.buildings?.length}</div>
          <div className="stat-label">Buildings Monitored</div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>
        <div className="glass-card" style={{ padding: "24px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "20px" }}>📈 12-Month Consumption Trend (kWh)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trends}>
              <defs>
                <linearGradient id="kwh" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(52,211,153,0.1)" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="kwh" name="kWh" stroke="#059669" fill="url(#kwh)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ padding: "24px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "20px" }}>🏢 Building-wise Consumption (kWh)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={summary.buildings} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(52,211,153,0.1)" />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} width={80} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="kwh" name="kWh" fill="#059669" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="glass-card" style={{ padding: "24px" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "16px" }}>🤖 AI Optimization Suggestions</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "12px" }}>
          {[
            { icon: "🌞", tip: "Install solar rooftop panels — Tamil Nadu subsidises 30% of installation cost for educational institutions.", saving: "Save ₹40k/mo" },
            { icon: "💡", tip: "Replace Lab Complex fluorescent lights with LED. Lab Complex is highest consumer at 6,200 kWh/month.", saving: "Save ~1,200 kWh" },
            { icon: "❄️", tip: "Set ACs to 24°C in all classrooms — each 1°C reduction saves 3-5% cooling energy.", saving: "Save ~600 kWh" },
            { icon: "⏱️", tip: "Install occupancy sensors in Library and Admin Block to auto-switch off lights when empty.", saving: "Save ~380 kWh" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "14px 16px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(52,211,153,0.12)", borderRadius: "10px" }}>
              <div style={{ fontSize: "20px", marginBottom: "8px" }}>{s.icon}</div>
              <p style={{ fontSize: "0.85rem", color: "var(--eco-text)", lineHeight: 1.5, marginBottom: "8px" }}>{s.tip}</p>
              <div className="badge badge-green" style={{ fontSize: "0.72rem" }}>{s.saving}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
