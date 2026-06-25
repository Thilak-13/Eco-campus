"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

const MOCK = [
  { rank:1, department:"Computer Science", green_score:94, energy_saved_kwh:750, water_saved_kl:42.5, issues_resolved:14, events_participated:7, badge:"🏆 Platinum" },
  { rank:2, department:"Biotechnology",     green_score:89, energy_saved_kwh:620, water_saved_kl:38.1, issues_resolved:12, events_participated:8, badge:"🥇 Gold" },
  { rank:3, department:"Civil Engineering", green_score:83, energy_saved_kwh:580, water_saved_kl:35.0, issues_resolved:10, events_participated:6, badge:"🥇 Gold" },
  { rank:4, department:"Electrical Engineering", green_score:78, energy_saved_kwh:510, water_saved_kl:29.8, issues_resolved:9, events_participated:5, badge:"🥈 Silver" },
  { rank:5, department:"Mechanical Engineering", green_score:74, energy_saved_kwh:450, water_saved_kl:26.4, issues_resolved:7, events_participated:4, badge:"🥈 Silver" },
  { rank:6, department:"MBA",              green_score:68, energy_saved_kwh:380, water_saved_kl:22.1, issues_resolved:6, events_participated:5, badge:"🥈 Silver" },
  { rank:7, department:"Physics",          green_score:62, energy_saved_kwh:290, water_saved_kl:18.0, issues_resolved:4, events_participated:3, badge:"🥉 Bronze" },
  { rank:8, department:"Chemistry",        green_score:57, energy_saved_kwh:240, water_saved_kl:14.5, issues_resolved:3, events_participated:2, badge:"🥉 Bronze" },
];

const RANK_COLORS = ["#f0952b", "#adb5bd", "#cd7f32", "#64748b"];

export default function LeaderboardPage() {
  const [data, setData] = useState(MOCK);

  useEffect(() => {
    api.get("/leaderboard").then(r => setData(r.data)).catch(() => {});
  }, []);

  const top3 = data.slice(0, 3);
  const rest = data.slice(3);

  return (
    <div>
      <div style={{ marginBottom: "28px" }}>
        <div className="badge badge-yellow" style={{ marginBottom: "12px", background: "rgba(251,191,36,0.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,0.2)" }}>🏆 Green Score</div>
        <h1 className="section-title">Department Leaderboard</h1>
        <p className="section-subtitle">Ranked by composite Green Score — energy saved, water conserved, issues resolved, events participated</p>
      </div>

      {/* Podium */}
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: "20px", marginBottom: "40px" }}>
        {[top3[1], top3[0], top3[2]].map((dept, podiumIdx) => {
          if (!dept) return null;
          const heights = [140, 180, 120];
          const colors = ["#adb5bd", "#f0952b", "#cd7f32"];
          return (
            <div key={dept.rank} style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>{dept.badge.split(" ")[0]}</div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "4px", color: "var(--eco-text)" }}>{dept.department}</div>
              <div style={{ fontWeight: 900, fontSize: "1.4rem", color: colors[podiumIdx] }}>{dept.green_score}</div>
              <div style={{ fontSize: "0.72rem", color: "var(--eco-text-muted)", marginBottom: "8px" }}>pts</div>
              <div style={{ width: "100px", height: `${heights[podiumIdx]}px`, background: `${colors[podiumIdx]}22`, border: `2px solid ${colors[podiumIdx]}44`, borderRadius: "12px 12px 0 0", display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "12px" }}>
                <span style={{ fontWeight: 800, fontSize: "1.5rem", color: colors[podiumIdx] }}>{podiumIdx === 1 ? "1" : podiumIdx === 0 ? "2" : "3"}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Table */}
      <div className="glass-card" style={{ padding: "0", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--eco-border)" }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem" }}>📊 Full Rankings</h2>
        </div>
        <table className="eco-table">
          <thead>
            <tr>
              <th>Rank</th><th>Department</th><th>Green Score</th><th>⚡ Energy Saved</th><th>💧 Water Saved</th><th>📢 Issues</th><th>🎉 Events</th><th>Badge</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={d.department}>
                <td>
                  <div style={{ width: "30px", height: "30px", borderRadius: "8px", background: `${RANK_COLORS[Math.min(i,3)]}22`, color: RANK_COLORS[Math.min(i,3)], display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "0.9rem" }}>{d.rank}</div>
                </td>
                <td style={{ fontWeight: 600 }}>{d.department}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{ flex: 1, height: "6px", background: "var(--eco-slate-3)", borderRadius: "100px", overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${d.green_score}%`, background: "linear-gradient(90deg,#059669,#0d9488)", borderRadius: "100px" }} />
                    </div>
                    <span style={{ fontWeight: 700, color: "#34d399", minWidth: "36px" }}>{d.green_score}</span>
                  </div>
                </td>
                <td>{d.energy_saved_kwh} kWh</td>
                <td>{d.water_saved_kl} kL</td>
                <td>{d.issues_resolved}</td>
                <td>{d.events_participated}</td>
                <td><span style={{ fontSize: "0.8rem" }}>{d.badge}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
