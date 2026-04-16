from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.auth.passwords import hash_password
from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User, UserRole
from app.schemas.admin import AdminUserCreate, AdminUserResponse, AdminUserUpdate

router = APIRouter(prefix="/api/admin/users", tags=["admin"])


@router.get("", response_model=list[AdminUserResponse])
def list_admin_users(
    _: User = Depends(require_educator),
    db: DBSession = Depends(get_db),
):
    users = (
        db.query(User)
        .filter(User.role == UserRole.EDUCATOR)
        .order_by(User.created_at.desc())
        .all()
    )
    return [
        AdminUserResponse(
            id=str(u.id),
            email=u.email,
            first_name=u.first_name,
            last_name=u.last_name,
            phone=u.phone,
            role=u.role.value,
            is_active=u.is_active,
            created_at=u.created_at.isoformat() if u.created_at else "",
        )
        for u in users
    ]


@router.post("", response_model=AdminUserResponse, status_code=201)
def create_admin_user(
    body: AdminUserCreate,
    _: User = Depends(require_educator),
    db: DBSession = Depends(get_db),
):
    existing = db.query(User).filter(User.email == body.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this email already exists",
        )

    user = User(
        email=body.email,
        password_hash=hash_password(body.password),
        role=UserRole.EDUCATOR,
        first_name=body.first_name,
        last_name=body.last_name,
        phone=body.phone,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return AdminUserResponse(
        id=str(user.id),
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        role=user.role.value,
        is_active=user.is_active,
        created_at=user.created_at.isoformat() if user.created_at else "",
    )


@router.patch("/{user_id}", response_model=AdminUserResponse)
def update_admin_user(
    user_id: str,
    body: AdminUserUpdate,
    _: User = Depends(require_educator),
    db: DBSession = Depends(get_db),
):
    user = (
        db.query(User)
        .filter(User.id == user_id, User.role == UserRole.EDUCATOR)
        .first()
    )
    if not user:
        raise HTTPException(status_code=404, detail="Admin user not found")

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    return AdminUserResponse(
        id=str(user.id),
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        role=user.role.value,
        is_active=user.is_active,
        created_at=user.created_at.isoformat() if user.created_at else "",
    )
