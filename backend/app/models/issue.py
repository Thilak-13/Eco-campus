"""EcoCampus AI — Issue, Reading, Document, Event Models"""
from app.core.database import Base
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime


class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, default="Other")        # Energy/Water/Waste/Air/Other
    priority = Column(String, default="Medium")       # Low/Medium/High/Critical
    status = Column(String, default="Open")           # Open/In Progress/Resolved
    location = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    ai_summary = Column(Text, nullable=True)
    reporter_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    is_anonymous = Column(Boolean, default=False)
    upvotes = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class EnergyReading(Base):
    __tablename__ = "energy_readings"

    id = Column(Integer, primary_key=True, index=True)
    building = Column(String, nullable=False)
    kwh = Column(Float, nullable=False)
    cost_inr = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    month = Column(Integer)
    year = Column(Integer)
    recorded_by = Column(Integer, ForeignKey("users.id"), nullable=True)


class WaterReading(Base):
    __tablename__ = "water_readings"

    id = Column(Integer, primary_key=True, index=True)
    location = Column(String, nullable=False)
    liters = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    month = Column(Integer)
    year = Column(Integer)


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    filename = Column(String, nullable=False)
    file_path = Column(String, nullable=False)
    category = Column(String, default="General")
    indexed = Column(Boolean, default=False)
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    event_type = Column(String, default="Workshop")   # Workshop/Drive/Campaign/Webinar
    location = Column(String, nullable=True)
    event_date = Column(DateTime, nullable=False)
    max_volunteers = Column(Integer, default=50)
    registered_count = Column(Integer, default=0)
    impact_trees = Column(Integer, default=0)
    impact_kg_waste = Column(Float, default=0.0)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class ChatHistory(Base):
    __tablename__ = "chat_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    sources = Column(Text, nullable=True)   # JSON string of source docs
    created_at = Column(DateTime, default=datetime.utcnow)
