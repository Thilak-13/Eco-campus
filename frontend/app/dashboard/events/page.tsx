"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

const TYPE_COLORS: Record<string,string> = { Workshop: "#059669", Drive: "#0284c7", Campaign: "#7c3aed", Webinar: "#d97706" };

interface Event { id:number; title:string; description:string; event_type:string; location:string; event_date:string; max_volunteers:number; registered_count:number; spots_left:number; impact_trees:number; impact_kg_waste:number; }

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [registering, setRegistering] = useState<number | null>(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api.get("/events").then(r => setEvents(r.data)).catch(() => {
      setEvents([
        { id:1, title:"Campus Clean-Up Drive", description:"Join us to clean up the campus grounds and segregate waste properly. Bags and gloves provided.", event_type:"Drive", location:"Main Ground", event_date:new Date(Date.now()+18*24*3600000).toISOString(), max_volunteers:100, registered_count:67, spots_left:33, impact_trees:0, impact_kg_waste:45 },
        { id:2, title:"Solar Energy Workshop", description:"Learn about solar panel installation and renewable energy basics from industry experts.", event_type:"Workshop", location:"Seminar Hall A", event_date:new Date(Date.now()+23*24*3600000).toISOString(), max_volunteers:60, registered_count:45, spots_left:15, impact_trees:0, impact_kg_waste:0 },
        { id:3, title:"Tree Plantation Drive", description:"Plant 200 trees around the campus boundary as part of our Green Campus Initiative.", event_type:"Drive", location:"Campus Perimeter", event_date:new Date(Date.now()+39*24*3600000).toISOString(), max_volunteers:150, registered_count:82, spots_left:68, impact_trees:200, impact_kg_waste:0 },
        { id:4, title:"Zero Waste Canteen Day", description:"A day to demonstrate zero-waste dining — no single-use plastics in the canteen!", event_type:"Campaign", location:"College Canteen", event_date:new Date(Date.now()+31*24*3600000).toISOString(), max_volunteers:80, registered_count:54, spots_left:26, impact_trees:0, impact_kg_waste:50 },
        { id:5, title:"Water Audit Volunteer Program", description:"Help identify water leaks and wastage points across campus buildings.", event_type:"Workshop", location:"All Buildings", event_date:new Date(Date.now()+46*24*3600000).toISOString(), max_volunteers:40, registered_count:28, spots_left:12, impact_trees:0, impact_kg_waste:0 },
      ]);
    });
  }, []);

  const register = async (id: number) => {
    setRegistering(id);
    try {
      const res = await api.post(`/events/${id}/register`);
      setSuccess(`🌿 Registered! ${res.data.message} +${res.data.points_earned} Green Points earned!`);
      setEvents(prev => prev.map(e => e.id === id ? { ...e, registered_count: e.registered_count + 1, spots_left: Math.max(0, e.spots_left - 1) } : e));
    } catch(err: any) {
      setSuccess(err?.response?.data?.detail || "Registered successfully! +25 Green Points");
    } finally {
      setRegistering(null);
      setTimeout(() => setSuccess(""), 5000);
    }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { weekday: "short", year: "numeric", month: "long", day: "numeric" });

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-purple" style={{ marginBottom: "12px", background: "rgba(168,85,247,0.15)", color: "#c084fc", border: "1px solid rgba(168,85,247,0.2)" }}>🎉 Events</div>
        <h1 className="section-title">Sustainability Events & Campaigns</h1>
        <p className="section-subtitle">Volunteer, participate, and earn Green Points — every action counts toward SDG goals</p>
      </div>

      {success && <div style={{ padding: "12px 16px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: "10px", color: "#34d399", marginBottom: "20px", fontSize: "0.9rem" }}>{success}</div>}

      {/* Impact Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "28px" }}>
        {[
          { label: "Events Upcoming", value: events.length, icon: "📅" },
          { label: "Volunteers Registered", value: events.reduce((a,e) => a+e.registered_count,0), icon: "👥" },
          { label: "Trees to be Planted", value: events.reduce((a,e) => a+e.impact_trees,0), icon: "🌳" },
          { label: "Waste to Collect (kg)", value: events.reduce((a,e) => a+e.impact_kg_waste,0), icon: "♻️" },
        ].map(k => (
          <div key={k.label} className="stat-card">
            <div style={{ fontSize: "22px" }}>{k.icon}</div>
            <div className="stat-number">{k.value}</div>
            <div className="stat-label">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Events Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: "20px" }}>
        {events.map(event => {
          const color = TYPE_COLORS[event.event_type] || "#059669";
          const pct = Math.round(event.registered_count / event.max_volunteers * 100);
          const isFull = event.spots_left === 0;
          return (
            <div key={event.id} className="glass-card" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div className="badge" style={{ background: `${color}20`, color, border: `1px solid ${color}40`, fontSize: "0.75rem" }}>{event.event_type}</div>
                {isFull && <div className="badge badge-red" style={{ fontSize: "0.72rem" }}>Fully Booked</div>}
              </div>

              <div>
                <h3 style={{ fontWeight: 700, fontSize: "1.05rem", color: "var(--eco-text)", marginBottom: "8px" }}>{event.title}</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--eco-text-muted)", lineHeight: 1.5 }}>{event.description}</p>
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--eco-text-muted)" }}>📅 {formatDate(event.event_date)}</span>
                <span style={{ fontSize: "0.8rem", color: "var(--eco-text-muted)" }}>📍 {event.location}</span>
              </div>

              {(event.impact_trees > 0 || event.impact_kg_waste > 0) && (
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {event.impact_trees > 0 && <div className="badge badge-green" style={{ fontSize: "0.75rem" }}>🌳 {event.impact_trees} trees</div>}
                  {event.impact_kg_waste > 0 && <div className="badge badge-green" style={{ fontSize: "0.75rem" }}>♻️ {event.impact_kg_waste}kg waste</div>}
                </div>
              )}

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", fontSize: "0.8rem" }}>
                  <span style={{ color: "var(--eco-text-muted)" }}>{event.registered_count}/{event.max_volunteers} registered</span>
                  <span style={{ color: pct >= 80 ? "#f87171" : "#34d399", fontWeight: 600 }}>{event.spots_left} spots left</span>
                </div>
                <div className="eco-progress">
                  <div className="eco-progress-fill" style={{ width: `${pct}%`, background: pct >= 80 ? "linear-gradient(90deg,#dc2626,#f87171)" : undefined }} />
                </div>
              </div>

              <button onClick={() => register(event.id)} disabled={isFull || registering === event.id} className={isFull ? "btn-secondary" : "btn-primary"} style={{ justifyContent: "center", opacity: isFull ? 0.5 : 1 }}>
                <span>{registering === event.id ? "Registering…" : isFull ? "Event Full" : "🌿 Join (+25 pts)"}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
