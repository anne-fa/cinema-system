"""
Публичные эндпоинты для просмотра кинотеатров.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Cinema
from pydantic import BaseModel


class CinemaRead(BaseModel):
    id: int
    name: str
    address: str
    phone: str | None = None
    admin_full_name: str | None = None
    halls_count: int


router = APIRouter(prefix="/cinemas", tags=["cinemas"])


@router.get("/", response_model=list[CinemaRead])
def list_cinemas(db: Session = Depends(get_db)):
    """
    Публичный эндпоинт для получения списка кинотеатров
    с агрегированной информацией.
    """
    cinemas = db.query(Cinema).all()
    return [
        CinemaRead(
            id=c.id,
            name=c.name,
            address=c.address,
            phone=c.phone,
            admin_full_name=c.admin_full_name,
            halls_count=len(c.halls),
        )
        for c in cinemas
    ]

