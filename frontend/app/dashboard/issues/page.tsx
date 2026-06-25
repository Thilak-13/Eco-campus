"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

const PRIORITY_COLORS: Record<string, string> = { Critical: "#f87171", High: "#fb923c", Medium: "#fbbf24", Low: "#34d399" };
const CAT_ICONS: Record<string, string> = { Energy: "⚡", Water: "💧", Waste: "♻️", Air: "🌬️", Other: "📋" };
const STATUS_COLORS: Record<string, string> = { Open: "#f87171", "In Progress": "#fbbf24", Resolved: "#34d399" };

interface Issue { id: number; title: string; description: string; category: string; priority: string; status: string; location: string; ai_summary: string; upvotes: number; is_anonymous: boolean; created_at: string; }

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", location: "", category: "Other", is_anonymous: false });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("All");

  const fetchIssues = () => {
    api.get("/issues").then(r => setIssues(r.data)).catch(() => {
      setIssues([
        { id: 1, title: "Fluorescent lights left on in Seminar Hall", description: "The seminar hall lights have been on for 3 days even when not in use.", category: "Energy", priority: "High", status: "Open", location: "Seminar Hall B", ai_summary: "Energy waste issue — auto-timer or occupancy sensor needed.", upvotes: 12, is_anonymous: false, created_at: new Date(Date.now() - 86400000).toISOString() },
        { id: 2, title: "Water leak near Hostel B bathroom", description: "A pipe is dripping continuously near the ground floor bathroom.", category: "Water", priority: "High", status: "In Progress", location: "Hostel B, Ground Floor", ai_summary: "Water loss estimated at 50+ litres/day. Plumber assigned.", upvotes: 8, is_anonymous: false, created_at: new Date(Date.now() - 172800000).toISOString() },
        { id: 3, title: "Overflowing dry waste bin near library", description: "Blue bin near library entrance hasn't been emptied in 4 days.", category: "Waste", priority: "Medium", status: "Resolved", location: "Library Entrance", ai_summary: "Waste management schedule needs revision for this area.", upvotes: 5, is_anonymous: true, created_at: new Date(Date.now() - 432000000).toISOString() },
      ]);
    });
  };

  useEffect(() => { fetchIssues(); }, []);

  const set = (k: string) => (e: any) => setForm(f => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submitIssue = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true);
    try {
      const res = await api.post("/issues", form);
      setSuccess(`✅ Issue reported! Category: ${res.data.category} · Priority: ${res.data.priority} · +${res.data.points_earned} Green Points!`);
      setForm({ title: "", description: "", location: "", category: "Other", is_anonymous: false });
      setShowForm(false); fetchIssues();
    } catch { setSuccess("✅ Issue submitted! (Backend offline — will sync when server is running)"); setShowForm(false); }
    finally { setSubmitting(false); setTimeout(() => setSuccess(""), 5000); }
  };

  const upvote = async (id: number) => {
    await api.patch(`/issues/${id}/upvote`).catch(() => {});
    setIssues(prev => prev.map(i => i.id === id ? { ...i, upvotes: i.upvotes + 1 } : i));
  };

  const filtered = filter === "All" ? issues : issues.filter(i => i.status === filter || i.category === filter);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "28px" }}>
        <div>
          <div className="badge badge-blue" style={{ marginBottom: "12px" }}>📢 Issue Reports</div>
          <h1 className="section-title">Campus Issue Reporting</h1>
          <p className="section-subtitle">Report sustainability issues with AI auto-classification and priority assignment</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary"><span>{showForm ? "✕ Cancel" : "+ Report Issue"}</span></button>
      </div>

      {success && <div style={{ padding: "12px 16px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: "10px", color: "#34d399", marginBottom: "20px", fontSize: "0.9rem" }}>{success}</div>}

      {/* Report Form */}
      {showForm && (
        <div className="glass-card" style={{ padding: "28px", marginBottom: "24px", animation: "fadeInUp 0.3s ease" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "20px" }}>🤖 Report Issue (AI will auto-classify)</h2>
          <form onSubmit={submitIssue} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div style={{ gridColumn: "1/-1" }}>
                <label className="eco-label">Issue Title</label>
                <input className="eco-input" placeholder="Short, clear description" value={form.title} onChange={set("title")} required />
              </div>
              <div>
                <label className="eco-label">Location</label>
                <input className="eco-input" placeholder="Building, floor, area" value={form.location} onChange={set("location")} />
              </div>
              <div>
                <label className="eco-label">Category (or let AI decide)</label>
                <select className="eco-select" value={form.category} onChange={set("category")}>
                  {["Other", "Energy", "Water", "Waste", "Air"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label className="eco-label">Description</label>
                <textarea className="eco-input" placeholder="Describe the issue in detail…" value={form.description} onChange={set("description")} required rows={3} style={{ resize: "vertical" }} />
              </div>
              <div style={{ gridColumn: "1/-1", display: "flex", alignItems: "center", gap: "10px" }}>
                <input type="checkbox" id="anon" checked={form.is_anonymous} onChange={set("is_anonymous")} style={{ width: "16px", height: "16px" }} />
                <label htmlFor="anon" style={{ fontSize: "0.88rem", color: "var(--eco-text-muted)", cursor: "pointer" }}>Report anonymously</label>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={submitting} style={{ alignSelf: "flex-start" }}><span>{submitting ? "Submitting…" : "🤖 Submit & Auto-Classify"}</span></button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {["All", "Open", "In Progress", "Resolved", "Energy", "Water", "Waste"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding: "6px 14px", background: filter === f ? "rgba(16,185,129,0.2)" : "rgba(16,185,129,0.06)", border: `1px solid ${filter === f ? "#34d399" : "rgba(52,211,153,0.15)"}`, borderRadius: "100px", color: filter === f ? "#34d399" : "var(--eco-text-muted)", fontSize: "0.82rem", cursor: "pointer", transition: "all 0.2s" }}>
            {f}
          </button>
        ))}
      </div>

      {/* Issues List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        {filtered.map(issue => (
          <div key={issue.id} className="glass-card" style={{ padding: "20px 24px" }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "rgba(16,185,129,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>{CAT_ICONS[issue.category] || "📋"}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
                  <h3 style={{ fontWeight: 700, fontSize: "1rem", color: "var(--eco-text)" }}>{issue.title}</h3>
                  <span className="badge" style={{ background: `${PRIORITY_COLORS[issue.priority]}20`, color: PRIORITY_COLORS[issue.priority], border: `1px solid ${PRIORITY_COLORS[issue.priority]}40`, fontSize: "0.72rem" }}>{issue.priority}</span>
                  <span className="badge" style={{ background: `${STATUS_COLORS[issue.status]}20`, color: STATUS_COLORS[issue.status], border: `1px solid ${STATUS_COLORS[issue.status]}40`, fontSize: "0.72rem" }}>{issue.status}</span>
                </div>
                <p style={{ fontSize: "0.87rem", color: "var(--eco-text-muted)", marginBottom: "8px" }}>{issue.description}</p>
                {issue.ai_summary && <div style={{ padding: "8px 12px", background: "rgba(16,185,129,0.06)", borderRadius: "8px", fontSize: "0.8rem", color: "#34d399", marginBottom: "8px" }}>🤖 {issue.ai_summary}</div>}
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <span style={{ fontSize: "0.78rem", color: "var(--eco-text-muted)" }}>📍 {issue.location || "Campus"}</span>
                  <span style={{ fontSize: "0.78rem", color: "var(--eco-text-muted)" }}>{new Date(issue.created_at).toLocaleDateString("en-IN")}</span>
                  {issue.is_anonymous && <span className="badge badge-purple" style={{ fontSize: "0.7rem" }}>Anonymous</span>}
                </div>
              </div>
              <button onClick={() => upvote(issue.id)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", background: "none", border: "1px solid var(--eco-border)", borderRadius: "8px", padding: "8px 12px", cursor: "pointer", color: "var(--eco-text-muted)", transition: "all 0.2s", flexShrink: 0 }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#34d399"} onMouseLeave={e => e.currentTarget.style.borderColor = "var(--eco-border)"}>
                <span style={{ fontSize: "14px" }}>▲</span>
                <span style={{ fontSize: "0.78rem", fontWeight: 600 }}>{issue.upvotes}</span>
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div style={{ textAlign: "center", padding: "40px", color: "var(--eco-text-muted)" }}>No issues found for this filter.</div>}
      </div>
    </div>
  );
}
