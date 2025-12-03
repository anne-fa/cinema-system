from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Session as SessionModel, Film, Hall, Ticket, Seat
from app.schemas import SessionRead, SessionReadExtended

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.get("/", response_model=list[SessionReadExtended])
def list_sessions(
    db: Session = Depends(get_db),
    cinema_id: Optional[int] = None,
    film_id: Optional[int] = None,
    date_from: Optional[datetime] = Query(None),
    date_to: Optional[datetime] = Query(None),
):
    q = db.query(SessionModel)
    if film_id:
        q = q.filter(SessionModel.film_id == film_id)
    if date_from:
        q = q.filter(SessionModel.start_time >= date_from)
    if date_to:
        q = q.filter(SessionModel.start_time <= date_to)
    if cinema_id:
        q = q.join(Hall).filter(Hall.cinema_id == cinema_id)
    sessions = q.all()

    result = []
    for s in sessions:
        hall = None
        cinema = None
        try:
            hall = s.hall
        except Exception:
            hall = None

        if hall is not None:
            try:
                cinema = hall.cinema
            except Exception:
                cinema = None

        result.append({
            "id": s.id,
            "film_id": s.film_id,
            "hall_id": s.hall_id,
            "start_time": s.start_time,
            "end_time": s.end_time,
            "ticket_price": float(s.ticket_price),
            "hall_number": getattr(hall, 'number', None),
            "cinema_id": getattr(cinema, 'id', None),
            "cinema_name": getattr(cinema, 'name', None),
            "cinema_address": getattr(cinema, 'address', None),
        })

    return result


@router.get("/{session_id}/free-seats")
def get_free_seats(session_id: int, db: Session = Depends(get_db)):
    session = db.query(SessionModel).get(session_id)
    if not session:
        return {"free_seat_ids": [], "all_seats": []}
    
    seats = db.query(Seat).filter(Seat.hall_id == session.hall_id).all()
    
    taken = db.query(Ticket.seat_id).filter(
        Ticket.session_id == session_id,
        (Ticket.is_paid == True) | (Ticket.is_reserved == True),
    ).all()
    taken_ids = {sid for (sid,) in taken}
    
    free_seat_ids = [s.id for s in seats if s.id not in taken_ids]
    
    all_seats_info = [
        {
            "id": s.id,
            "seat_number": s.seat_number,
            "is_free": s.id not in taken_ids
        }
        for s in seats
    ]
    
    return {
        "free_seat_ids": free_seat_ids,
        "all_seats": all_seats_info,
        "hall_id": session.hall_id
    }
