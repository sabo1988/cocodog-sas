from uuid import UUID

from sqlalchemy.orm import Session as DBSession
from sqlalchemy.orm import joinedload

from app.models.dog import Dog
from app.models.session import Session
from app.models.training_plan import TrainingPlan


def list_sessions(
    db: DBSession,
    dog_id: UUID | None = None,
    plan_id: UUID | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[Session], int]:
    query = db.query(Session).options(
        joinedload(Session.dog), joinedload(Session.plan)
    )
    if dog_id:
        query = query.filter(Session.dog_id == dog_id)
    if plan_id:
        query = query.filter(Session.plan_id == plan_id)
    query = query.order_by(Session.scheduled_at.desc())
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total


def get_session(db: DBSession, session_id: UUID) -> Session | None:
    return (
        db.query(Session)
        .options(joinedload(Session.dog), joinedload(Session.plan))
        .filter(Session.id == session_id)
        .first()
    )


def create_session(db: DBSession, data: dict) -> Session:
    session = Session(**data)
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def update_session(db: DBSession, session_id: UUID, data: dict) -> Session | None:
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        return None
    for key, value in data.items():
        if value is not None and hasattr(session, key):
            setattr(session, key, value)
    db.commit()
    db.refresh(session)
    return session


def delete_session(db: DBSession, session_id: UUID) -> bool:
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        return False
    db.delete(session)
    db.commit()
    return True
