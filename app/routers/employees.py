from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import require_role
from app.db import get_db
from app.models import Employee, Shift


class EmployeeBase(BaseModel):
    full_name: str
    phone: str | None = None
    role: str


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeRead(EmployeeBase):
    id: int

    class Config:
        from_attributes = True


class ShiftBase(BaseModel):
    employee_id: int
    start_time: datetime
    end_time: datetime


class ShiftCreate(ShiftBase):
    pass


class ShiftRead(ShiftBase):
    id: int

    class Config:
        from_attributes = True


router = APIRouter(prefix="/admin", tags=["employees"], dependencies=[Depends(require_role("admin"))])


@router.post("/employees", response_model=EmployeeRead, status_code=status.HTTP_201_CREATED)
def create_employee(payload: EmployeeCreate, db: Session = Depends(get_db)):
    emp = Employee(**payload.dict())
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp


@router.get("/employees", response_model=list[EmployeeRead])
def list_employees(db: Session = Depends(get_db)):
    return db.query(Employee).all()


@router.put("/employees/{emp_id}", response_model=EmployeeRead)
def update_employee(emp_id: int, payload: EmployeeCreate, db: Session = Depends(get_db)):
    emp = db.query(Employee).get(emp_id)
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    for k, v in payload.dict().items():
        setattr(emp, k, v)
    db.commit()
    db.refresh(emp)
    return emp


@router.delete("/employees/{emp_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(emp_id: int, db: Session = Depends(get_db)):
    emp = db.query(Employee).get(emp_id)
    if not emp:
        raise HTTPException(status_code=404, detail="Employee not found")
    db.delete(emp)
    db.commit()
    return None


@router.post("/shifts", response_model=ShiftRead, status_code=status.HTTP_201_CREATED)
def create_shift(payload: ShiftCreate, db: Session = Depends(get_db)):
    sh = Shift(**payload.dict())
    db.add(sh)
    db.commit()
    db.refresh(sh)
    return sh


@router.get("/shifts", response_model=list[ShiftRead])
def list_shifts(db: Session = Depends(get_db)):
    return db.query(Shift).all()


@router.delete("/shifts/{shift_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_shift(shift_id: int, db: Session = Depends(get_db)):
    shift = db.query(Shift).get(shift_id)
    if not shift:
        raise HTTPException(status_code=404, detail="Shift not found")
    db.delete(shift)
    db.commit()
    return None
