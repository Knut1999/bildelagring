from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.params import Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from models import Picture, User
from database import get_db

from pathlib import Path
from uuid import uuid4

router = APIRouter(prefix="/pics", tags=["pics"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
MAX_UPLOAD_SIZE = 20 * 1024 * 1024
ALLOWED_EXTENSIONS = {".gif", ".jpeg", ".jpg", ".png", ".webp"}
IMAGE_CACHE_HEADERS = {
    "Cache-Control": "private, max-age=3600",
    "Vary": "Cookie",
}

@router.get("/")
def get_pictures(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    pictures = db.query(Picture).filter(
        Picture.group_name == current_user.group_name
    ).order_by(Picture.id.desc()).all()

    return [
        {"id": picture.id, "filename": picture.filename}
        for picture in pictures
    ]


@router.get("/{picture_id}/file")
def get_picture_file(
    picture_id: int,
    download: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    picture = db.query(Picture).filter(
        Picture.id == picture_id,
        Picture.group_name == current_user.group_name
    ).first()

    if picture is None:
        raise HTTPException(status_code=404, detail="Picture not found")

    file_path = UPLOAD_DIR / Path(picture.filename).name
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="Picture file not found")

    if download:
        filename = f"bilde-{picture.id}{file_path.suffix}"
        return FileResponse(
            file_path,
            filename=filename,
            content_disposition_type="attachment",
            headers=IMAGE_CACHE_HEADERS,
        )

    return FileResponse(
        file_path,
        content_disposition_type="inline",
        headers=IMAGE_CACHE_HEADERS,
    )


@router.delete("/{picture_id}")
def delete_picture(
    picture_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    picture = db.query(Picture).filter(
        Picture.id == picture_id,
        Picture.group_name == current_user.group_name
    ).first()

    if picture is None:
        raise HTTPException(status_code=404, detail="Picture not found")

    file_path = UPLOAD_DIR / Path(picture.filename).name
    if file_path.is_file():
        file_path.unlink()

    db.delete(picture)
    db.commit()

    return {"message": "Picture deleted"}


@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    extension = Path(file.filename or "").suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Unsupported image type")

    contents = await file.read(MAX_UPLOAD_SIZE + 1)
    if len(contents) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=413, detail="Image exceeds the 20 MB limit")

    filename = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename
    file_path.write_bytes(contents)

    picture = Picture(
        group_name=current_user.group_name,
        filename=filename
    )

    db.add(picture)
    db.commit()
    db.refresh(picture)

    return picture

