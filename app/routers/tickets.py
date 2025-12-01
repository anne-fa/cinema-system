from datetime import datetime, timedelta
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.db import get_db
from app.models import (
    Ticket,
    Session as SessionModel,
    Seat,
    Hall,
    Cinema,
    Film,
    Viewer,
)
from app.schemas import TicketCreate, TicketRead, TicketDetail

router = APIRouter(prefix="/tickets", tags=["tickets"])

_CANCEL_MINUTES_BEFORE_SESSION = 30


def _ticket_to_detail(ticket: Ticket, viewer: Viewer | None = None) -> TicketDetail:
    """
    Утилита для преобразования ORM-объекта билета в Pydantic-модель с расширенной информацией.
    """

    session = ticket.session
    hall: Hall = session.hall
    cinema: Cinema = hall.cinema
    film: Film = session.film
    seat: Seat = ticket.seat
    viewer_obj = viewer or ticket.viewer

    return TicketDetail(
        id=ticket.id,
        ticket_number=ticket.ticket_number,
        viewer_full_name=viewer_obj.full_name if viewer_obj else "",
        cinema_name=cinema.name,
        hall_number=hall.number,
        film_title=film.title,
        session_start_time=session.start_time,
        seat_number=seat.seat_number,
        price=float(ticket.price),
        is_paid=ticket.is_paid,
        is_reserved=ticket.is_reserved,
    )


@router.post("/buy", response_model=TicketRead, status_code=status.HTTP_201_CREATED)
def buy_ticket(
    payload: TicketCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Проверка существования сеанса и места
    session = db.query(SessionModel).get(payload.session_id)
    seat = db.query(Seat).get(payload.seat_id)
    if not session or not seat or seat.hall_id != session.hall_id:
        raise HTTPException(status_code=400, detail="Invalid session or seat")

    ticket = Ticket(
        ticket_number=str(uuid4()),
        viewer_id=current_user.id,
        session_id=payload.session_id,
        seat_id=payload.seat_id,
        price=payload.price,
        is_paid=not payload.is_reserved,
        is_reserved=payload.is_reserved,
    )
    db.add(ticket)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        # Нарушение уникальности (session_id, seat_id) => место уже занято
        raise HTTPException(status_code=409, detail="Seat is already booked for this session")

    db.refresh(ticket)
    return ticket


@router.get("/my", response_model=list[TicketDetail])
def list_my_tickets(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    История покупок и бронирований текущего пользователя.
    """

    tickets = (
        db.query(Ticket)
        .join(SessionModel)
        .filter(Ticket.viewer_id == current_user.id)
        .order_by(SessionModel.start_time.desc())
        .all()
    )

    return [_ticket_to_detail(t, viewer=current_user) for t in tickets]


@router.post("/{ticket_id}/cancel", status_code=status.HTTP_204_NO_CONTENT)
def cancel_reservation(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Отмена бронирования билета пользователем.

    Разрешено только для:
    - своих билетов
    - забронированных (is_reserved=True, is_paid=False)
    - не позднее, чем за _CANCEL_MINUTES_BEFORE_SESSION минут до начала сеанса.
    """

    ticket: Ticket | None = db.query(Ticket).get(ticket_id)
    if not ticket or ticket.viewer_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")

    if ticket.is_paid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Paid ticket cannot be cancelled",
        )

    if not ticket.is_reserved:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only reserved tickets can be cancelled",
        )

    session = ticket.session
    now = datetime.utcnow()
    if now > session.start_time - timedelta(minutes=_CANCEL_MINUTES_BEFORE_SESSION):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Reservation can be cancelled no later than {_CANCEL_MINUTES_BEFORE_SESSION} minutes before session start",
        )

    # Удаляем билет, освобождая место
    db.delete(ticket)
    db.commit()

    return None
