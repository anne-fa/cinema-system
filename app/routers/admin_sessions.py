from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import require_role
from app.db import get_db
from app.models import Session as SessionModel, Hall
from app.schemas import SessionCreate, SessionRead

router = APIRouter(prefix="/admin/sessions", tags=["admin-sessions"])


def has_conflict(db: Session, hall_id: int, start: datetime, end: datetime, exclude_id: int | None = None) -> bool:
    q = db.query(SessionModel).filter(SessionModel.hall_id == hall_id)
    if exclude_id:
        q = q.filter(SessionModel.id != exclude_id)
    q = q.filter(SessionModel.start_time < end, SessionModel.end_time > start)
    return db.query(q.exists()).scalar()


@router.post("/", response_model=SessionRead, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(require_role("admin"))])
def create_session(payload: SessionCreate, db: Session = Depends(get_db)):
    hall = db.query(Hall).get(payload.hall_id)
    if not hall:
        raise HTTPException(status_code=400, detail="Hall not found")
    if payload.ticket_price <= 0:
        raise HTTPException(status_code=400, detail="Ticket price must be greater than zero")

    if has_conflict(db, payload.hall_id, payload.start_time, payload.end_time):
        raise HTTPException(status_code=409, detail="Session time conflicts with existing session in this hall")

    s = SessionModel(**payload.dict())
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


@router.get("/", response_model=list[SessionRead],
            dependencies=[Depends(require_role("admin"))])
def list_sessions_admin(db: Session = Depends(get_db)):
    return db.query(SessionModel).all()


@router.put("/{session_id}", response_model=SessionRead,
            dependencies=[Depends(require_role("admin"))])
def update_session(session_id: int, payload: SessionCreate, db: Session = Depends(get_db)):
    s = db.query(SessionModel).get(session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    if payload.ticket_price <= 0:
        raise HTTPException(status_code=400, detail="Ticket price must be greater than zero")

    if has_conflict(db, payload.hall_id, payload.start_time, payload.end_time, exclude_id=session_id):
        raise HTTPException(status_code=409, detail="Session time conflicts with existing session in this hall")

    for k, v in payload.dict().items():
        setattr(s, k, v)
    db.commit()
    db.refresh(s)
    return s


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT,
               dependencies=[Depends(require_role("admin"))])
def delete_session(session_id: int, db: Session = Depends(get_db)):
    s = db.query(SessionModel).get(session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(s)
    db.commit()
    return None
