from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import SessionLocal
from models import User
from schemas import UserLogin
from auth.security import verify_password, create_access_token
from fastapi import APIRouter, Depends, HTTPException, Response


router = APIRouter(prefix="/auth", tags=["auth"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/login")
def login(user: UserLogin, response: Response, db: Session = Depends(get_db)):

    db_user = db.query(User).filter(
        User.group_name == user.group_name
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid group or password"
        )

    if not verify_password(
        user.password,
        db_user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid group or password"
        )

    access_token = create_access_token(
        {"sub": str(db_user.id)}
    )
    response.set_cookie(key="access_token", value=access_token, httponly=True)

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }