from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


class FilmBase(BaseModel):
    title: str
    genre: str
    duration_minutes: int


class FilmCreate(FilmBase):
    pass


class FilmRead(FilmBase):
    id: int

    class Config:
        from_attributes = True


class SessionBase(BaseModel):
    film_id: int
    hall_id: int
    start_time: datetime
    end_time: datetime
    ticket_price: float = 500.0


class SessionCreate(SessionBase):
    pass


class SessionRead(SessionBase):
    id: int

    class Config:
        from_attributes = True


class SessionReadExtended(SessionRead):
    hall_number: Optional[int] = None
    cinema_id: Optional[int] = None
    cinema_name: Optional[str] = None
    cinema_address: Optional[str] = None

    class Config:
        from_attributes = True


class ViewerRegister(BaseModel):
    full_name: str
    phone: Optional[str] = None
    email: EmailStr
    password: str


class ViewerRead(BaseModel):
    id: int
    full_name: str
    phone: Optional[str]
    email: EmailStr
    role: str

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None
    role: Optional[str] = None


class TicketBase(BaseModel):
    session_id: int
    seat_id: int


class TicketCreate(TicketBase):
    is_reserved: bool = False


class TicketRead(BaseModel):
    id: int
    ticket_number: str
    session_id: int
    seat_id: int
    price: float
    is_paid: bool
    is_reserved: bool

    class Config:
        from_attributes = True


class TicketDetail(BaseModel):
    """
    Расширенная информация о билете для отображения пользователю.
    """

    id: int
    ticket_number: str
    viewer_full_name: str
    cinema_name: str
    hall_number: int
    film_title: str
    session_start_time: datetime
    seat_number: int
    price: float
    is_paid: bool
    is_reserved: bool


class ViewerUpdate(BaseModel):
    """
    Данные, которые пользователь может редактировать в своём профиле.
    """

    full_name: Optional[str] = None
    phone: Optional[str] = None
