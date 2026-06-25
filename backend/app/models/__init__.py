# Re-export all models for easy import
from app.models.user import User, UserRole
from app.models.issue import Issue, EnergyReading, WaterReading, Document, Event, ChatHistory

__all__ = [
    "User", "UserRole",
    "Issue", "EnergyReading", "WaterReading",
    "Document", "Event", "ChatHistory",
]
