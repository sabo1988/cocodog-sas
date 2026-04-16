from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session as DBSession

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.session import SessionCreate, SessionListResponse, SessionResponse, SessionUpdate
from app.services import session_service

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


def _to_response(session) -> SessionResponse:
    return SessionResponse(
        id=str(session.id),
        dog_id=str(session.dog_id),
        plan_id=str(session.plan_id) if session.plan_id else None,
        session_type=session.session_type.value if session.session_type else "in_person",
        scheduled_at=session.scheduled_at,
        duration_minutes=session.duration_minutes,
        notes=session.notes,
        observations=session.observations,
        homework_given=session.homework_given,
        next_session_date=session.next_session_date,
        created_at=session.created_at,
        updated_at=session.updated_at,
        dog_name=session.dog.name if hasattr(session, "dog") and session.dog else None,
        plan_title=session.plan.title if hasattr(session, "plan") and session.plan else None,
    )


@router.get("", response_model=SessionListResponse)
def list_sessions(
    dog_id: UUID | None = Query(None),
    plan_id: UUID | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: DBSession = Depends(get_db),
    _user: User = Depends(require_educator),
):
    items, total = session_service.list_sessions(
        db, dog_id=dog_id, plan_id=plan_id, skip=skip, limit=limit
    )
    return SessionListResponse(items=[_to_response(s) for s in items], total=total)


@router.get("/{session_id}", response_model=SessionResponse)
def get_session(
    session_id: UUID,
    db: DBSession = Depends(get_db),
    _user: User = Depends(require_educator),
):
    session = session_service.get_session(db, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return _to_response(session)


@router.post("", response_model=SessionResponse, status_code=201)
def create_session(
    body: SessionCreate,
    db: DBSession = Depends(get_db),
    _user: User = Depends(require_educator),
):
    data = body.model_dump()
    session = session_service.create_session(db, data)
    return _to_response(session)


@router.patch("/{session_id}", response_model=SessionResponse)
def update_session(
    session_id: UUID,
    body: SessionUpdate,
    db: DBSession = Depends(get_db),
    _user: User = Depends(require_educator),
):
    session = session_service.update_session(db, session_id, body.model_dump(exclude_unset=True))
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return _to_response(session)


@router.delete("/{session_id}", status_code=204)
def delete_session(
    session_id: UUID,
    db: DBSession = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not session_service.delete_session(db, session_id):
        raise HTTPException(status_code=404, detail="Session not found")
