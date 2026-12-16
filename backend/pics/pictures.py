from fastapi import APIRouter, File, UploadFile
from fastapi.params import Depends
from sqlalchemy.orm import Session

from backend.auth.auth import get_current_user
from models import Picture
from database import get_db

from pathlib import Path

router = APIRouter(prefix="/pics", tags=["pics"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    file_path = UPLOAD_DIR / file.filename

    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())

    picture = Picture(
        group_name="...",
        filename=file.filename
    )

    db.add(picture)
    db.commit()
    db.refresh(picture)

    return picture

