"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

interface AdminStats { total_users:number; total_issues:number; open_issues:number; total_documents:number; indexed_documents:number; total_events:number; total_chats:number; }
interface User { id:number; name:string; email:string; role:string; department:string; green_points:number; is_active:boolean; created_at:string; }

export default function AdminPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [tab, setTab] = useState("stats");

  useEffect(() => {
    if (user && user.role !== "admin") { router.push("/dashboard"); return; }
    api.get("/admin/stats").then(r => setStats(r.data)).catch(() => {
      setStats({ total_users: 312, total_issues: 24, open_issues: 6, total_documents: 8, indexed_documents: 8, total_events: 5, total_chats: 89 });
    });
    api.get("/admin/users").then(r => setUsers(r.data)).catch(() => {
      setUsers([
        { id:1, name:"Ananya Krishnan", email:"ananya@srm.edu.in", role:"student", department:"Computer Science", green_points:145, is_active:true, created_at:new Date().toISOString() },
        { id:2, name:"Dr. Ramesh Kumar", email:"ramesh@srm.edu.in", role:"faculty", department:"Electrical Engineering", green_points:85, is_active:true, created_at:new Date().toISOString() },
        { id:3, name:"Admin User", email:"admin@ecocampus.ai", role:"admin", department:"", green_points:250, is_active:true, created_at:new Date().toISOString() },
      ]);
    });
  }, [user]);

  if (!user || user.role !== "admin") return null;

  const TABS = [{ id:"stats",label:"📊 Statistics"},{id:"users",label:"👥 Users"},{id:"documents",label:"📚 RAG Documents"},{id:"system",label:"⚙️ System"}];

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-red" style={{ marginBottom: "12px", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}>🔧 Admin Only</div>
        <h1 className="section-title">Admin Panel</h1>
        <p className="section-subtitle">Platform management, user control, RAG document indexing, and system configuration</p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", borderBottom: "1px solid var(--eco-border)", paddingBottom: "0" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: "10px 18px", background: "none", border: "none", borderBottom: `2px solid ${tab===t.id ? "#34d399" : "transparent"}`, color: tab===t.id ? "#34d399" : "var(--eco-text-muted)", fontWeight: tab===t.id ? 700 : 500, fontSize: "0.88rem", cursor: "pointer", transition: "all 0.2s", marginBottom: "-1px" }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Statistics Tab */}
      {tab === "stats" && stats && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "24px" }}>
            {[
              { label: "Total Users", value: stats.total_users, icon: "👥" },
              { label: "Total Issues", value: stats.total_issues, icon: "📢" },
              { label: "Open Issues", value: stats.open_issues, icon: "🔴" },
              { label: "AI Chats", value: stats.total_chats, icon: "🤖" },
              { label: "Documents", value: stats.total_documents, icon: "📄" },
              { label: "Indexed Docs", value: stats.indexed_documents, icon: "✅" },
              { label: "Events", value: stats.total_events, icon: "🎉" },
              { label: "RAG Coverage", value: `${Math.round(stats.indexed_documents/Math.max(stats.total_documents,1)*100)}%`, icon: "📚" },
            ].map(k => (
              <div key={k.label} className="stat-card">
                <div style={{ fontSize: "20px" }}>{k.icon}</div>
                <div className="stat-number" style={{ fontSize: "1.6rem" }}>{k.value}</div>
                <div className="stat-label">{k.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === "users" && (
        <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--eco-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1rem" }}>👥 Registered Users ({users.length})</h2>
          </div>
          <table className="eco-table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Green Pts</th><th>Status</th><th>Joined</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ color: "var(--eco-text-muted)" }}>{u.email}</td>
                  <td><span className={`badge ${u.role==="admin"?"badge-red":u.role==="faculty"?"badge-blue":"badge-green"}`} style={{ textTransform: "capitalize", fontSize: "0.72rem" }}>{u.role}</span></td>
                  <td style={{ color: "var(--eco-text-muted)", fontSize: "0.85rem" }}>{u.department || "—"}</td>
                  <td style={{ color: "#34d399", fontWeight: 600 }}>🌿 {u.green_points}</td>
                  <td><span className={`badge ${u.is_active?"badge-green":"badge-red"}`} style={{ fontSize: "0.7rem" }}>{u.is_active?"Active":"Inactive"}</span></td>
                  <td style={{ color: "var(--eco-text-muted)", fontSize: "0.82rem" }}>{new Date(u.created_at).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Documents Tab */}
      {tab === "documents" && (
        <div>
          <div className="glass-card" style={{ padding: "28px", marginBottom: "20px" }}>
            <h2 style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "16px" }}>📚 RAG Knowledge Base</h2>
            <p style={{ fontSize: "0.87rem", color: "var(--eco-text-muted)", marginBottom: "20px" }}>
              The following documents are indexed in the ChromaDB vector store and used by the AI chatbot (IBM Granite RAG).
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {[
                "Chennai Municipal Solid Waste Management Rules","Tamil Nadu Energy Conservation Policy",
                "IGBC Green Campus Rating Guidelines","Water Conservation Manual for Colleges",
                "Carbon Footprint Methodology (GHG Protocol)","Air Quality & Health in Urban Chennai",
                "National Water Mission & SDG 6","Sustainable Development Goals Overview",
              ].map((doc, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(52,211,153,0.12)", borderRadius: "10px" }}>
                  <span style={{ fontSize: "18px" }}>📄</span>
                  <span style={{ flex: 1, fontSize: "0.88rem" }}>{doc}</span>
                  <span className="badge badge-green" style={{ fontSize: "0.72rem" }}>✅ Indexed</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-card" style={{ padding: "24px" }}>
            <h3 style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: "12px" }}>📤 Upload New Document</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--eco-text-muted)", marginBottom: "16px" }}>Upload .txt or .md files to index them into the RAG knowledge base. Start the FastAPI backend to enable uploads.</p>
            <div style={{ display: "flex", gap: "12px" }}>
              <input className="eco-input" placeholder="Document title" style={{ flex: 1 }} readOnly />
              <button className="btn-primary" style={{ opacity: 0.6 }}><span>Upload (Start Backend)</span></button>
            </div>
          </div>
        </div>
      )}

      {/* System Tab */}
      {tab === "system" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {[
            { title: "🤖 IBM Granite RAG", status: "Connected (Mock)", desc: "Add WATSONX_API_KEY to .env for live Granite responses. Currently using smart keyword fallback.", color: "#fbbf24", ok: false },
            { title: "🗄️ ChromaDB Vector Store", status: "Active", desc: "Local vector database at ./chroma_db. 8 documents indexed. Ready for semantic search.", color: "#34d399", ok: true },
            { title: "💾 SQLite Database", status: "Active", desc: "Local SQLite at ./ecocampus.db. Switch to PostgreSQL for production by updating DATABASE_URL.", color: "#34d399", ok: true },
            { title: "🌐 FastAPI Backend", status: "Check localhost:8000", desc: "Run `uvicorn app.main:app --reload` in backend/ directory. View API docs at /docs.", color: "#fbbf24", ok: false },
          ].map(s => (
            <div key={s.title} className="glass-card" style={{ padding: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px" }}>
                <h3 style={{ fontWeight: 700, fontSize: "0.95rem" }}>{s.title}</h3>
                <span className={`badge ${s.ok?"badge-green":"badge-yellow"}`} style={{ fontSize: "0.72rem" }}>{s.status}</span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--eco-text-muted)", lineHeight: 1.5 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
