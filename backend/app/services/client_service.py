from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.auth.passwords import hash_password
from app.models.client import Client
from app.models.user import User, UserRole


def list_clients(
    db: Session,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
) -> tuple[list[Client], int]:
    query = db.query(Client).options(joinedload(Client.user))
    if search:
        query = query.join(Client.user).filter(
            (User.first_name.ilike(f"%{search}%"))
            | (User.last_name.ilike(f"%{search}%"))
            | (User.email.ilike(f"%{search}%"))
        )
    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total


def get_client(db: Session, client_id: UUID) -> Client | None:
    return (
        db.query(Client)
        .options(joinedload(Client.user), joinedload(Client.dogs))
        .filter(Client.id == client_id)
        .first()
    )


def get_client_by_user_id(db: Session, user_id: UUID) -> Client | None:
    return db.query(Client).filter(Client.user_id == user_id).first()


def create_client(
    db: Session,
    email: str,
    password: str,
    first_name: str,
    last_name: str,
    phone: str | None = None,
    address: str | None = None,
    emergency_contact: str | None = None,
    emergency_phone: str | None = None,
    notes: str | None = None,
) -> Client:
    user = User(
        email=email,
        password_hash=hash_password(password),
        role=UserRole.CLIENT,
        first_name=first_name,
        last_name=last_name,
        phone=phone,
    )
    db.add(user)
    db.flush()

    client = Client(
        user_id=user.id,
        address=address,
        emergency_contact=emergency_contact,
        emergency_phone=emergency_phone,
        notes=notes,
    )
    db.add(client)
    db.commit()
    db.refresh(client)
    return client


def update_client(db: Session, client_id: UUID, data: dict) -> Client | None:
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        return None
    for key, value in data.items():
        if value is not None and hasattr(client, key):
            setattr(client, key, value)
    db.commit()
    db.refresh(client)
    return client


def delete_client(db: Session, client_id: UUID) -> bool:
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        return False
    user = db.query(User).filter(User.id == client.user_id).first()
    if user:
        db.delete(user)
    db.commit()
    return True
