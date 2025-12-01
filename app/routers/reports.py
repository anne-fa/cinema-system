from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import require_role
from app.db import get_db
from app.models import Ticket, Session as SessionModel, Film, Hall, Cinema

router = APIRouter(prefix="/reports", tags=["reports"], dependencies=[Depends(require_role("admin", "cashier"))])


@router.get("/sales-journal")
def sales_journal(
    db: Session = Depends(get_db),
    date_from: datetime | None = Query(None),
    date_to: datetime | None = Query(None),
):
    q = db.query(Ticket).filter(Ticket.is_paid == True)
    if date_from:
        q = q.filter(Ticket.created_at >= date_from)
    if date_to:
        q = q.filter(Ticket.created_at <= date_to)
    return q.all()


@router.get("/sales-stats")
def sales_stats(
    db: Session = Depends(get_db),
    group_by: str = Query("film", pattern="^(film|cinema|session)$"),
    date_from: datetime | None = Query(None),
    date_to: datetime | None = Query(None),
):
    """
    Агрегированная статистика продаж с возможностью фильтрации по датам.
    Фильтрация выполняется по дате создания билета (Ticket.created_at).
    """

    base_filter = [Ticket.is_paid == True]
    if date_from:
        base_filter.append(Ticket.created_at >= date_from)
    if date_to:
        base_filter.append(Ticket.created_at <= date_to)

    if group_by == "film":
        q = (
            db.query(Film.title.label("film"), func.sum(Ticket.price).label("total"))
            .join(SessionModel, SessionModel.film_id == Film.id)
            .join(Ticket, Ticket.session_id == SessionModel.id)
            .filter(*base_filter)
            .group_by(Film.title)
        )
    elif group_by == "cinema":
        q = (
            db.query(Cinema.name.label("cinema"), func.sum(Ticket.price).label("total"))
            .join(Hall, Hall.cinema_id == Cinema.id)
            .join(SessionModel, SessionModel.hall_id == Hall.id)
            .join(Ticket, Ticket.session_id == SessionModel.id)
            .filter(*base_filter)
            .group_by(Cinema.name)
        )
    else:  # session
        q = (
            db.query(SessionModel.id.label("session_id"), func.sum(Ticket.price).label("total"))
            .join(Ticket, Ticket.session_id == SessionModel.id)
            .filter(*base_filter)
            .group_by(SessionModel.id)
        )

    return [dict(row._mapping) for row in q.all()]
