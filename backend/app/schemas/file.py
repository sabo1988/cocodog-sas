from datetime import datetime
from pydantic import BaseModel


class FileResponse(BaseModel):
    id: str
    entity_type: str
    entity_id: str
    original_filename: str
    stored_path: str
    file_size: int
    content_type: str
    uploaded_by: str | None
    visible_to_client: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class FileListResponse(BaseModel):
    items: list[FileResponse]
    total: int
