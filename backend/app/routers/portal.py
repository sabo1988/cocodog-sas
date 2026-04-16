from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from sqlalchemy.orm import Session, joinedload

from app.auth.rbac import require_client
from app.dependencies import get_db
from app.models.behavior_case import BehaviorCase
from app.models.client import Client
from app.models.comment import Comment
from app.models.dog import Dog
from app.models.file import File
from app.models.session import Session as SessionModel
from app.models.training_plan import TrainingPlan
from app.models.training_step import StepStatus, TrainingStep
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentResponse
from app.schemas.dog import DogResponse
from app.schemas.file import FileResponse as FileSchema
from app.schemas.session import SessionResponse
from app.schemas.training_plan import TrainingPlanResponse
from app.schemas.training_step import TrainingStepResponse
from app.services.file_service import get_storage, validate_file
from app.services.plan_service import recalculate_progress

router = APIRouter(prefix="/api/portal", tags=["portal"])


def _get_client(user: User, db: Session) -> Client:
    client = db.query(Client).filter(Client.user_id == user.id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client profile not found")
    return client


def _get_client_dog_ids(client: Client, db: Session) -> list[UUID]:
    dogs = db.query(Dog.id).filter(Dog.client_id == client.id).all()
    return [d[0] for d in dogs]


@router.get("/dashboard")
def portal_dashboard(
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)

    dogs = db.query(Dog).filter(Dog.client_id == client.id).all()

    case_ids = []
    if dog_ids:
        cases = db.query(BehaviorCase.id).filter(BehaviorCase.dog_id.in_(dog_ids)).all()
        case_ids = [c[0] for c in cases]

    active_plans = []
    if case_ids:
        plans = (
            db.query(TrainingPlan)
            .filter(
                TrainingPlan.case_id.in_(case_ids),
                TrainingPlan.visible_to_client.is_(True),
            )
            .all()
        )
        active_plans = plans

    pending_homework = []
    for plan in active_plans:
        steps = (
            db.query(TrainingStep)
            .filter(
                TrainingStep.plan_id == plan.id,
                TrainingStep.visible_to_client.is_(True),
                TrainingStep.status.in_([StepStatus.PENDING, StepStatus.IN_PROGRESS]),
            )
            .order_by(TrainingStep.order)
            .all()
        )
        for step in steps:
            if step.homework:
                pending_homework.append({
                    "step_id": str(step.id),
                    "plan_title": plan.title,
                    "step_title": step.title,
                    "homework": step.homework,
                    "status": step.status.value,
                })

    upcoming_sessions = []
    if dog_ids:
        sessions = (
            db.query(SessionModel)
            .filter(
                SessionModel.dog_id.in_(dog_ids),
                SessionModel.scheduled_at >= datetime.now(timezone.utc),
            )
            .order_by(SessionModel.scheduled_at)
            .limit(5)
            .all()
        )
        for s in sessions:
            upcoming_sessions.append({
                "id": str(s.id),
                "scheduled_at": s.scheduled_at.isoformat(),
                "session_type": s.session_type.value,
                "dog_name": s.dog.name if s.dog else None,
            })

    return {
        "dogs_count": len(dogs),
        "active_plans_count": len(active_plans),
        "pending_homework": pending_homework,
        "upcoming_sessions": upcoming_sessions,
        "plans": [
            {
                "id": str(p.id),
                "title": p.title,
                "progress_pct": p.progress_pct,
                "status": p.status.value,
            }
            for p in active_plans
        ],
    }


@router.get("/dogs", response_model=list[DogResponse])
def portal_dogs(
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dogs = db.query(Dog).filter(Dog.client_id == client.id).all()
    return [
        DogResponse(
            id=str(d.id),
            client_id=str(d.client_id),
            name=d.name,
            breed=d.breed,
            date_of_birth=d.date_of_birth,
            weight_kg=float(d.weight_kg) if d.weight_kg else None,
            sex=d.sex.value if d.sex else None,
            is_neutered=d.is_neutered,
            medical_notes=d.medical_notes,
            behavior_notes=d.behavior_notes,
            photo_url=d.photo_url,
            created_at=d.created_at,
            updated_at=d.updated_at,
        )
        for d in dogs
    ]


@router.get("/cases")
def portal_cases(
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)
    if not dog_ids:
        return []

    cases = (
        db.query(BehaviorCase)
        .options(joinedload(BehaviorCase.dog))
        .filter(BehaviorCase.dog_id.in_(dog_ids))
        .order_by(BehaviorCase.created_at.desc())
        .all()
    )
    return [
        {
            "id": str(c.id),
            "dog_id": str(c.dog_id),
            "title": c.title,
            "description": c.description,
            "category": c.category.value if hasattr(c.category, "value") else c.category,
            "severity": c.severity.value if hasattr(c.severity, "value") else c.severity,
            "status": c.status.value if hasattr(c.status, "value") else c.status,
            "created_at": c.created_at.isoformat(),
            "updated_at": c.updated_at.isoformat(),
            "dog_name": c.dog.name if c.dog else None,
        }
        for c in cases
    ]


@router.get("/cases/{case_id}")
def portal_case_detail(
    case_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)

    case = (
        db.query(BehaviorCase)
        .options(joinedload(BehaviorCase.dog))
        .filter(BehaviorCase.id == case_id, BehaviorCase.dog_id.in_(dog_ids))
        .first()
    )
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    return {
        "id": str(case.id),
        "dog_id": str(case.dog_id),
        "title": case.title,
        "description": case.description,
        "category": case.category.value if hasattr(case.category, "value") else case.category,
        "severity": case.severity.value if hasattr(case.severity, "value") else case.severity,
        "status": case.status.value if hasattr(case.status, "value") else case.status,
        "created_at": case.created_at.isoformat(),
        "updated_at": case.updated_at.isoformat(),
        "dog_name": case.dog.name if case.dog else None,
    }


@router.get("/plans", response_model=list[TrainingPlanResponse])
def portal_plans(
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)
    if not dog_ids:
        return []

    plans = (
        db.query(TrainingPlan)
        .options(
            joinedload(TrainingPlan.behavior_case).joinedload(BehaviorCase.dog)
        )
        .join(BehaviorCase)
        .filter(
            BehaviorCase.dog_id.in_(dog_ids),
            TrainingPlan.visible_to_client.is_(True),
        )
        .all()
    )
    return [
        TrainingPlanResponse(
            id=str(p.id),
            case_id=str(p.case_id),
            title=p.title,
            objective=p.objective,
            methodology=p.methodology,
            frequency=p.frequency,
            success_criteria=p.success_criteria,
            progress_pct=p.progress_pct,
            status=p.status.value,
            visible_to_client=p.visible_to_client,
            created_at=p.created_at,
            updated_at=p.updated_at,
            dog_name=p.behavior_case.dog.name if p.behavior_case and p.behavior_case.dog else None,
            case_title=p.behavior_case.title if p.behavior_case else None,
        )
        for p in plans
    ]


@router.get("/plans/{plan_id}/steps", response_model=list[TrainingStepResponse])
def portal_plan_steps(
    plan_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)

    plan = (
        db.query(TrainingPlan)
        .join(BehaviorCase)
        .filter(
            TrainingPlan.id == plan_id,
            BehaviorCase.dog_id.in_(dog_ids),
            TrainingPlan.visible_to_client.is_(True),
        )
        .first()
    )
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    steps = (
        db.query(TrainingStep)
        .filter(
            TrainingStep.plan_id == plan_id,
            TrainingStep.visible_to_client.is_(True),
        )
        .order_by(TrainingStep.order)
        .all()
    )
    return [
        TrainingStepResponse(
            id=str(s.id),
            plan_id=str(s.plan_id),
            title=s.title,
            instructions=s.instructions,
            homework=s.homework,
            duration_minutes=s.duration_minutes,
            repetitions=s.repetitions,
            status=s.status.value,
            order=s.order,
            visible_to_client=s.visible_to_client,
            completed_at=s.completed_at,
            created_at=s.created_at,
            updated_at=s.updated_at,
        )
        for s in steps
    ]


@router.patch("/steps/{step_id}/complete", response_model=TrainingStepResponse)
def portal_complete_step(
    step_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)

    step = (
        db.query(TrainingStep)
        .join(TrainingPlan)
        .join(BehaviorCase)
        .filter(
            TrainingStep.id == step_id,
            BehaviorCase.dog_id.in_(dog_ids),
            TrainingStep.visible_to_client.is_(True),
        )
        .first()
    )
    if not step:
        raise HTTPException(status_code=404, detail="Step not found")

    step.status = StepStatus.COMPLETED
    step.completed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(step)
    recalculate_progress(db, step.plan_id)

    return TrainingStepResponse(
        id=str(step.id),
        plan_id=str(step.plan_id),
        title=step.title,
        instructions=step.instructions,
        homework=step.homework,
        duration_minutes=step.duration_minutes,
        repetitions=step.repetitions,
        status=step.status.value,
        order=step.order,
        visible_to_client=step.visible_to_client,
        completed_at=step.completed_at,
        created_at=step.created_at,
        updated_at=step.updated_at,
    )


@router.get("/sessions", response_model=list[SessionResponse])
def portal_sessions(
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    client = _get_client(user, db)
    dog_ids = _get_client_dog_ids(client, db)
    if not dog_ids:
        return []

    sessions = (
        db.query(SessionModel)
        .options(joinedload(SessionModel.dog), joinedload(SessionModel.plan))
        .filter(SessionModel.dog_id.in_(dog_ids))
        .order_by(SessionModel.scheduled_at.desc())
        .limit(50)
        .all()
    )
    return [
        SessionResponse(
            id=str(s.id),
            dog_id=str(s.dog_id),
            plan_id=str(s.plan_id) if s.plan_id else None,
            session_type=s.session_type.value,
            scheduled_at=s.scheduled_at,
            duration_minutes=s.duration_minutes,
            notes=s.notes,
            observations=s.observations,
            homework_given=s.homework_given,
            next_session_date=s.next_session_date,
            created_at=s.created_at,
            updated_at=s.updated_at,
            dog_name=s.dog.name if s.dog else None,
            plan_title=s.plan.title if s.plan else None,
        )
        for s in sessions
    ]


@router.post("/comments", response_model=CommentResponse, status_code=201)
def portal_add_comment(
    body: CommentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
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
    return CommentResponse(
        id=str(comment.id),
        entity_type=comment.entity_type.value,
        entity_id=str(comment.entity_id),
        user_id=str(comment.user_id),
        content=comment.content,
        created_at=comment.created_at,
        updated_at=comment.updated_at,
        user_name=f"{user.first_name} {user.last_name}",
    )


@router.post("/files", response_model=FileSchema, status_code=201)
async def portal_upload_file(
    entity_type: str = Query(...),
    entity_id: UUID = Query(...),
    file: UploadFile = ...,
    db: Session = Depends(get_db),
    user: User = Depends(require_client),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    file_data = await file.read()
    error = validate_file(file.filename, len(file_data))
    if error:
        raise HTTPException(status_code=400, detail=error)

    storage = get_storage()
    stored_path = storage.save(file_data, file.filename, file.content_type or "application/octet-stream")

    db_file = File(
        entity_type=entity_type,
        entity_id=entity_id,
        original_filename=file.filename,
        stored_path=stored_path,
        file_size=len(file_data),
        content_type=file.content_type or "application/octet-stream",
        uploaded_by=user.id,
        visible_to_client=True,
    )
    db.add(db_file)
    db.commit()
    db.refresh(db_file)
    return FileSchema(
        id=str(db_file.id),
        entity_type=db_file.entity_type.value,
        entity_id=str(db_file.entity_id),
        original_filename=db_file.original_filename,
        stored_path=db_file.stored_path,
        file_size=db_file.file_size,
        content_type=db_file.content_type,
        uploaded_by=str(db_file.uploaded_by) if db_file.uploaded_by else None,
        visible_to_client=db_file.visible_to_client,
        created_at=db_file.created_at,
    )
