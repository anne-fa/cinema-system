from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Film
from app.schemas import FilmRead

router = APIRouter(prefix="/films", tags=["films"])


@router.get("/", response_model=list[FilmRead])
def list_films(db: Session = Depends(get_db)):
    return db.query(Film).all()
