"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Invalid credentials. Try demo@ecocampus.ai / demo123");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: string) => {
    const demos: Record<string, [string, string]> = {
      student: ["student@ecocampus.ai", "demo123"],
      faculty: ["faculty@ecocampus.ai", "demo123"],
      admin: ["admin@ecocampus.ai", "demo123"],
    };
    const [e, p] = demos[role] || demos.student;
    setEmail(e); setPassword(p);
  };

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      {/* Background orbs */}
      <div style={{position:"absolute",top:"15%",left:"10%",width:"300px",height:"300px",background:"radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)",borderRadius:"50%",pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:"20%",right:"10%",width:"250px",height:"250px",background:"radial-gradient(circle, rgba(13,148,136,0.1) 0%, transparent 70%)",borderRadius:"50%",pointerEvents:"none"}}/>

      <div className="glass-card animate-fade-up" style={{width:"100%",maxWidth:"440px",padding:"40px"}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:"32px"}}>
          <div style={{width:"56px",height:"56px",background:"linear-gradient(135deg,#059669,#0d9488)",borderRadius:"14px",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",fontSize:"28px"}}>🌿</div>
          <h1 style={{fontSize:"1.6rem",fontWeight:800,fontFamily:"var(--font-inter)",background:"linear-gradient(135deg,#34d399,#5eead4)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>EcoCampus AI</h1>
          <p style={{color:"var(--eco-text-muted)",fontSize:"0.88rem",marginTop:"4px"}}>Sign in to your sustainability dashboard</p>
        </div>

        {/* Demo quick-fill */}
        <div style={{display:"flex",gap:"8px",marginBottom:"24px",flexWrap:"wrap"}}>
          {["student","faculty","admin"].map(role => (
            <button key={role} onClick={() => fillDemo(role)} className="badge badge-green" style={{cursor:"pointer",border:"none",background:"rgba(16,185,129,0.15)",fontSize:"0.78rem"}}>
              Demo {role}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{display:"flex",flexDirection:"column",gap:"18px"}}>
          <div>
            <label className="eco-label">Email Address</label>
            <input id="email" type="email" className="eco-input" placeholder="you@college.edu.in" value={email} onChange={e=>setEmail(e.target.value)} required/>
          </div>
          <div>
            <label className="eco-label">Password</label>
            <input id="password" type="password" className="eco-input" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} required/>
          </div>

          {error && (
            <div style={{background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.2)",borderRadius:"8px",padding:"10px 14px",color:"#f87171",fontSize:"0.85rem"}}>
              {error}
            </div>
          )}

          <button id="login-btn" type="submit" className="btn-primary" disabled={loading} style={{justifyContent:"center",opacity:loading?0.7:1}}>
            <span>{loading ? "Signing in…" : "Sign In →"}</span>
          </button>
        </form>

        <p style={{textAlign:"center",marginTop:"24px",fontSize:"0.88rem",color:"var(--eco-text-muted)"}}>
          New to EcoCampus?{" "}
          <Link href="/register" style={{color:"var(--eco-green-light)",textDecoration:"none",fontWeight:600}}>Create account</Link>
        </p>

        <div style={{marginTop:"24px",padding:"12px 16px",background:"rgba(16,185,129,0.06)",borderRadius:"10px",border:"1px solid var(--eco-border)"}}>
          <p style={{fontSize:"0.78rem",color:"var(--eco-text-muted)",textAlign:"center"}}>
            🔒 Powered by IBM Granite AI · SDG 11 Aligned · 1M1B × IBM SkillsBuild
          </p>
        </div>
      </div>
    </div>
  );
}
