from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.dog import DogCreate, DogListResponse, DogResponse, DogUpdate
from app.services import dog_service

router = APIRouter(prefix="/api/dogs", tags=["dogs"])


def _to_response(dog) -> DogResponse:
    return DogResponse(
        id=str(dog.id),
        client_id=str(dog.client_id),
        name=dog.name,
        breed=dog.breed,
        date_of_birth=dog.date_of_birth,
        weight_kg=float(dog.weight_kg) if dog.weight_kg else None,
        sex=dog.sex.value if dog.sex else None,
        is_neutered=dog.is_neutered,
        medical_notes=dog.medical_notes,
        behavior_notes=dog.behavior_notes,
        photo_url=dog.photo_url,
        created_at=dog.created_at,
        updated_at=dog.updated_at,
    )


@router.get("", response_model=DogListResponse)
def list_dogs(
    client_id: UUID | None = Query(None),
    search: str | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    items, total = dog_service.list_dogs(db, client_id=client_id, search=search, skip=skip, limit=limit)
    return DogListResponse(items=[_to_response(d) for d in items], total=total)


@router.get("/{dog_id}", response_model=DogResponse)
def get_dog(
    dog_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    dog = dog_service.get_dog(db, dog_id)
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    return _to_response(dog)


@router.post("", response_model=DogResponse, status_code=201)
def create_dog(
    body: DogCreate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    data = body.model_dump()
    dog = dog_service.create_dog(db, data)
    return _to_response(dog)


@router.patch("/{dog_id}", response_model=DogResponse)
def update_dog(
    dog_id: UUID,
    body: DogUpdate,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    dog = dog_service.update_dog(db, dog_id, body.model_dump(exclude_unset=True))
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    return _to_response(dog)


@router.delete("/{dog_id}", status_code=204)
def delete_dog(
    dog_id: UUID,
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    if not dog_service.delete_dog(db, dog_id):
        raise HTTPException(status_code=404, detail="Dog not found")
