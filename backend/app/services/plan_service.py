from uuid import UUID

from sqlalchemy.orm import Session, joinedload

from app.models.behavior_case import BehaviorCase
from app.models.training_plan import TrainingPlan
from app.models.training_step import StepStatus


def list_plans(
    db: Session,
    case_id: UUID | None = None,
    status: str | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[TrainingPlan], int]:
    query = db.query(TrainingPlan).options(
        joinedload(TrainingPlan.behavior_case).joinedload(BehaviorCase.dog)
    )
    if case_id:
        query = query.filter(TrainingPlan.case_id == case_id)
    if status:
        query = query.filter(TrainingPlan.status == status)
    if search:
        query = query.filter(TrainingPlan.title.ilike(f"%{search}%"))
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total


def get_plan(db: Session, plan_id: UUID) -> TrainingPlan | None:
    return (
        db.query(TrainingPlan)
        .options(
            joinedload(TrainingPlan.steps),
            joinedload(TrainingPlan.behavior_case).joinedload(BehaviorCase.dog),
        )
        .filter(TrainingPlan.id == plan_id)
        .first()
    )


def create_plan(db: Session, data: dict) -> TrainingPlan:
    plan = TrainingPlan(**data)
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


def update_plan(db: Session, plan_id: UUID, data: dict) -> TrainingPlan | None:
    plan = db.query(TrainingPlan).filter(TrainingPlan.id == plan_id).first()
    if not plan:
        return None
    for key, value in data.items():
        if value is not None and hasattr(plan, key):
            setattr(plan, key, value)
    db.commit()
    db.refresh(plan)
    return plan


def delete_plan(db: Session, plan_id: UUID) -> bool:
    plan = db.query(TrainingPlan).filter(TrainingPlan.id == plan_id).first()
    if not plan:
        return False
    db.delete(plan)
    db.commit()
    return True


def recalculate_progress(db: Session, plan_id: UUID) -> int:
    plan = (
        db.query(TrainingPlan)
        .options(joinedload(TrainingPlan.steps))
        .filter(TrainingPlan.id == plan_id)
        .first()
    )
    if not plan or not plan.steps:
        return 0
    total = len(plan.steps)
    completed = sum(1 for s in plan.steps if s.status == StepStatus.COMPLETED)
    pct = int((completed / total) * 100)
    plan.progress_pct = pct
    db.commit()
    return pct
