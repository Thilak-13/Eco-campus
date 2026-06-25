"""EcoCampus AI — Issues, Carbon, Analytics, Events, Admin Routes"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy import func
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date
import os, shutil, json, random
from app.core.database import get_db
from app.core.security import get_current_user, get_admin_user
from app.models.user import User
from app.models.issue import Issue, Event, Document, ChatHistory, EnergyReading, WaterReading
from app.services.rag_service import rag_service

issues_router = APIRouter(prefix="/issues", tags=["Issues"])
carbon_router = APIRouter(prefix="/carbon", tags=["Carbon"])
analytics_router = APIRouter(prefix="/analytics", tags=["Analytics"])
events_router = APIRouter(prefix="/events", tags=["Events"])
admin_router = APIRouter(prefix="/admin", tags=["Admin"])
leaderboard_router = APIRouter(prefix="/leaderboard", tags=["Leaderboard"])


# ── Issue Reporting ──────────────────────────────────────────────────────────
class IssueCreate(BaseModel):
    title: str
    description: str
    location: str = ""
    category: str = "Other"
    is_anonymous: bool = False


@issues_router.post("")
def create_issue(req: IssueCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # AI-classify the issue
    prompt_keywords = {
        "electricity": "Energy", "light": "Energy", "power": "Energy", "AC": "Energy",
        "water": "Water", "leak": "Water", "pipe": "Water", "tap": "Water",
        "waste": "Waste", "garbage": "Waste", "trash": "Waste", "bin": "Waste",
        "air": "Air", "dust": "Air", "smell": "Air", "pollution": "Air",
    }
    category = req.category
    for keyword, cat in prompt_keywords.items():
        if keyword.lower() in (req.title + req.description).lower():
            category = cat
            break

    priority_map = {"Energy": "High", "Water": "High", "Waste": "Medium", "Air": "Medium", "Other": "Low"}
    priority = priority_map.get(category, "Low")

    ai_summary = f"AI Analysis: This {category.lower()} issue at {req.location or 'campus'} has been classified as {priority} priority. Recommended immediate action: notify the campus facilities team."

    issue = Issue(
        title=req.title,
        description=req.description,
        location=req.location,
        category=category,
        priority=priority,
        ai_summary=ai_summary,
        reporter_id=None if req.is_anonymous else current_user.id,
        is_anonymous=req.is_anonymous,
    )
    db.add(issue)
    # Award green points for reporting
    current_user.green_points += 10
    db.commit()
    db.refresh(issue)
    return {"id": issue.id, "category": category, "priority": priority, "ai_summary": ai_summary, "points_earned": 10}


@issues_router.get("")
def list_issues(status: Optional[str] = None, db: Session = Depends(get_db), _=Depends(get_current_user)):
    q = db.query(Issue)
    if status:
        q = q.filter(Issue.status == status)
    issues = q.order_by(Issue.created_at.desc()).limit(50).all()
    return [
        {
            "id": i.id, "title": i.title, "description": i.description,
            "category": i.category, "priority": i.priority, "status": i.status,
            "location": i.location, "ai_summary": i.ai_summary, "upvotes": i.upvotes,
            "is_anonymous": i.is_anonymous, "created_at": i.created_at.isoformat(),
        }
        for i in issues
    ]


@issues_router.patch("/{issue_id}/upvote")
def upvote_issue(issue_id: int, db: Session = Depends(get_db), _=Depends(get_current_user)):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(404, "Issue not found")
    issue.upvotes += 1
    db.commit()
    return {"upvotes": issue.upvotes}


@issues_router.patch("/{issue_id}/status")
def update_status(issue_id: int, status: str, db: Session = Depends(get_db), _=Depends(get_admin_user)):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(404, "Issue not found")
    issue.status = status
    db.commit()
    return {"status": status}


# ── Carbon Footprint Calculator ──────────────────────────────────────────────
class CarbonInput(BaseModel):
    electricity_kwh: float = 0
    water_kl: float = 0
    diesel_liters: float = 0
    lpg_kg: float = 0
    car_km: float = 0
    bus_km: float = 0
    food_waste_kg: float = 0
    paper_kg: float = 0


@carbon_router.post("/calculate")
def calculate_carbon(data: CarbonInput, _=Depends(get_current_user)):
    # Emission factors (kgCO2e per unit)
    breakdown = {
        "Electricity": round(data.electricity_kwh * 0.82, 2),
        "Water Treatment": round(data.water_kl * 0.34, 2),
        "Diesel": round(data.diesel_liters * 2.68, 2),
        "LPG (Canteen)": round(data.lpg_kg * 2.98, 2),
        "Car Travel": round(data.car_km * 0.17, 2),
        "Bus Travel": round(data.bus_km * 0.089, 2),
        "Food Waste": round(data.food_waste_kg * 0.9, 2),
        "Paper": round(data.paper_kg * 1.1, 2),
    }
    total = round(sum(breakdown.values()), 2)
    trees_to_offset = round(total / 21, 1)

    suggestions = []
    sorted_items = sorted(breakdown.items(), key=lambda x: x[1], reverse=True)
    for name, val in sorted_items[:3]:
        if val > 0:
            tips = {
                "Electricity": "Switch off lights and ACs when not in use. Migrate to solar panels.",
                "Diesel": "Minimize diesel generator use; install UPS with battery backup.",
                "Car Travel": "Encourage carpooling and use of public transport like MTC buses in Chennai.",
                "Food Waste": "Compost food waste on campus to reduce landfill methane emissions.",
                "Paper": "Go digital for assignments and notices; use recycled paper.",
                "LPG (Canteen)": "Consider biogas digesters using campus wet waste for canteen cooking.",
            }
            suggestions.append(f"**{name}** ({val} kgCO2e): {tips.get(name, 'Reduce consumption.')}")

    return {
        "total_co2e_kg": total,
        "breakdown": breakdown,
        "trees_to_offset": trees_to_offset,
        "benchmark_kg": 850,  # Average Indian college monthly
        "status": "Below Benchmark ✅" if total < 850 else "Above Benchmark ⚠️",
        "suggestions": suggestions,
    }


# ── Analytics Dashboard ──────────────────────────────────────────────────────
@analytics_router.get("/overview")
def analytics_overview(db: Session = Depends(get_db), _=Depends(get_current_user)):
    total_issues = db.query(Issue).count()
    resolved = db.query(Issue).filter(Issue.status == "Resolved").count()
    total_users = db.query(User).count()
    total_events = db.query(Event).count()
    total_chats = db.query(ChatHistory).count()
    # Bug fix: aggregate in DB instead of loading all rows into memory
    total_kwh = db.query(func.sum(EnergyReading.kwh)).scalar() or 0
    total_kl  = (db.query(func.sum(WaterReading.liters)).scalar() or 0) / 1000

    sdg_scores = {
        "SDG 11": min(100, 40 + resolved * 5),
        "SDG 7": min(100, 30 + int(total_kwh / 10000)),
        "SDG 6": min(100, 35 + int(total_kl / 100)),
        "SDG 12": min(100, 50 + total_events * 3),
        "SDG 13": min(100, 45 + total_chats),
    }

    return {
        "total_issues": total_issues,
        "resolved_issues": resolved,
        "resolution_rate": round(resolved / total_issues * 100, 1) if total_issues else 0,
        "total_users": total_users,
        "total_events": total_events,
        "total_chats": total_chats,
        "total_energy_kwh": round(total_kwh, 0),
        "total_water_kl": round(total_kl, 1),
        "co2_saved_kg": round(total_kwh * 0.05, 1),  # 5% improvement assumption
        "sdg_scores": sdg_scores,
    }


# ── Green Score Leaderboard ──────────────────────────────────────────────────
DEPARTMENTS = [
    "Computer Science", "Mechanical Engineering", "Civil Engineering",
    "Electrical Engineering", "Biotechnology", "MBA", "Physics", "Chemistry",
]


@leaderboard_router.get("")
def get_leaderboard(_=Depends(get_current_user)):
    # Simulated department scores based on seeded random (stable)
    random.seed(42)
    departments = []
    for i, dept in enumerate(DEPARTMENTS):
        score = random.randint(55, 98)
        departments.append({
            "rank": i + 1,
            "department": dept,
            "green_score": score,
            "energy_saved_kwh": random.randint(100, 800),
            "water_saved_kl": round(random.uniform(5, 50), 1),
            "issues_resolved": random.randint(2, 15),
            "events_participated": random.randint(1, 8),
            "badge": "🏆 Platinum" if score >= 90 else ("🥇 Gold" if score >= 75 else ("🥈 Silver" if score >= 60 else "🥉 Bronze")),
        })
    departments.sort(key=lambda x: x["green_score"], reverse=True)
    for i, d in enumerate(departments):
        d["rank"] = i + 1
    return departments


# ── Events ──────────────────────────────────────────────────────────────────
class EventCreate(BaseModel):
    title: str
    description: str
    event_type: str = "Workshop"
    location: str = ""
    event_date: str
    max_volunteers: int = 50


def _seed_events(db: Session):
    if db.query(Event).count() == 0:
        sample_events = [
            ("Campus Clean-Up Drive", "Drive", "Join us to clean up the campus grounds and segregate waste properly.", "Main Ground", "2026-07-15", 100, 12, 0),
            ("Solar Energy Workshop", "Workshop", "Learn about solar panel installation and renewable energy basics.", "Seminar Hall A", "2026-07-20", 60, 0, 0),
            ("Tree Plantation Drive", "Drive", "Plant 200 trees around the campus boundary as part of Green Campus initiative.", "Campus Perimeter", "2026-08-05", 150, 200, 0),
            ("Zero Waste Canteen Day", "Campaign", "A day to demonstrate zero-waste dining — no single-use plastics!", "College Canteen", "2026-07-28", 80, 0, 45),
            ("Water Audit Volunteer Program", "Workshop", "Help identify water leaks and wastage points across campus buildings.", "All Buildings", "2026-08-12", 40, 0, 0),
        ]
        for title, etype, desc, loc, edate, maxv, trees, waste_kg in sample_events:
            db.add(Event(
                title=title, event_type=etype, description=desc, location=loc,
                event_date=datetime.strptime(edate, "%Y-%m-%d"),
                max_volunteers=maxv, registered_count=random.randint(5, maxv),
                impact_trees=trees, impact_kg_waste=waste_kg,
            ))
        db.commit()


@events_router.get("")
def list_events(db: Session = Depends(get_db), _=Depends(get_current_user)):
    _seed_events(db)
    events = db.query(Event).order_by(Event.event_date.asc()).all()
    return [
        {
            "id": e.id, "title": e.title, "description": e.description,
            "event_type": e.event_type, "location": e.location,
            "event_date": e.event_date.isoformat(), "max_volunteers": e.max_volunteers,
            "registered_count": e.registered_count, "impact_trees": e.impact_trees,
            "impact_kg_waste": e.impact_kg_waste,
            "spots_left": max(0, e.max_volunteers - e.registered_count),
        }
        for e in events
    ]


@events_router.post("/{event_id}/register")
def register_event(event_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(404, "Event not found")
    if event.registered_count >= event.max_volunteers:
        raise HTTPException(400, "Event is fully booked")
    event.registered_count += 1
    current_user.green_points += 25
    db.commit()
    return {"message": "Registered successfully!", "points_earned": 25}


# ── Admin ────────────────────────────────────────────────────────────────────
@admin_router.get("/users")
def list_users(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [{"id": u.id, "name": u.name, "email": u.email, "role": u.role,
             "department": u.department, "green_points": u.green_points,
             "is_active": u.is_active, "created_at": u.created_at.isoformat()} for u in users]


@admin_router.post("/documents/upload")
async def upload_document(
    title: str,
    category: str = "General",
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    upload_dir = "./uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, file.filename)
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    doc = Document(
        title=title, filename=file.filename, file_path=file_path,
        category=category, uploaded_by=current_user.id, indexed=False,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Index into RAG (read text content if .txt or .md)
    # Bug fix: guard against OOM from oversized uploads before reading into RAM
    MAX_INDEX_BYTES = 5 * 1024 * 1024  # 5 MB
    if file.filename.endswith((".txt", ".md")):
        if os.path.getsize(file_path) > MAX_INDEX_BYTES:
            doc.indexed = False
            db.commit()
            return {"id": doc.id, "title": title, "indexed": False,
                    "warning": "File exceeds 5 MB limit for indexing; document saved but not indexed."}
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
        rag_service.index_document(f"doc_{doc.id}", title, content)
        doc.indexed = True
        db.commit()

    return {"id": doc.id, "title": title, "indexed": doc.indexed}


@admin_router.get("/documents")
def list_documents(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    return [{"id": d.id, "title": d.title, "filename": d.filename, "category": d.category,
             "indexed": d.indexed, "created_at": d.created_at.isoformat()} for d in docs]


@admin_router.get("/stats")
def admin_stats(db: Session = Depends(get_db), _=Depends(get_admin_user)):
    return {
        "total_users": db.query(User).count(),
        "total_issues": db.query(Issue).count(),
        "open_issues": db.query(Issue).filter(Issue.status == "Open").count(),
        "total_documents": db.query(Document).count(),
        "indexed_documents": db.query(Document).filter(Document.indexed == True).count(),
        "total_events": db.query(Event).count(),
        "total_chats": db.query(ChatHistory).count(),
    }
