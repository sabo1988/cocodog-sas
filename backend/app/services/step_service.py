from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy.orm import Session

from app.models.training_step import StepStatus, TrainingStep
from app.services.plan_service import recalculate_progress


def list_steps(db: Session, plan_id: UUID) -> list[TrainingStep]:
    return (
        db.query(TrainingStep)
        .filter(TrainingStep.plan_id == plan_id)
        .order_by(TrainingStep.order)
        .all()
    )


def get_step(db: Session, step_id: UUID) -> TrainingStep | None:
    return db.query(TrainingStep).filter(TrainingStep.id == step_id).first()


def create_step(db: Session, data: dict) -> TrainingStep:
    plan_id = data.get("plan_id")
    if "order" not in data or data["order"] == 0:
        max_order = (
            db.query(TrainingStep)
            .filter(TrainingStep.plan_id == plan_id)
            .count()
        )
        data["order"] = max_order + 1
    step = TrainingStep(**data)
    db.add(step)
    db.commit()
    db.refresh(step)
    recalculate_progress(db, plan_id)
    return step


def update_step(db: Session, step_id: UUID, data: dict) -> TrainingStep | None:
    step = db.query(TrainingStep).filter(TrainingStep.id == step_id).first()
    if not step:
        return None

    for key, value in data.items():
        if value is not None and hasattr(step, key):
            setattr(step, key, value)

    if "status" in data and data["status"] == StepStatus.COMPLETED.value:
        step.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(step)
    recalculate_progress(db, step.plan_id)
    return step


def delete_step(db: Session, step_id: UUID) -> bool:
    step = db.query(TrainingStep).filter(TrainingStep.id == step_id).first()
    if not step:
        return False
    plan_id = step.plan_id
    db.delete(step)
    db.commit()
    recalculate_progress(db, plan_id)
    return True


def reorder_steps(db: Session, plan_id: UUID, step_ids: list[UUID]) -> list[TrainingStep]:
    for idx, sid in enumerate(step_ids):
        step = db.query(TrainingStep).filter(
            TrainingStep.id == sid, TrainingStep.plan_id == plan_id
        ).first()
        if step:
            step.order = idx + 1
    db.commit()
    return list_steps(db, plan_id)
