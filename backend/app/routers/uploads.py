from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import Dict
import os
import uuid
import shutil


router = APIRouter()

UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))


@router.post("/", response_model=dict)
async def upload_image(file: UploadFile = File(...)) -> Dict[str, str]:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files are allowed")

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    _, ext = os.path.splitext(file.filename or "")
    if not ext:
        ext = ".png"
    filename = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, filename)

    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Static mount serves /uploads/<filename>
    return {"url": f"/uploads/{filename}", "filename": filename}


