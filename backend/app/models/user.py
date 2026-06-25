"""EcoCampus AI — SQLAlchemy Models"""
from app.core.database import Base
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Enum
from datetime import datetime
import enum


class UserRole(str, enum.Enum):
    student = "student"
    faculty = "faculty"
    admin = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="student")
    department = Column(String, nullable=True)
    college = Column(String, default="SRM Institute of Technology, Chennai")
    is_active = Column(Boolean, default=True)
    green_points = Column(Integer, default=0)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
