import os
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.auth.rbac import require_any
from app.config import settings
from app.dependencies import get_db
from app.models.file import EntityType, File
from app.models.user import User, UserRole
from app.schemas.file import FileListResponse, FileResponse as FileSchema
from app.services.file_service import get_storage, validate_file

router = APIRouter(prefix="/api/files", tags=["files"])


def _to_response(f: File) -> FileSchema:
    return FileSchema(
        id=str(f.id),
        entity_type=f.entity_type.value,
        entity_id=str(f.entity_id),
        original_filename=f.original_filename,
        stored_path=f.stored_path,
        file_size=f.file_size,
        content_type=f.content_type,
        uploaded_by=str(f.uploaded_by) if f.uploaded_by else None,
        visible_to_client=f.visible_to_client,
        created_at=f.created_at,
    )


@router.get("", response_model=FileListResponse)
def list_files(
    entity_type: str = Query(...),
    entity_id: UUID = Query(...),
    db: Session = Depends(get_db),
    user: User = Depends(require_any),
):
    query = db.query(File).filter(
        File.entity_type == entity_type,
        File.entity_id == entity_id,
    )
    if user.role == UserRole.CLIENT:
        query = query.filter(File.visible_to_client.is_(True))
    items = query.order_by(File.created_at.desc()).all()
    return FileListResponse(items=[_to_response(f) for f in items], total=len(items))


@router.post("", response_model=FileSchema, status_code=201)
async def upload_file(
    entity_type: str = Query(...),
    entity_id: UUID = Query(...),
    visible_to_client: bool = Query(True),
    file: UploadFile = ...,
    db: Session = Depends(get_db),
    user: User = Depends(require_any),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    file_data = await file.read()
    error = validate_file(file.filename, len(file_data))
    if error:
        raise HTTPException(status_code=400, detail=error)

    storage = get_storage()
    stored_path = storage.save(file_data, file.filename, file.content_type or "application/octet-stream")

    db_file = File(
        entity_type=entity_type,
        entity_id=entity_id,
        original_filename=file.filename,
        stored_path=stored_path,
        file_size=len(file_data),
        content_type=file.content_type or "application/octet-stream",
        uploaded_by=user.id,
        visible_to_client=visible_to_client,
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    return _to_response(db_file)


@router.get("/download/{filename}")
def download_file(
    filename: str,
    db: Session = Depends(get_db),
    user: User = Depends(require_any),
):
    db_file = db.query(File).filter(File.stored_path == filename).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")

    if user.role == UserRole.CLIENT and not db_file.visible_to_client:
        raise HTTPException(status_code=403, detail="Access denied")

    if settings.storage_backend == "s3":
        storage = get_storage()
        url = storage.get_url(db_file.stored_path)
        from fastapi.responses import RedirectResponse
        return RedirectResponse(url=url)

    file_path = os.path.join(settings.upload_dir, filename)
    safe_base = os.path.realpath(settings.upload_dir)
    safe_path = os.path.realpath(file_path)
    if not safe_path.startswith(safe_base):
        raise HTTPException(status_code=400, detail="Invalid path")

    if not os.path.exists(safe_path):
        raise HTTPException(status_code=404, detail="File not found on disk")

    return FileResponse(
        path=safe_path,
        filename=db_file.original_filename,
        media_type=db_file.content_type,
    )


@router.delete("/{file_id}", status_code=204)
def delete_file(
    file_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_any),
):
    db_file = db.query(File).filter(File.id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found")

    storage = get_storage()
    storage.delete(db_file.stored_path)
    db.delete(db_file)
    db.commit()
