from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.behavior_case import (
    BehaviorCaseCreate,
    BehaviorCaseListResponse,
    BehaviorCaseResponse,
    BehaviorCaseUpdate,
)
from app.services import case_service

router = APIRouter(prefix="/api/cases", tags=["behavior_cases"])


def _to_response(case) -> BehaviorCaseResponse:
    return BehaviorCaseResponse(
        id=str(case.id),
        dog_id=str(case.dog_id),
        title=case.title,
        description=case.description,
        category=case.category.value if case.category else "other",
        severity=case.severity.value if case.severity else "medium",
        status=case.status.value if case.status else "new",
        created_at=case.created_at,
        updated_at=case.updated_at,
        dog_name=case.dog.name if hasattr(case, "dog") and case.dog else None,
    )


@router.get("", response_model=BehaviorCaseListResponse)
def list_cases(
    dog_id: UUID | None = Query(None),
    status: str | None = Query(None),
    category: str | None = Query(None),
    search: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    items, total = case_service.list_cases(
        db, dog_id=dog_id, status=status, category=category, search=search, skip=skip, limit=limit
    )
    return BehaviorCaseListResponse(items=[_to_response(c) for c in items], total=total)


@router.get("/{case_id}", response_model=BehaviorCaseResponse)
def get_case(
    case_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    case = case_service.get_case(db, case_id)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return _to_response(case)


@router.post("", response_model=BehaviorCaseResponse, status_code=201)
def create_case(
    body: BehaviorCaseCreate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    data = body.model_dump()
    case = case_service.create_case(db, data)
    return _to_response(case)


@router.patch("/{case_id}", response_model=BehaviorCaseResponse)
def update_case(
    case_id: UUID,
    body: BehaviorCaseUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    case = case_service.update_case(db, case_id, body.model_dump(exclude_unset=True))
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return _to_response(case)


@router.delete("/{case_id}", status_code=204)
def delete_case(
    case_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not case_service.delete_case(db, case_id):
        raise HTTPException(status_code=404, detail="Case not found")
