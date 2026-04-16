from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.client import ClientCreate, ClientListResponse, ClientResponse, ClientUpdate
from app.services import client_service

router = APIRouter(prefix="/api/clients", tags=["clients"])


def _to_response(client) -> ClientResponse:
    return ClientResponse(
        id=str(client.id),
        user_id=str(client.user_id),
        address=client.address,
        emergency_contact=client.emergency_contact,
        emergency_phone=client.emergency_phone,
        notes=client.notes,
        created_at=client.created_at,
        updated_at=client.updated_at,
        email=client.user.email if client.user else None,
        first_name=client.user.first_name if client.user else None,
        last_name=client.user.last_name if client.user else None,
        phone=client.user.phone if client.user else None,
    )


@router.get("", response_model=ClientListResponse)
def list_clients(
    search: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    items, total = client_service.list_clients(db, search=search, skip=skip, limit=limit)
    return ClientListResponse(items=[_to_response(c) for c in items], total=total)


@router.get("/{client_id}", response_model=ClientResponse)
def get_client(
    client_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    client = client_service.get_client(db, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return _to_response(client)


@router.post("", response_model=ClientResponse, status_code=201)
def create_client(
    body: ClientCreate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not body.email or not body.password or not body.first_name or not body.last_name:
        raise HTTPException(status_code=400, detail="email, password, first_name, last_name are required")
    client = client_service.create_client(
        db,
        email=body.email,
        password=body.password,
        first_name=body.first_name,
        last_name=body.last_name,
        phone=body.phone,
        address=body.address,
        emergency_contact=body.emergency_contact,
        emergency_phone=body.emergency_phone,
        notes=body.notes,
    )
    db.refresh(client)
    _ = client.user
    return _to_response(client)


@router.patch("/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: UUID,
    body: ClientUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    client = client_service.update_client(db, client_id, body.model_dump(exclude_unset=True))
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    _ = client.user
    return _to_response(client)


@router.delete("/{client_id}", status_code=204)
def delete_client(
    client_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not client_service.delete_client(db, client_id):
        raise HTTPException(status_code=404, detail="Client not found")
