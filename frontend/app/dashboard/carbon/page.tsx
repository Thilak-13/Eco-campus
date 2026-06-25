"use client";
import { useState } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";
import api from "@/lib/api";

interface Form { electricity_kwh: number; water_kl: number; diesel_liters: number; lpg_kg: number; car_km: number; bus_km: number; food_waste_kg: number; paper_kg: number; }
interface Result { total_co2e_kg: number; breakdown: Record<string,number>; trees_to_offset: number; benchmark_kg: number; status: string; suggestions: string[]; }

const FORM_FIELDS: { key: keyof Form; label: string; unit: string; icon: string; placeholder: string }[] = [
  { key: "electricity_kwh", label: "Electricity Consumed", unit: "kWh", icon: "⚡", placeholder: "e.g. 2500" },
  { key: "water_kl", label: "Water Used", unit: "kL", icon: "💧", placeholder: "e.g. 50" },
  { key: "diesel_liters", label: "Diesel (Generators)", unit: "litres", icon: "⛽", placeholder: "e.g. 20" },
  { key: "lpg_kg", label: "LPG (Canteen)", unit: "kg", icon: "🔥", placeholder: "e.g. 10" },
  { key: "car_km", label: "Car Travel (Commute)", unit: "km", icon: "🚗", placeholder: "e.g. 150" },
  { key: "bus_km", label: "Bus Travel (Commute)", unit: "km", icon: "🚌", placeholder: "e.g. 300" },
  { key: "food_waste_kg", label: "Food Waste Generated", unit: "kg", icon: "🍱", placeholder: "e.g. 25" },
  { key: "paper_kg", label: "Paper Consumed", unit: "kg", icon: "📄", placeholder: "e.g. 5" },
];

const SCOPE_COLORS: Record<string,string> = {
  Electricity: "#0d9488", "Water Treatment": "#0284c7", Diesel: "#d97706",
  "LPG (Canteen)": "#f97316", "Car Travel": "#dc2626", "Bus Travel": "#7c3aed",
  "Food Waste": "#84cc16", Paper: "#8b5cf6",
};

export default function CarbonPage() {
  const [form, setForm] = useState<Form>({ electricity_kwh: 0, water_kl: 0, diesel_liters: 0, lpg_kg: 0, car_km: 0, bus_km: 0, food_waste_kg: 0, paper_kg: 0 });
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: parseFloat(e.target.value) || 0 }));

  const calculate = async () => {
    setLoading(true);
    try {
      const res = await api.post("/carbon/calculate", form);
      setResult(res.data);
    } catch {
      // Local calculation fallback
      const breakdown: Record<string,number> = {
        "Electricity": +(form.electricity_kwh * 0.82).toFixed(2),
        "Water Treatment": +(form.water_kl * 0.34).toFixed(2),
        "Diesel": +(form.diesel_liters * 2.68).toFixed(2),
        "LPG (Canteen)": +(form.lpg_kg * 2.98).toFixed(2),
        "Car Travel": +(form.car_km * 0.17).toFixed(2),
        "Bus Travel": +(form.bus_km * 0.089).toFixed(2),
        "Food Waste": +(form.food_waste_kg * 0.9).toFixed(2),
        "Paper": +(form.paper_kg * 1.1).toFixed(2),
      };
      const total = +Object.values(breakdown).reduce((a,b) => a+b,0).toFixed(2);
      setResult({ total_co2e_kg: total, breakdown, trees_to_offset: +(total/21).toFixed(1), benchmark_kg: 850, status: total < 850 ? "Below Benchmark ✅" : "Above Benchmark ⚠️", suggestions: ["Switch to LED lighting", "Compost food waste", "Promote carpooling"] });
    } finally { setLoading(false); }
  };

  const radarData = result ? Object.entries(result.breakdown).map(([name, val]) => ({ name: name.split(" ")[0], value: val, fullName: name })) : [];

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-red" style={{ marginBottom: "12px", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}>🌍 Carbon Footprint</div>
        <h1 className="section-title">Carbon Footprint Calculator</h1>
        <p className="section-subtitle">Calculate monthly campus CO₂e emissions using GHG Protocol methodology (Scope 1, 2 & 3)</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: result ? "1fr 1fr" : "1fr", gap: "24px" }}>
        {/* Input Form */}
        <div className="glass-card" style={{ padding: "28px" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "6px" }}>📊 Enter Monthly Data</h2>
          <p style={{ fontSize: "0.82rem", color: "var(--eco-text-muted)", marginBottom: "24px" }}>Input your campus's monthly consumption figures</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            {FORM_FIELDS.map(f => (
              <div key={f.key}>
                <label className="eco-label">{f.icon} {f.label} ({f.unit})</label>
                <input type="number" className="eco-input" placeholder={f.placeholder} value={form[f.key] || ""} onChange={set(f.key)} min={0} step="0.1" />
              </div>
            ))}
          </div>

          <button onClick={calculate} className="btn-primary" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: "24px" }}>
            <span>{loading ? "Calculating…" : "🌍 Calculate Carbon Footprint"}</span>
          </button>

          <div style={{ marginTop: "16px", padding: "12px 16px", background: "rgba(16,185,129,0.06)", borderRadius: "10px", border: "1px solid var(--eco-border)" }}>
            <p style={{ fontSize: "0.78rem", color: "var(--eco-text-muted)" }}>
              <strong style={{ color: "#34d399" }}>Emission Factors used:</strong> Tamil Nadu grid: 0.82 kgCO₂e/kWh · Diesel: 2.68 kg/L · LPG: 2.98 kg/kg · Car: 0.17 kg/km · Bus: 0.089 kg/km
            </p>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div className="glass-card" style={{ padding: "28px", textAlign: "center" }}>
              <div style={{ fontSize: "48px", marginBottom: "12px" }}>{result.total_co2e_kg < result.benchmark_kg ? "✅" : "⚠️"}</div>
              <div style={{ fontSize: "3rem", fontWeight: 900, fontFamily: "var(--font-inter)", background: result.total_co2e_kg < result.benchmark_kg ? "linear-gradient(135deg,#34d399,#5eead4)" : "linear-gradient(135deg,#f87171,#fb923c)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {result.total_co2e_kg.toLocaleString()} kg
              </div>
              <div style={{ color: "var(--eco-text-muted)", marginBottom: "8px" }}>CO₂ equivalent per month</div>
              <div className={`badge ${result.total_co2e_kg < result.benchmark_kg ? "badge-green" : "badge-red"}`} style={{ fontSize: "0.85rem", padding: "6px 14px" }}>{result.status}</div>
              <div style={{ marginTop: "12px", color: "var(--eco-text-muted)", fontSize: "0.87rem" }}>
                🌳 Plant <strong style={{ color: "#34d399" }}>{result.trees_to_offset}</strong> trees to offset · Benchmark: {result.benchmark_kg} kgCO₂e/mo
              </div>
            </div>

            <div className="glass-card" style={{ padding: "24px" }}>
              <h3 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "16px" }}>Emission Breakdown (Radar)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(52,211,153,0.15)" />
                  <PolarAngleAxis dataKey="name" fontSize={10} stroke="#64748b" />
                  <Radar name="CO₂e kg" dataKey="value" stroke="#059669" fill="#059669" fillOpacity={0.25} />
                  <Tooltip formatter={(v: any) => `${v} kgCO₂e`} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {result.suggestions.length > 0 && (
              <div className="glass-card" style={{ padding: "24px" }}>
                <h3 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "14px" }}>💡 AI Reduction Suggestions</h3>
                {result.suggestions.map((s, i) => (
                  <div key={i} style={{ padding: "10px 14px", background: "rgba(16,185,129,0.06)", borderRadius: "8px", marginBottom: "8px", fontSize: "0.85rem", color: "var(--eco-text)", lineHeight: 1.5 }} dangerouslySetInnerHTML={{ __html: s.replace(/\*\*(.*?)\*\*/g, "<strong style='color:#34d399'>$1</strong>") }} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
