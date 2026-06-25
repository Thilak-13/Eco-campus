"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const STATS = [
  { num: "50K+", label: "Students Impacted", icon: "👩‍🎓" },
  { num: "30%", label: "Energy Reduction", icon: "⚡" },
  { num: "200+", label: "Documents in RAG KB", icon: "📚" },
  { num: "17", label: "SDG Goals Aligned", icon: "🎯" },
];

const FEATURES = [
  { icon: "🤖", title: "AI Sustainability Chatbot", desc: "IBM Granite RAG assistant trained on Chennai municipal policies, IGBC guidelines, and energy conservation data.", color: "#059669" },
  { icon: "⚡", title: "Energy Monitoring", desc: "Real-time building-wise electricity tracking with AI-generated optimization suggestions and trend analysis.", color: "#0d9488" },
  { icon: "💧", title: "Water Usage Dashboard", desc: "Monthly water consumption tracking across campus locations with anomaly detection and conservation tips.", color: "#0284c7" },
  { icon: "♻️", title: "Waste Classification", desc: "AI-powered waste categorization (wet/dry/hazardous/e-waste) with disposal instructions and analytics.", color: "#7c3aed" },
  { icon: "🌍", title: "Carbon Calculator", desc: "Calculate your campus carbon footprint (Scope 1, 2, 3) using GHG Protocol methodology with reduction suggestions.", color: "#dc2626" },
  { icon: "🏆", title: "Green Score Leaderboard", desc: "Gamified department rankings based on sustainability metrics — energy saved, issues resolved, events joined.", color: "#d97706" },
  { icon: "📢", title: "Issue Reporting", desc: "Report campus sustainability issues with AI auto-classification, priority assignment, and status tracking.", color: "#0891b2" },
  { icon: "📊", title: "SDG Analytics", desc: "Track progress across SDG 6, 7, 11, 12, 13 with AI-generated monthly sustainability reports.", color: "#16a34a" },
];

const SDGS = [
  { num: 11, name: "Sustainable Cities", color: "#f0952b", icon: "🏙️" },
  { num: 7,  name: "Clean Energy",       color: "#fcc30b", icon: "☀️" },
  { num: 6,  name: "Clean Water",        color: "#26bde2", icon: "💧" },
  { num: 12, name: "Responsible Consumption", color: "#bf8b2e", icon: "♻️" },
  { num: 13, name: "Climate Action",     color: "#3f7e44", icon: "🌱" },
];

function CountUp({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const inc = target / 60;
    const t = setInterval(() => {
      start += inc;
      if (start >= target) { setVal(target); clearInterval(t); }
      else setVal(Math.floor(start));
    }, 20);
    return () => clearInterval(t);
  }, [target]);
  return <span>{val}{suffix}</span>;
}

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", overflowX: "hidden" }}>
      {/* ── Navigation ── */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: "rgba(15,23,42,0.85)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(52,211,153,0.1)", padding: "16px 48px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "24px" }}>🌿</span>
          <span style={{ fontWeight: 800, fontSize: "1.2rem", fontFamily: "var(--font-inter)", background: "linear-gradient(135deg,#34d399,#5eead4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>EcoCampus AI</span>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <Link href="/login" className="btn-secondary" style={{ padding: "8px 20px", fontSize: "0.88rem" }}>Sign In</Link>
          <Link href="/register" className="btn-primary" style={{ padding: "8px 20px", fontSize: "0.88rem" }}><span>Get Started</span></Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="gradient-hero" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "120px 24px 80px" }}>
        {/* Floating orbs */}
        <div style={{ position: "absolute", top: "20%", left: "8%", width: "350px", height: "350px", background: "radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)", borderRadius: "50%", animation: "float 6s ease-in-out infinite" }} />
        <div style={{ position: "absolute", bottom: "25%", right: "8%", width: "280px", height: "280px", background: "radial-gradient(circle, rgba(13,148,136,0.1) 0%, transparent 70%)", borderRadius: "50%", animation: "float 8s ease-in-out infinite reverse" }} />

        <div className="badge badge-green animate-fade-up" style={{ marginBottom: "24px", fontSize: "0.82rem", padding: "6px 14px" }}>
          🏆 1M1B × IBM SkillsBuild × AICTE Virtual Internship
        </div>

        <h1 className="animate-fade-up" style={{ fontSize: "clamp(2.5rem,6vw,4.5rem)", fontWeight: 900, fontFamily: "var(--font-inter)", lineHeight: 1.1, marginBottom: "24px", animationDelay: "0.1s" }}>
          <span style={{ background: "linear-gradient(135deg,#ffffff,#e2e8f0)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Making Indian Campuses</span>
          <br />
          <span style={{ background: "linear-gradient(135deg,#34d399,#5eead4,#38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Greener with AI 🌿</span>
        </h1>

        <p className="animate-fade-up" style={{ fontSize: "1.15rem", color: "var(--eco-text-muted)", maxWidth: "640px", lineHeight: 1.7, marginBottom: "40px", animationDelay: "0.2s" }}>
          EcoCampus AI combines <strong style={{ color: "#34d399" }}>IBM Granite RAG</strong> with real-time sustainability analytics to help Chennai colleges track energy, water, waste, and carbon footprint — and take meaningful climate action.
        </p>

        <div className="animate-fade-up" style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center", marginBottom: "64px", animationDelay: "0.3s" }}>
          <Link href="/register" className="btn-primary" style={{ fontSize: "1rem", padding: "14px 32px" }}><span>🚀 Start Free Now</span></Link>
          <Link href="/login" className="btn-secondary" style={{ fontSize: "1rem", padding: "14px 32px" }}>View Dashboard →</Link>
        </div>

        {/* Hero Stats */}
        <div className="animate-fade-up" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "16px", maxWidth: "800px", width: "100%", animationDelay: "0.4s" }}>
          {STATS.map(s => (
            <div key={s.label} className="glass-card" style={{ padding: "20px 16px", textAlign: "center" }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{s.icon}</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, background: "linear-gradient(135deg,#34d399,#5eead4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.num}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--eco-text-muted)", marginTop: "4px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SDG Section ── */}
      <section style={{ padding: "80px 48px", background: "var(--eco-slate-2)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", textAlign: "center" }}>
          <div className="badge badge-green" style={{ marginBottom: "16px" }}>UN Sustainable Development Goals</div>
          <h2 style={{ fontSize: "2.2rem", fontWeight: 800, fontFamily: "var(--font-inter)", color: "white", marginBottom: "12px" }}>SDG-Aligned Platform</h2>
          <p style={{ color: "var(--eco-text-muted)", maxWidth: "560px", margin: "0 auto 48px", lineHeight: 1.7 }}>Every feature in EcoCampus AI directly maps to one or more UN SDGs, ensuring your campus actions count toward global sustainability goals.</p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            {SDGS.map(sdg => (
              <div key={sdg.num} className="glass-card" style={{ padding: "24px 28px", textAlign: "center", minWidth: "160px" }}>
                <div style={{ fontSize: "32px", marginBottom: "8px" }}>{sdg.icon}</div>
                <div style={{ width: "48px", height: "48px", borderRadius: "10px", background: sdg.color, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", fontWeight: 800, color: "white", fontSize: "1.1rem" }}>{sdg.num}</div>
                <div style={{ fontSize: "0.82rem", color: "var(--eco-text-muted)", fontWeight: 500 }}>{sdg.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: "80px 48px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <div className="badge badge-green" style={{ marginBottom: "16px" }}>Platform Features</div>
          <h2 style={{ fontSize: "2.2rem", fontWeight: 800, fontFamily: "var(--font-inter)", color: "white", marginBottom: "12px" }}>Everything Your Campus Needs</h2>
          <p style={{ color: "var(--eco-text-muted)", maxWidth: "520px", margin: "0 auto" }}>From AI chatbots to real-time dashboards, EcoCampus AI delivers all the tools for a sustainable, data-driven campus.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "20px" }}>
          {FEATURES.map((f, i) => (
            <div key={f.title} className="glass-card" style={{ padding: "28px 24px", animationDelay: `${i * 0.05}s` }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: `${f.color}22`, border: `1px solid ${f.color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", marginBottom: "16px" }}>{f.icon}</div>
              <h3 style={{ fontWeight: 700, fontSize: "1.05rem", color: "white", marginBottom: "8px", fontFamily: "var(--font-inter)" }}>{f.title}</h3>
              <p style={{ fontSize: "0.87rem", color: "var(--eco-text-muted)", lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "80px 48px", textAlign: "center", background: "linear-gradient(135deg, rgba(5,150,105,0.1) 0%, rgba(13,148,136,0.08) 100%)", borderTop: "1px solid var(--eco-border)", borderBottom: "1px solid var(--eco-border)" }}>
        <h2 style={{ fontSize: "2.5rem", fontWeight: 900, fontFamily: "var(--font-inter)", color: "white", marginBottom: "16px" }}>Ready to Green Your Campus?</h2>
        <p style={{ color: "var(--eco-text-muted)", fontSize: "1.05rem", marginBottom: "40px" }}>Join thousands of students and faculty driving sustainable change with AI.</p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
          <Link href="/register" className="btn-primary" style={{ fontSize: "1.05rem", padding: "14px 36px" }}><span>🌿 Create Free Account</span></Link>
          <Link href="/login" className="btn-secondary" style={{ fontSize: "1.05rem", padding: "14px 36px" }}>View Demo →</Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ padding: "32px 48px", borderTop: "1px solid var(--eco-border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "20px" }}>🌿</span>
          <span style={{ fontWeight: 700, color: "var(--eco-text-muted)" }}>EcoCampus AI</span>
        </div>
        <div style={{ fontSize: "0.82rem", color: "var(--eco-text-muted)", textAlign: "center" }}>
          Built for 1M1B × IBM SkillsBuild × AICTE AI + Sustainability Internship · Chennai, India
        </div>
        <div style={{ fontSize: "0.82rem", color: "var(--eco-text-muted)" }}>Powered by IBM Granite 🤖</div>
      </footer>
    </div>
  );
}
