from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import require_role
from app.db import get_db
from app.models import Film
from app.schemas import FilmCreate, FilmRead

router = APIRouter(prefix="/admin/films", tags=["admin-films"])


@router.post("/", response_model=FilmRead, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(require_role("admin"))])
def create_film(payload: FilmCreate, db: Session = Depends(get_db)):
    film = Film(**payload.dict())
    db.add(film)
    db.commit()
    db.refresh(film)
    return film


@router.get("/", response_model=list[FilmRead], dependencies=[Depends(require_role("admin", "cashier"))])
def list_films_admin(db: Session = Depends(get_db)):
    return db.query(Film).all()


@router.put("/{film_id}", response_model=FilmRead, dependencies=[Depends(require_role("admin"))])
def update_film(film_id: int, payload: FilmCreate, db: Session = Depends(get_db)):
    film = db.query(Film).get(film_id)
    if not film:
        raise HTTPException(status_code=404, detail="Film not found")
    for k, v in payload.dict().items():
        setattr(film, k, v)
    db.commit()
    db.refresh(film)
    return film


@router.delete("/{film_id}", status_code=status.HTTP_204_NO_CONTENT,
               dependencies=[Depends(require_role("admin"))])
def delete_film(film_id: int, db: Session = Depends(get_db)):
    film = db.query(Film).get(film_id)
    if not film:
        raise HTTPException(status_code=404, detail="Film not found")
    db.delete(film)
    db.commit()
    return None
