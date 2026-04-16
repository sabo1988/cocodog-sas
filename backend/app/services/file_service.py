import os
import uuid
from abc import ABC, abstractmethod

import boto3
from botocore.exceptions import ClientError

from app.config import settings

ALLOWED_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".gif", ".webp",
    ".pdf", ".doc", ".docx",
    ".mp4", ".mov", ".avi", ".webm",
}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB


class FileStorageBackend(ABC):
    @abstractmethod
    def save(self, file_data: bytes, filename: str, content_type: str) -> str:
        ...

    @abstractmethod
    def get_url(self, stored_path: str) -> str:
        ...

    @abstractmethod
    def delete(self, stored_path: str) -> bool:
        ...


class LocalFileStorage(FileStorageBackend):
    def __init__(self, upload_dir: str):
        self.upload_dir = upload_dir
        os.makedirs(upload_dir, exist_ok=True)

    def save(self, file_data: bytes, filename: str, content_type: str) -> str:
        ext = os.path.splitext(filename)[1].lower()
        unique_name = f"{uuid.uuid4().hex}{ext}"
        path = os.path.join(self.upload_dir, unique_name)
        with open(path, "wb") as f:
            f.write(file_data)
        return unique_name

    def get_url(self, stored_path: str) -> str:
        return f"/api/files/download/{stored_path}"

    def delete(self, stored_path: str) -> bool:
        path = os.path.join(self.upload_dir, stored_path)
        if os.path.exists(path):
            os.remove(path)
            return True
        return False


class S3FileStorage(FileStorageBackend):
    def __init__(self):
        self.bucket = settings.aws_s3_bucket
        self.s3 = boto3.client(
            "s3",
            aws_access_key_id=settings.aws_access_key_id,
            aws_secret_access_key=settings.aws_secret_access_key,
            region_name=settings.aws_s3_region,
        )

    def save(self, file_data: bytes, filename: str, content_type: str) -> str:
        ext = os.path.splitext(filename)[1].lower()
        key = f"uploads/{uuid.uuid4().hex}{ext}"
        self.s3.put_object(
            Bucket=self.bucket,
            Key=key,
            Body=file_data,
            ContentType=content_type,
        )
        return key

    def get_url(self, stored_path: str) -> str:
        try:
            url = self.s3.generate_presigned_url(
                "get_object",
                Params={"Bucket": self.bucket, "Key": stored_path},
                ExpiresIn=3600,
            )
            return url
        except ClientError:
            return ""

    def delete(self, stored_path: str) -> bool:
        try:
            self.s3.delete_object(Bucket=self.bucket, Key=stored_path)
            return True
        except ClientError:
            return False


def get_storage() -> FileStorageBackend:
    if settings.storage_backend == "s3":
        return S3FileStorage()
    return LocalFileStorage(settings.upload_dir)


def validate_file(filename: str, size: int) -> str | None:
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return f"File type '{ext}' not allowed"
    if size > MAX_FILE_SIZE:
        return f"File exceeds maximum size of {MAX_FILE_SIZE // (1024*1024)}MB"
    return None
