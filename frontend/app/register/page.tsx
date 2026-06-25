"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const DEPARTMENTS = ["Computer Science","Mechanical Engineering","Civil Engineering","Electrical Engineering","Biotechnology","MBA","Physics","Chemistry","Architecture","Information Technology"];
const ROLES = [{v:"student",l:"Student"},{v:"faculty",l:"Faculty"},{v:"admin",l:"Admin"}];

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({name:"",email:"",password:"",role:"student",department:"",college:"SRM Institute of Technology, Chennai"});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (e: any) => setForm(f => ({...f,[k]:e.target.value}));

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setLoading(true); setError("");
    try { await register(form); router.push("/dashboard"); }
    catch(err: any) { setError(err?.response?.data?.detail || "Registration failed. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      <div style={{position:"absolute",top:"10%",right:"15%",width:"280px",height:"280px",background:"radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)",borderRadius:"50%",pointerEvents:"none"}}/>

      <div className="glass-card animate-fade-up" style={{width:"100%",maxWidth:"500px",padding:"40px"}}>
        <div style={{textAlign:"center",marginBottom:"28px"}}>
          <div style={{width:"52px",height:"52px",background:"linear-gradient(135deg,#059669,#0d9488)",borderRadius:"14px",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",fontSize:"26px"}}>🌱</div>
          <h1 style={{fontSize:"1.5rem",fontWeight:800,fontFamily:"var(--font-inter)",background:"linear-gradient(135deg,#34d399,#5eead4)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Join EcoCampus AI</h1>
          <p style={{color:"var(--eco-text-muted)",fontSize:"0.85rem",marginTop:"4px"}}>Create your sustainability account</p>
        </div>

        <form onSubmit={handleSubmit} style={{display:"flex",flexDirection:"column",gap:"16px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"16px"}}>
            <div style={{gridColumn:"1/-1"}}>
              <label className="eco-label">Full Name</label>
              <input className="eco-input" placeholder="Ananya Krishnan" value={form.name} onChange={set("name")} required/>
            </div>
            <div>
              <label className="eco-label">Role</label>
              <select className="eco-select" value={form.role} onChange={set("role")}>
                {ROLES.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
              </select>
            </div>
            <div>
              <label className="eco-label">Department</label>
              <select className="eco-select" value={form.department} onChange={set("department")}>
                <option value="">Select department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div style={{gridColumn:"1/-1"}}>
              <label className="eco-label">College / Institution</label>
              <input className="eco-input" placeholder="SRM Institute of Technology, Chennai" value={form.college} onChange={set("college")}/>
            </div>
            <div style={{gridColumn:"1/-1"}}>
              <label className="eco-label">Email Address</label>
              <input type="email" className="eco-input" placeholder="you@college.edu.in" value={form.email} onChange={set("email")} required/>
            </div>
            <div style={{gridColumn:"1/-1"}}>
              <label className="eco-label">Password</label>
              <input type="password" className="eco-input" placeholder="Min. 6 characters" value={form.password} onChange={set("password")} required minLength={6}/>
            </div>
          </div>

          {error && <div style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:"8px",padding:"10px 14px",color:"#f87171",fontSize:"0.85rem"}}>{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading} style={{justifyContent:"center",marginTop:"4px",opacity:loading?0.7:1}}>
            <span>{loading ? "Creating account…" : "Create Account 🌿"}</span>
          </button>
        </form>

        <p style={{textAlign:"center",marginTop:"20px",fontSize:"0.88rem",color:"var(--eco-text-muted)"}}>
          Already have an account?{" "}
          <Link href="/login" style={{color:"var(--eco-green-light)",textDecoration:"none",fontWeight:600}}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
