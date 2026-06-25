# 🌿 EcoCampus AI

**AI-powered Campus Sustainability Management Platform for Indian Colleges**

Built for the **1M1B × IBM SkillsBuild × AICTE AI + Sustainability Virtual Internship**

> Powered by **IBM Granite (via Watsonx.ai)** + **Retrieval-Augmented Generation (RAG)**
> Primary SDG: **SDG 11 — Sustainable Cities and Communities**
> Context: **Chennai, Tamil Nadu, India**

---

## 🚀 Quick Start (Without Docker)

### 1. Backend (FastAPI)

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/macOS

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
copy .env.example .env
# Edit .env with your IBM Watsonx.ai API key (optional)

# Start the server
uvicorn app.main:app --reload --port 8000
```

API available at: http://localhost:8000
Swagger docs: http://localhost:8000/docs

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

App available at: http://localhost:3000

---

## 🐳 Docker Setup (Full Stack)

```bash
# Copy environment file
copy .env.example .env

# Start all services (backend + frontend + PostgreSQL)
docker-compose up --build
```

---

## 🔑 IBM Watsonx.ai Configuration

To use IBM Granite for real AI responses:

1. Create account at [IBM Cloud](https://cloud.ibm.com)
2. Create a Watsonx.ai project
3. Generate an API key
4. Add to `.env`:
   ```
   WATSONX_API_KEY=your-api-key
   WATSONX_PROJECT_ID=your-project-id
   ```

> **Without API key**: The system uses smart keyword-based RAG with the built-in knowledge base — all features still work!

---

## 🎯 Default Accounts (Auto-created)

Register any account through the UI. Use these for quick demo:
- **Student**: student@ecocampus.ai / demo123
- **Faculty**: faculty@ecocampus.ai / demo123  
- **Admin**: admin@ecocampus.ai / demo123

> Note: You need to register these through the `/register` page first.

---

## 📋 Features

| Module | Description | SDG |
|--------|-------------|-----|
| 🤖 AI Chatbot | IBM Granite RAG over 8 sustainability documents | SDG 11 |
| ⚡ Electricity | Building-wise monitoring + AI optimization | SDG 7 |
| 💧 Water Usage | Location tracking + leak detection | SDG 6 |
| ♻️ Waste AI | AI classification + disposal instructions | SDG 12 |
| 🌍 Carbon Calc | GHG Protocol Scope 1/2/3 calculator | SDG 13 |
| 🏆 Leaderboard | Department green score rankings | SDG 11 |
| 📢 Issue Reports | AI auto-classification + upvoting | SDG 11 |
| 📈 Analytics | SDG progress + impact dashboards | All |
| 🎉 Events | Sustainability campaigns + volunteer tracking | SDG 11 |
| 🔧 Admin Panel | User mgmt + RAG document indexing | — |

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, Tailwind CSS, Recharts, Framer Motion |
| Backend | FastAPI (Python), SQLAlchemy |
| AI/LLM | IBM Granite 13B Chat (via Watsonx.ai) |
| Vector DB | ChromaDB + Sentence Transformers |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Deployment | Docker + Vercel (frontend) + Render (backend) |

---

## 🤖 RAG Knowledge Base

Built-in documents (no setup required):
1. Chennai Municipal Solid Waste Management Rules
2. Tamil Nadu Energy Conservation Policy  
3. IGBC Green Campus Rating Guidelines
4. Water Conservation Manual for Colleges
5. Carbon Footprint Methodology (GHG Protocol)
6. Air Quality & Health in Urban Chennai
7. National Water Mission & SDG 6
8. Sustainable Development Goals Overview

---

## ✅ Responsible AI

| Dimension | Implementation |
|-----------|---------------|
| Fairness | RAG answers from verified documents only |
| Transparency | Every answer shows source citations |
| Privacy | Issues can be reported anonymously |
| Ethics | No discriminatory assumptions in classification |
| Accountability | Admin can audit all AI interactions |
| Environment | IBM Granite — efficient, low compute footprint |

---

## 📁 Project Structure

```
ecocampus-ai/
├── frontend/           # Next.js 14 App
│   ├── app/
│   │   ├── page.tsx          # Landing page
│   │   ├── login/            # Auth pages
│   │   ├── register/
│   │   └── dashboard/        # All dashboard modules
│   └── lib/
│       ├── api.ts            # Axios client
│       └── auth-context.tsx  # Auth state
│
├── backend/            # FastAPI App
│   └── app/
│       ├── api/        # Route handlers
│       ├── core/       # Config, DB, Security
│       ├── models/     # SQLAlchemy models
│       └── services/   # RAG service
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🌿 Impact Statement

**If deployed at a Chennai college campus:**
- 15–20% reduction in energy waste through AI optimization alerts
- Faster waste segregation compliance via AI classification  
- Centralized sustainability data replacing manual Excel tracking
- Increased student engagement through gamified Green Score
- Automated SDG progress reports for NAAC accreditation

---

*Built with ❤️ for sustainability · 1M1B × IBM SkillsBuild × AICTE*

