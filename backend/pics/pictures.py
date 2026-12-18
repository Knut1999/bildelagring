from io import BytesIO
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.params import Depends
from fastapi.responses import FileResponse
from PIL import Image, ImageOps
from sqlalchemy.orm import Session

from auth.auth import get_current_user
from models import Picture, User
from database import get_db

router = APIRouter(prefix="/pics", tags=["pics"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
THUMBNAIL_DIR = UPLOAD_DIR / ".thumbnails"
THUMBNAIL_DIR.mkdir(exist_ok=True)
THUMBNAIL_SIZE = (480, 480)
MAX_UPLOAD_SIZE = 20 * 1024 * 1024
ALLOWED_EXTENSIONS = {".gif", ".jpeg", ".jpg", ".png", ".webp"}
IMAGE_CACHE_HEADERS = {
    "Cache-Control": "private, max-age=3600",
    "Vary": "Cookie",
}


def create_thumbnail(contents: bytes) -> bytes:
    try:
        with Image.open(BytesIO(contents)) as image:
            image = ImageOps.exif_transpose(image)
            image.thumbnail(THUMBNAIL_SIZE, Image.Resampling.LANCZOS)
            image = image.convert("RGBA" if "A" in image.getbands() else "RGB")

            thumbnail = BytesIO()
            image.save(thumbnail, format="WEBP", quality=80, method=4)
            return thumbnail.getvalue()
    except (Image.DecompressionBombError, OSError, ValueError) as error:
        raise HTTPException(status_code=400, detail="Invalid image file") from error


def thumbnail_path_for(filename: str) -> Path:
    return THUMBNAIL_DIR / f"{Path(filename).stem}.webp"


def save_thumbnail(path: Path, contents: bytes) -> None:
    temporary_path = path.with_name(f"{uuid4().hex}.tmp")
    try:
        temporary_path.write_bytes(contents)
        temporary_path.replace(path)
    finally:
        temporary_path.unlink(missing_ok=True)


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


@router.get("/{picture_id}/thumbnail")
def get_picture_thumbnail(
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
    if not file_path.is_file():
        raise HTTPException(status_code=404, detail="Picture file not found")

    thumbnail_path = thumbnail_path_for(picture.filename)
    if not thumbnail_path.is_file():
        thumbnail = create_thumbnail(file_path.read_bytes())
        save_thumbnail(thumbnail_path, thumbnail)

    return FileResponse(
        thumbnail_path,
        media_type="image/webp",
        headers=IMAGE_CACHE_HEADERS,
    )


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
    thumbnail_path = thumbnail_path_for(picture.filename)
    if thumbnail_path.is_file():
        thumbnail_path.unlink()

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

    thumbnail = create_thumbnail(contents)
    filename = f"{uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename
    file_path.write_bytes(contents)
    save_thumbnail(thumbnail_path_for(filename), thumbnail)

    picture = Picture(
        group_name=current_user.group_name,
        filename=filename
    )

    db.add(picture)
    db.commit()
    db.refresh(picture)

    return picture
