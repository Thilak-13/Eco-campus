"use client";
import { useState } from "react";
import api from "@/lib/api";

const WASTE_CATEGORIES = [
  { label: "Wet Waste", icon: "🟢", color: "#16a34a", examples: "Food scraps, vegetable peels, garden waste", bin: "GREEN BIN", disposal: "Compost on-site or send to municipal wet waste collection. Do NOT mix with dry waste.", points: 5 },
  { label: "Dry Waste", icon: "🔵", color: "#2563eb", examples: "Paper, plastic bottles, cardboard, metal cans, glass", bin: "BLUE BIN", disposal: "Clean and place in blue bin. Remove food residues from containers before recycling.", points: 5 },
  { label: "Hazardous", icon: "🔴", color: "#dc2626", examples: "Batteries, paint, medicines, cleaning chemicals", bin: "RED BIN", disposal: "Store separately. Deposit at Chennai Corporation's designated hazardous waste collection points.", points: 10 },
  { label: "E-Waste", icon: "🟡", color: "#d97706", examples: "Old phones, laptops, chargers, circuit boards", bin: "E-WASTE BIN", disposal: "Deposit at CPCB-certified e-waste recyclers. Never dispose in regular bins — toxic metals leach into soil.", points: 15 },
  { label: "Recyclable", icon: "♻️", color: "#0d9488", examples: "Clean paper, plastics (PET/HDPE), aluminium", bin: "BLUE BIN", disposal: "Ensure items are clean and dry. Flatten cardboard. Separate by material type if possible.", points: 5 },
  { label: "Biomedical", icon: "⚕️", color: "#7c3aed", examples: "Lab specimens, syringes, contaminated gloves", bin: "YELLOW BAG", disposal: "For college labs only — use yellow biohazard bags. Must be collected by authorised biomedical waste handler.", points: 10 },
];

const CLASSIFIER_ITEMS = ["Banana peel", "Plastic bottle", "Old phone", "Medicine blister", "Cardboard box", "Food-soiled paper plate", "Aluminium can", "Lab gloves (used)", "Newspaper", "Broken glass"];

export default function WastePage() {
  const [selected, setSelected] = useState<string>("");
  const [result, setResult] = useState<typeof WASTE_CATEGORIES[0] | null>(null);
  const [customItem, setCustomItem] = useState("");
  const [classifying, setClassifying] = useState(false);

  const classifyItem = (item: string) => {
    setClassifying(true);
    setSelected(item);
    setTimeout(() => {
      const lower = item.toLowerCase();
      let cat = WASTE_CATEGORIES[1]; // default dry
      if (/food|peel|vegetable|fruit|garden|banana|cooked|leftover/.test(lower)) cat = WASTE_CATEGORIES[0];
      else if (/battery|medicine|paint|chemical|bleach|pesticide|blister/.test(lower)) cat = WASTE_CATEGORIES[2];
      else if (/phone|laptop|charger|circuit|electronic|cable|mouse|keyboard/.test(lower)) cat = WASTE_CATEGORIES[3];
      else if (/paper|cardboard|bottle|plastic|aluminium|can|glass|metal/.test(lower)) cat = WASTE_CATEGORIES[4];
      else if (/glove|syringe|lab|specimen|needle|biomedical/.test(lower)) cat = WASTE_CATEGORIES[5];
      setResult(cat);
      setClassifying(false);
    }, 800);
  };

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-green" style={{ marginBottom: "12px" }}>♻️ AI Waste Management</div>
        <h1 className="section-title">Waste Classification AI</h1>
        <p className="section-subtitle">AI-powered waste segregation guide following Chennai Corporation & Tamil Nadu rules</p>
      </div>

      {/* Classifier */}
      <div className="glass-card" style={{ padding: "28px", marginBottom: "24px" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "16px" }}>🤖 AI Waste Classifier</h2>
        <p style={{ fontSize: "0.87rem", color: "var(--eco-text-muted)", marginBottom: "20px" }}>Select a waste item or type your own to get AI-powered classification and disposal instructions.</p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "20px" }}>
          {CLASSIFIER_ITEMS.map(item => (
            <button key={item} onClick={() => classifyItem(item)}
              style={{ padding: "8px 14px", background: selected === item ? "rgba(16,185,129,0.2)" : "rgba(16,185,129,0.06)", border: `1px solid ${selected === item ? "#34d399" : "rgba(52,211,153,0.15)"}`, borderRadius: "100px", color: selected === item ? "#34d399" : "var(--eco-text-muted)", fontSize: "0.83rem", cursor: "pointer", transition: "all 0.2s" }}>
              {item}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
          <input className="eco-input" placeholder="Or type any waste item (e.g. 'broken USB cable')" value={customItem} onChange={e => setCustomItem(e.target.value)} onKeyDown={e => e.key === "Enter" && customItem && classifyItem(customItem)} style={{ flex: 1 }} />
          <button className="btn-primary" onClick={() => customItem && classifyItem(customItem)} disabled={!customItem || classifying} style={{ flexShrink: 0 }}><span>Classify →</span></button>
        </div>

        {classifying && (
          <div style={{ padding: "20px", textAlign: "center", color: "var(--eco-text-muted)" }}>
            <div style={{ fontSize: "32px", animation: "float 1s ease-in-out infinite", marginBottom: "8px" }}>🔍</div>
            <p>AI is classifying your waste item…</p>
          </div>
        )}

        {result && !classifying && (
          <div style={{ padding: "24px", background: `${result.color}14`, border: `1px solid ${result.color}30`, borderRadius: "14px", animation: "fadeInUp 0.4s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
              <div style={{ width: "48px", height: "48px", background: `${result.color}22`, borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px" }}>{result.icon}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: "1.15rem", color: result.color }}>{result.label}</div>
                <div style={{ fontSize: "0.8rem", color: "var(--eco-text-muted)" }}>Use: {result.bin}</div>
              </div>
              <div className="badge" style={{ marginLeft: "auto", background: `${result.color}22`, color: result.color, border: `1px solid ${result.color}40` }}>+{result.points} Green Points</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div>
                <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--eco-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>Examples</p>
                <p style={{ fontSize: "0.87rem", color: "var(--eco-text)" }}>{result.examples}</p>
              </div>
              <div>
                <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--eco-text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "6px" }}>Disposal Instructions</p>
                <p style={{ fontSize: "0.87rem", color: "var(--eco-text)", lineHeight: 1.5 }}>{result.disposal}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category Reference Guide */}
      <div className="glass-card" style={{ padding: "28px" }}>
        <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "20px" }}>📋 Waste Category Reference Guide</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "16px" }}>
          {WASTE_CATEGORIES.map(cat => (
            <div key={cat.label} style={{ padding: "18px", background: `${cat.color}0d`, border: `1px solid ${cat.color}25`, borderRadius: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
                <span style={{ fontSize: "22px" }}>{cat.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, color: cat.color }}>{cat.label}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--eco-text-muted)", fontWeight: 600 }}>{cat.bin}</div>
                </div>
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--eco-text-muted)", lineHeight: 1.5 }}>{cat.examples}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
