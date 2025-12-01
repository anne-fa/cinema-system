from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import require_role
from app.db import get_db
from app.models import Ticket, Session as SessionModel, Notification

router = APIRouter(tags=["control", "notifications"])


@router.get("/tickets/validate", dependencies=[Depends(require_role("controller", "admin"))])
def validate_ticket(ticket_number: str, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.ticket_number == ticket_number).first()
    if not ticket or not ticket.is_paid:
        return {"valid": False}

    session = ticket.session
    return {
        "valid": True,
        "session_id": session.id,
        "film_id": session.film_id,
        "hall_id": session.hall_id,
        "start_time": session.start_time,
    }


@router.post("/admin/sessions/{session_id}/cancel",
             dependencies=[Depends(require_role("admin"))])
def cancel_session(session_id: int, db: Session = Depends(get_db)):
    session = db.query(SessionModel).get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    tickets = db.query(Ticket).filter(Ticket.session_id == session_id).all()

    for t in tickets:
        if t.viewer_id:
            notif = Notification(
                viewer_id=t.viewer_id,
                session_id=session_id,
                message="Ваш сеанс отменен",
            )
            db.add(notif)

    db.delete(session)
    db.commit()

    return {"cancelled": True, "notifications_created": len(tickets)}
