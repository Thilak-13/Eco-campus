"""EcoCampus AI — Chatbot / RAG Routes"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
import json
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.issue import ChatHistory
from app.services.rag_service import rag_service

router = APIRouter(prefix="/chatbot", tags=["Chatbot"])


class ChatRequest(BaseModel):
    question: str


@router.post("/ask")
async def ask(req: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Ask the RAG-powered sustainability chatbot."""
    result = rag_service.query(req.question)

    # Save to chat history
    history = ChatHistory(
        user_id=current_user.id,
        question=req.question,
        answer=result["answer"],
        sources=json.dumps(result["sources"]),
    )
    db.add(history)
    db.commit()

    return result


@router.get("/history")
def get_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Get chat history for the current user."""
    records = (
        db.query(ChatHistory)
        .filter(ChatHistory.user_id == current_user.id)
        .order_by(ChatHistory.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": r.id,
            "question": r.question,
            "answer": r.answer,
            "sources": json.loads(r.sources) if r.sources else [],
            "created_at": r.created_at.isoformat(),
        }
        for r in records
    ]


@router.delete("/history")
def clear_history(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(ChatHistory).filter(ChatHistory.user_id == current_user.id).delete()
    db.commit()
    return {"message": "Chat history cleared"}
