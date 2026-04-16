from uuid import UUID

from sqlalchemy.orm import Session

from app.models.dog import Dog


def list_dogs(
    db: Session,
    client_id: UUID | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[Dog], int]:
    query = db.query(Dog)
    if client_id:
        query = query.filter(Dog.client_id == client_id)
    if search:
        query = query.filter(
            (Dog.name.ilike(f"%{search}%")) | (Dog.breed.ilike(f"%{search}%"))
        )
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total


def get_dog(db: Session, dog_id: UUID) -> Dog | None:
    return db.query(Dog).filter(Dog.id == dog_id).first()


def create_dog(db: Session, data: dict) -> Dog:
    dog = Dog(**data)
    db.add(dog)
    db.commit()
    db.refresh(dog)
    return dog


def update_dog(db: Session, dog_id: UUID, data: dict) -> Dog | None:
    dog = db.query(Dog).filter(Dog.id == dog_id).first()
    if not dog:
        return None
    for key, value in data.items():
        if value is not None and hasattr(dog, key):
            setattr(dog, key, value)
    db.commit()
    db.refresh(dog)
    return dog


def delete_dog(db: Session, dog_id: UUID) -> bool:
    dog = db.query(Dog).filter(Dog.id == dog_id).first()
    if not dog:
        return False
    db.delete(dog)
    db.commit()
    return True
