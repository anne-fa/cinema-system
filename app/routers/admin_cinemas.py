from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import require_role
from app.db import get_db
from app.models import Cinema, Hall
from app.schemas import FilmRead
from pydantic import BaseModel


class CinemaBase(BaseModel):
    name: str
    address: str
    phone: str | None = None
    admin_full_name: str | None = None


class CinemaCreate(CinemaBase):
    pass


class CinemaRead(CinemaBase):
    id: int

    class Config:
        from_attributes = True


class HallBase(BaseModel):
    cinema_id: int
    number: int
    seats_count: int
    hall_type: str


class HallCreate(HallBase):
    pass


class HallRead(HallBase):
    id: int

    class Config:
        from_attributes = True


router = APIRouter(prefix="/admin", tags=["admin-cinemas"])


@router.post("/cinemas", response_model=CinemaRead, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(require_role("admin"))])
def create_cinema(payload: CinemaCreate, db: Session = Depends(get_db)):
    cinema = Cinema(**payload.dict())
    db.add(cinema)
    db.commit()
    db.refresh(cinema)
    return cinema


@router.get("/cinemas", response_model=list[CinemaRead],
            dependencies=[Depends(require_role("admin"))])
def list_cinemas(db: Session = Depends(get_db)):
    return db.query(Cinema).all()


@router.put("/cinemas/{cinema_id}", response_model=CinemaRead,
            dependencies=[Depends(require_role("admin"))])
def update_cinema(cinema_id: int, payload: CinemaCreate, db: Session = Depends(get_db)):
    cinema = db.query(Cinema).get(cinema_id)
    if not cinema:
        raise HTTPException(status_code=404, detail="Cinema not found")
    for k, v in payload.dict().items():
        setattr(cinema, k, v)
    db.commit()
    db.refresh(cinema)
    return cinema


@router.delete("/cinemas/{cinema_id}", status_code=status.HTTP_204_NO_CONTENT,
               dependencies=[Depends(require_role("admin"))])
def delete_cinema(cinema_id: int, db: Session = Depends(get_db)):
    cinema = db.query(Cinema).get(cinema_id)
    if not cinema:
        raise HTTPException(status_code=404, detail="Cinema not found")
    db.delete(cinema)
    db.commit()
    return None


@router.post("/halls", response_model=HallRead, status_code=status.HTTP_201_CREATED,
             dependencies=[Depends(require_role("admin"))])
def create_hall(payload: HallCreate, db: Session = Depends(get_db)):
    hall = Hall(**payload.dict())
    db.add(hall)
    db.commit()
    db.refresh(hall)
    return hall


@router.get("/halls", response_model=list[HallRead],
            dependencies=[Depends(require_role("admin"))])
def list_halls(db: Session = Depends(get_db)):
    return db.query(Hall).all()


@router.put("/halls/{hall_id}", response_model=HallRead,
            dependencies=[Depends(require_role("admin"))])
def update_hall(hall_id: int, payload: HallCreate, db: Session = Depends(get_db)):
    hall = db.query(Hall).get(hall_id)
    if not hall:
        raise HTTPException(status_code=404, detail="Hall not found")
    for k, v in payload.dict().items():
        setattr(hall, k, v)
    db.commit()
    db.refresh(hall)
    return hall


@router.delete("/halls/{hall_id}", status_code=status.HTTP_204_NO_CONTENT,
               dependencies=[Depends(require_role("admin"))])
def delete_hall(hall_id: int, db: Session = Depends(get_db)):
    hall = db.query(Hall).get(hall_id)
    if not hall:
        raise HTTPException(status_code=404, detail="Hall not found")
    db.delete(hall)
    db.commit()
    return None
