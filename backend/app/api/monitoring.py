"""EcoCampus AI — Electricity & Water Monitoring Routes"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
import random
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.issue import EnergyReading, WaterReading

energy_router = APIRouter(prefix="/electricity", tags=["Electricity"])
water_router = APIRouter(prefix="/water", tags=["Water"])

BUILDINGS = ["Main Block", "Lab Complex", "Library", "Hostel A", "Hostel B", "Canteen", "Sports Block", "Admin Block"]
WATER_LOCATIONS = ["Main Campus", "Hostel A", "Hostel B", "Canteen", "Labs", "Sports Ground"]

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def seed_energy_data(db: Session):
    if db.query(EnergyReading).count() == 0:
        now = datetime.utcnow()
        for month_offset in range(12):
            month = ((now.month - month_offset - 1) % 12) + 1
            year = now.year if now.month > month_offset else now.year - 1
            for building in BUILDINGS:
                base = {"Main Block": 4500, "Lab Complex": 6200, "Library": 1800,
                        "Hostel A": 3200, "Hostel B": 3000, "Canteen": 2100,
                        "Sports Block": 900, "Admin Block": 1500}.get(building, 2000)
                kwh = base + random.randint(-500, 800)
                db.add(EnergyReading(
                    building=building, kwh=kwh, cost_inr=kwh * 7.5,
                    month=month, year=year,
                    timestamp=datetime(year, month, 15),
                ))
        db.commit()


def seed_water_data(db: Session):
    if db.query(WaterReading).count() == 0:
        now = datetime.utcnow()
        for month_offset in range(12):
            month = ((now.month - month_offset - 1) % 12) + 1
            year = now.year if now.month > month_offset else now.year - 1
            for location in WATER_LOCATIONS:
                base = {"Main Campus": 85000, "Hostel A": 62000, "Hostel B": 58000,
                        "Canteen": 22000, "Labs": 18000, "Sports Ground": 12000}.get(location, 20000)
                liters = base + random.randint(-8000, 12000)
                db.add(WaterReading(location=location, liters=liters, month=month, year=year,
                                    timestamp=datetime(year, month, 15)))
        db.commit()


# ── Energy Endpoints ────────────────────────────────────────────────────────
@energy_router.get("/summary")
def energy_summary(db: Session = Depends(get_db), _=Depends(get_current_user)):
    seed_energy_data(db)
    now = datetime.utcnow()
    current = db.query(EnergyReading).filter(EnergyReading.month == now.month, EnergyReading.year == now.year).all()
    prev = db.query(EnergyReading).filter(
        EnergyReading.month == (now.month - 1 if now.month > 1 else 12),
        EnergyReading.year == (now.year if now.month > 1 else now.year - 1)
    ).all()

    total_kwh = sum(r.kwh for r in current)
    prev_kwh = sum(r.kwh for r in prev)
    change_pct = round((total_kwh - prev_kwh) / prev_kwh * 100, 1) if prev_kwh else 0

    return {
        "total_kwh": round(total_kwh, 1),
        "total_cost_inr": round(total_kwh * 7.5, 0),
        "co2_kg": round(total_kwh * 0.82, 1),
        "change_pct": change_pct,
        "buildings": [{"name": r.building, "kwh": round(r.kwh, 1), "cost": round(r.cost_inr, 0)} for r in current],
    }


@energy_router.get("/trends")
def energy_trends(db: Session = Depends(get_db), _=Depends(get_current_user)):
    seed_energy_data(db)
    now = datetime.utcnow()
    monthly = []
    for month_offset in range(11, -1, -1):
        month = ((now.month - month_offset - 1) % 12) + 1
        year = now.year if now.month > month_offset else now.year - 1
        readings = db.query(EnergyReading).filter(EnergyReading.month == month, EnergyReading.year == year).all()
        total = sum(r.kwh for r in readings)
        monthly.append({"month": MONTHS[month - 1], "kwh": round(total, 1), "cost": round(total * 7.5, 0)})
    return monthly


# ── Water Endpoints ──────────────────────────────────────────────────────────
@water_router.get("/summary")
def water_summary(db: Session = Depends(get_db), _=Depends(get_current_user)):
    seed_water_data(db)
    now = datetime.utcnow()
    current = db.query(WaterReading).filter(WaterReading.month == now.month, WaterReading.year == now.year).all()
    prev = db.query(WaterReading).filter(
        WaterReading.month == (now.month - 1 if now.month > 1 else 12),
        WaterReading.year == (now.year if now.month > 1 else now.year - 1)
    ).all()

    total = sum(r.liters for r in current)
    prev_total = sum(r.liters for r in prev)
    change_pct = round((total - prev_total) / prev_total * 100, 1) if prev_total else 0

    return {
        "total_liters": round(total, 0),
        "total_kl": round(total / 1000, 1),
        "per_student_liters": round(total / 5000, 1),
        "change_pct": change_pct,
        "locations": [{"name": r.location, "liters": round(r.liters, 0)} for r in current],
    }


@water_router.get("/trends")
def water_trends(db: Session = Depends(get_db), _=Depends(get_current_user)):
    seed_water_data(db)
    now = datetime.utcnow()
    monthly = []
    for month_offset in range(11, -1, -1):
        month = ((now.month - month_offset - 1) % 12) + 1
        year = now.year if now.month > month_offset else now.year - 1
        readings = db.query(WaterReading).filter(WaterReading.month == month, WaterReading.year == year).all()
        total = sum(r.liters for r in readings)
        monthly.append({"month": MONTHS[month - 1], "liters": round(total, 0), "kl": round(total / 1000, 1)})
    return monthly
