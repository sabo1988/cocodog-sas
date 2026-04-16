from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.training_step import (
    StepReorderRequest,
    TrainingStepCreate,
    TrainingStepResponse,
    TrainingStepUpdate,
)
from app.services import step_service

router = APIRouter(prefix="/api/steps", tags=["training_steps"])


def _to_response(step) -> TrainingStepResponse:
    return TrainingStepResponse(
        id=str(step.id),
        plan_id=str(step.plan_id),
        title=step.title,
        instructions=step.instructions,
        homework=step.homework,
        duration_minutes=step.duration_minutes,
        repetitions=step.repetitions,
        status=step.status.value if step.status else "pending",
        order=step.order,
        visible_to_client=step.visible_to_client,
        completed_at=step.completed_at,
        created_at=step.created_at,
        updated_at=step.updated_at,
    )


@router.get("/plan/{plan_id}", response_model=list[TrainingStepResponse])
def list_steps(
    plan_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    items = step_service.list_steps(db, plan_id)
    return [_to_response(s) for s in items]


@router.get("/{step_id}", response_model=TrainingStepResponse)
def get_step(
    step_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    step = step_service.get_step(db, step_id)
    if not step:
        raise HTTPException(status_code=404, detail="Step not found")
    return _to_response(step)


@router.post("", response_model=TrainingStepResponse, status_code=201)
def create_step(
    body: TrainingStepCreate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    data = body.model_dump()
    step = step_service.create_step(db, data)
    return _to_response(step)


@router.patch("/{step_id}", response_model=TrainingStepResponse)
def update_step(
    step_id: UUID,
    body: TrainingStepUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    step = step_service.update_step(db, step_id, body.model_dump(exclude_unset=True))
    if not step:
        raise HTTPException(status_code=404, detail="Step not found")
    return _to_response(step)


@router.delete("/{step_id}", status_code=204)
def delete_step(
    step_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not step_service.delete_step(db, step_id):
        raise HTTPException(status_code=404, detail="Step not found")


@router.put("/plan/{plan_id}/reorder", response_model=list[TrainingStepResponse])
def reorder_steps(
    plan_id: UUID,
    body: StepReorderRequest,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    steps = step_service.reorder_steps(db, plan_id, body.step_ids)
    return [_to_response(s) for s in steps]
