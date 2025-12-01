from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.auth import get_password_hash, login_for_access_token, get_current_user
from app.db import get_db
from app.models import Viewer
from app.schemas import ViewerRegister, ViewerRead, Token, ViewerUpdate

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=ViewerRead, status_code=status.HTTP_201_CREATED)
def register_user(payload: ViewerRegister, db: Session = Depends(get_db)):
    existing = db.query(Viewer).filter(Viewer.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    user = Viewer(
        full_name=payload.full_name,
        phone=payload.phone,
        email=payload.email,
        hashed_password=get_password_hash(payload.password),
        role="viewer",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post("/token", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    return await login_for_access_token(form_data, db)


@router.get("/me", response_model=ViewerRead)
def get_me(current_user: Viewer = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=ViewerRead)
def update_me(
    payload: ViewerUpdate,
    current_user: Viewer = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Обновление личных данных текущего пользователя.
    Разрешено менять только ФИО и телефон.
    """

    if payload.full_name is not None:
        current_user.full_name = payload.full_name
    if payload.phone is not None:
        current_user.phone = payload.phone

    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return current_user
