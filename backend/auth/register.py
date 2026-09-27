from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from passlib.context import CryptContext

from database import SessionLocal
from models import User
from schemas import UserCreate, UserResponse


router = APIRouter(prefix="/auth", tags=["auth"])

pwd_context = CryptContext(
    schemes=["argon2"],
    deprecated="auto"
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def hash_password(password: str):
    return pwd_context.hash(password)


@router.post("/register", response_model=UserResponse)
def register(user: UserCreate, db: Session = Depends(get_db)):

    existing_user = db.query(User).filter(
        User.group_name == user.group_name
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Group already registered"
        )

    new_user = User(
        group_name=user.group_name,
        password_hash=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user