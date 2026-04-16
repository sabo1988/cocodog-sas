from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.models.behavior_case import BehaviorCase
from app.models.dog import Dog


def list_cases(
    db: Session,
    dog_id: UUID | None = None,
    status: str | None = None,
    category: str | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[BehaviorCase], int]:
    query = db.query(BehaviorCase).options(joinedload(BehaviorCase.dog))
    if dog_id:
        query = query.filter(BehaviorCase.dog_id == dog_id)
    if status:
        query = query.filter(BehaviorCase.status == status)
    if category:
        query = query.filter(BehaviorCase.category == category)
    if search:
        query = query.filter(BehaviorCase.title.ilike(f"%{search}%"))
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total


def get_case(db: Session, case_id: UUID) -> BehaviorCase | None:
    return (
        db.query(BehaviorCase)
        .options(joinedload(BehaviorCase.dog), joinedload(BehaviorCase.training_plans))
        .filter(BehaviorCase.id == case_id)
        .first()
    )


def create_case(db: Session, data: dict) -> BehaviorCase:
    case = BehaviorCase(**data)
    db.add(case)
    db.commit()
    db.refresh(case)
    return case


def update_case(db: Session, case_id: UUID, data: dict) -> BehaviorCase | None:
    case = db.query(BehaviorCase).filter(BehaviorCase.id == case_id).first()
    if not case:
        return None
    for key, value in data.items():
        if value is not None and hasattr(case, key):
            setattr(case, key, value)
    db.commit()
    db.refresh(case)
    return case


def delete_case(db: Session, case_id: UUID) -> bool:
    case = db.query(BehaviorCase).filter(BehaviorCase.id == case_id).first()
    if not case:
        return False
    db.delete(case)
    db.commit()
    return True
