from fastapi import APIRouter, Depends
from jose import jwt
from sqlalchemy.orm import Session

from database import get_db
from models import User
from schemas import UserResponse
from security import SECRET_KEY, ALGORITHM

router = APIRouter(prefix="/auth", tags=["auth"])

@router.get("/users", response_model=list[UserResponse])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()


def get_current_user(token: str):
    payload = jwt.decode(
        token,
        SECRET_KEY,
        algorithms=[ALGORITHM]
    )

    return payload