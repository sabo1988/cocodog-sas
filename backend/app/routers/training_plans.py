from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.training_plan import (
    TrainingPlanCreate,
    TrainingPlanListResponse,
    TrainingPlanResponse,
    TrainingPlanUpdate,
)
from app.services import plan_service

router = APIRouter(prefix="/api/plans", tags=["training_plans"])


def _to_response(plan) -> TrainingPlanResponse:
    dog_name = None
    case_title = None
    if hasattr(plan, "behavior_case") and plan.behavior_case:
        case_title = plan.behavior_case.title
        if plan.behavior_case.dog:
            dog_name = plan.behavior_case.dog.name
    return TrainingPlanResponse(
        id=str(plan.id),
        case_id=str(plan.case_id),
        title=plan.title,
        objective=plan.objective,
        methodology=plan.methodology,
        frequency=plan.frequency,
        success_criteria=plan.success_criteria,
        progress_pct=plan.progress_pct,
        status=plan.status.value if plan.status else "draft",
        visible_to_client=plan.visible_to_client,
        created_at=plan.created_at,
        updated_at=plan.updated_at,
        dog_name=dog_name,
        case_title=case_title,
    )


@router.get("", response_model=TrainingPlanListResponse)
def list_plans(
    case_id: UUID | None = Query(None),
    status: str | None = Query(None),
    search: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    items, total = plan_service.list_plans(
        db, case_id=case_id, status=status, search=search, skip=skip, limit=limit
    )
    return TrainingPlanListResponse(items=[_to_response(p) for p in items], total=total)


@router.get("/{plan_id}", response_model=TrainingPlanResponse)
def get_plan(
    plan_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    plan = plan_service.get_plan(db, plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return _to_response(plan)


@router.post("", response_model=TrainingPlanResponse, status_code=201)
def create_plan(
    body: TrainingPlanCreate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    data = body.model_dump()
    plan = plan_service.create_plan(db, data)
    return _to_response(plan)


@router.patch("/{plan_id}", response_model=TrainingPlanResponse)
def update_plan(
    plan_id: UUID,
    body: TrainingPlanUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    plan = plan_service.update_plan(db, plan_id, body.model_dump(exclude_unset=True))
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return _to_response(plan)


@router.delete("/{plan_id}", status_code=204)
def delete_plan(
    plan_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not plan_service.delete_plan(db, plan_id):
        raise HTTPException(status_code=404, detail="Plan not found")
