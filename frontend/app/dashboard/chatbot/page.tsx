"use client";
import { useState, useRef, useEffect } from "react";
import api from "@/lib/api";

interface Message {
  role: "user" | "ai";
  text: string;
  sources?: { title: string; excerpt: string }[];
  model?: string;
  timestamp: Date;
}

const SUGGESTED_QUESTIONS = [
  "How should we segregate waste on campus in Chennai?",
  "What are Tamil Nadu's energy conservation requirements for colleges?",
  "How do I calculate my carbon footprint?",
  "What is the IGBC Green Campus rating system?",
  "How much water should our campus use per student per day?",
  "What is SDG 11 and how does it apply to my college?",
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "ai", text: "👋 Hello! I'm your **EcoCampus AI** sustainability assistant, powered by **IBM Granite RAG**.\n\nI'm trained on Chennai municipal policies, IGBC guidelines, Tamil Nadu energy conservation rules, GHG Protocol, and more. Ask me anything about campus sustainability!", sources: [], model: "IBM Granite-13B-Chat", timestamp: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (question: string) => {
    if (!question.trim() || loading) return;
    const userMsg: Message = { role: "user", text: question, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await api.post("/chatbot/ask", { question });
      const { answer, sources, model } = res.data;
      setMessages(prev => [...prev, { role: "ai", text: answer, sources, model, timestamp: new Date() }]);
    } catch {
      setMessages(prev => [...prev, { role: "ai", text: "⚠️ Backend not connected. Please start the FastAPI server to get RAG-powered responses. Run: `uvicorn app.main:app --reload` in the backend directory.", sources: [], timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  const formatText = (text: string) =>
    text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");

  return (
    <div style={{ height: "calc(100vh - 64px)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ marginBottom: "20px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
          <div style={{ width: "42px", height: "42px", background: "linear-gradient(135deg,#059669,#0d9488)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>🤖</div>
          <div>
            <h1 className="section-title" style={{ marginBottom: 0 }}>AI Sustainability Chatbot</h1>
            <p style={{ fontSize: "0.82rem", color: "var(--eco-text-muted)" }}>Powered by IBM Granite RAG · Knowledge Base: 8 sustainability documents</p>
          </div>
          <div className="badge badge-green" style={{ marginLeft: "auto", animation: "pulse-glow 2s infinite" }}>🟢 Online</div>
        </div>
      </div>

      {/* Chat window */}
      <div className="glass-card" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", padding: 0 }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "ai" && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                  <div style={{ width: "24px", height: "24px", background: "linear-gradient(135deg,#059669,#0d9488)", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>🤖</div>
                  <span style={{ fontSize: "0.75rem", color: "var(--eco-text-muted)" }}>EcoCampus AI {msg.model ? `· ${msg.model}` : ""}</span>
                </div>
              )}
              <div className={msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}>
                <div dangerouslySetInnerHTML={{ __html: formatText(msg.text) }} />
              </div>
              {msg.role === "ai" && msg.sources && msg.sources.length > 0 && (
                <div style={{ marginTop: "8px", maxWidth: "80%", display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--eco-text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>📚 Sources</span>
                  {msg.sources.map((src, j) => (
                    <div key={j} className="chat-source">
                      <strong style={{ color: "#34d399" }}>{src.title}</strong>
                      <br /><span style={{ fontSize: "0.75rem" }}>{src.excerpt}</span>
                    </div>
                  ))}
                </div>
              )}
              <span style={{ fontSize: "0.7rem", color: "var(--eco-text-muted)", marginTop: "4px" }}>
                {msg.timestamp.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "24px", height: "24px", background: "linear-gradient(135deg,#059669,#0d9488)", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>🤖</div>
              <div className="chat-bubble-ai" style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                {[0,1,2].map(i => <div key={i} style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34d399", animation: `float ${0.8 + i * 0.2}s ease-in-out infinite` }}/>)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Questions */}
        <div style={{ padding: "12px 24px", borderTop: "1px solid var(--eco-border)", display: "flex", gap: "8px", overflowX: "auto", flexShrink: 0 }}>
          {SUGGESTED_QUESTIONS.map((q, i) => (
            <button key={i} onClick={() => send(q)} style={{ whiteSpace: "nowrap", padding: "6px 12px", background: "rgba(16,185,129,0.08)", border: "1px solid rgba(52,211,153,0.2)", borderRadius: "100px", color: "var(--eco-text-muted)", fontSize: "0.78rem", cursor: "pointer", transition: "all 0.2s", flexShrink: 0 }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(16,185,129,0.15)"; e.currentTarget.style.color = "#34d399"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "rgba(16,185,129,0.08)"; e.currentTarget.style.color = "var(--eco-text-muted)"; }}>
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{ padding: "16px 24px", borderTop: "1px solid var(--eco-border)", display: "flex", gap: "12px", flexShrink: 0 }}>
          <input
            className="eco-input"
            placeholder="Ask about campus sustainability, waste management, energy conservation…"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && send(input)}
            disabled={loading}
            style={{ flex: 1 }}
          />
          <button onClick={() => send(input)} className="btn-primary" disabled={loading || !input.trim()} style={{ flexShrink: 0, padding: "12px 20px" }}>
            <span>{loading ? "…" : "Send ↑"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
