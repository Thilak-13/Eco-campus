"""
EcoCampus AI — FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.core.database import create_tables
from app.api.auth import router as auth_router
from app.api.chatbot import router as chatbot_router
from app.api.monitoring import energy_router, water_router
from app.api.routes import (
    issues_router, carbon_router, analytics_router,
    events_router, admin_router, leaderboard_router,
)

app = FastAPI(
    title="EcoCampus AI API",
    description="AI-powered campus sustainability management platform for Indian colleges",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS + ["*"],  # Tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(auth_router,       prefix="/api/v1")
app.include_router(chatbot_router,    prefix="/api/v1")
app.include_router(energy_router,     prefix="/api/v1")
app.include_router(water_router,      prefix="/api/v1")
app.include_router(issues_router,     prefix="/api/v1")
app.include_router(carbon_router,     prefix="/api/v1")
app.include_router(analytics_router,  prefix="/api/v1")
app.include_router(events_router,     prefix="/api/v1")
app.include_router(admin_router,      prefix="/api/v1")
app.include_router(leaderboard_router,prefix="/api/v1")


@app.on_event("startup")
async def startup():
    from app.services.rag_service import rag_service
    create_tables()
    os.makedirs("./uploads", exist_ok=True)
    os.makedirs("./chroma_db", exist_ok=True)
    seed_demo_accounts()
    # Warm up RAG service in a background thread so the model download /
    # ChromaDB init doesn't block the first incoming request.
    await rag_service.startup()
    print("[OK] EcoCampus AI backend started successfully")
    print("[DOCS] API Docs available at http://localhost:8000/docs")


def seed_demo_accounts():
    """Create demo accounts if they don't exist."""
    from app.core.database import SessionLocal
    from app.core.security import hash_password
    from app.models.user import User

    db = SessionLocal()
    try:
        demos = [
            {"name": "Demo Student", "email": "student@ecocampus.ai", "role": "student", "department": "Computer Science"},
            {"name": "Demo Faculty", "email": "faculty@ecocampus.ai", "role": "faculty", "department": "Environmental Science"},
            {"name": "Demo Admin",   "email": "admin@ecocampus.ai",   "role": "admin",   "department": "Administration"},
        ]
        for d in demos:
            if not db.query(User).filter(User.email == d["email"]).first():
                user = User(
                    name=d["name"],
                    email=d["email"],
                    hashed_password=hash_password("demo123"),
                    role=d["role"],
                    department=d["department"],
                    college="SRM Institute of Technology, Chennai",
                    green_points=50,
                )
                db.add(user)
                print(f"[SEED] Created demo account: {d['email']}")
        db.commit()
    except Exception:
        # Rollback the transaction on error before closing to return the connection
        # to the connection pool in a clean state
        db.rollback()
        raise
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "app": "EcoCampus AI",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "description": "AI-powered campus sustainability management for Indian colleges",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
