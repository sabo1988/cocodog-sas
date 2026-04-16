from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.rbac import require_any
from app.dependencies import get_db
from app.models.comment import Comment, CommentEntityType
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse

router = APIRouter(prefix="/api/comments", tags=["comments"])


def _to_response(comment: Comment) -> CommentResponse:
    user_name = None
    if comment.user:
        user_name = f"{comment.user.first_name} {comment.user.last_name}"
    return CommentResponse(
        id=str(comment.id),
        entity_type=comment.entity_type.value,
        entity_id=str(comment.entity_id),
        user_id=str(comment.user_id),
        content=comment.content,
        created_at=comment.created_at,
        updated_at=comment.updated_at,
        user_name=user_name,
    )


@router.get("", response_model=list[CommentResponse])
def list_comments(
    entity_type: str = Query(...),
    entity_id: UUID = Query(...),
    db: Session = Depends(get_db),
    _user: User = Depends(require_any),
):
    comments = (
        db.query(Comment)
        .filter(Comment.entity_type == entity_type, Comment.entity_id == entity_id)
        .order_by(Comment.created_at.desc())
        .all()
    )
    return [_to_response(c) for c in comments]


@router.post("", response_model=CommentResponse, status_code=201)
def create_comment(
    body: CommentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_any),
):
    comment = Comment(
        entity_type=body.entity_type,
        entity_id=body.entity_id,
        user_id=user.id,
        content=body.content,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    _ = comment.user
    return _to_response(comment)
