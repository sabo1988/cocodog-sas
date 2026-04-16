"""Seed the database with demo data for local development."""

import sys
from datetime import date, datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.auth.passwords import hash_password
from app.database import Base, SessionLocal, engine
from app.models.behavior_case import BehaviorCase, CaseCategory, CaseSeverity, CaseStatus
from app.models.client import Client
from app.models.dog import Dog, DogSex
from app.models.session import Session as SessionModel, SessionType
from app.models.training_plan import PlanStatus, TrainingPlan
from app.models.training_step import StepStatus, TrainingStep
from app.models.user import User, UserRole


def seed():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    existing = db.query(User).filter(User.email == "admin@pawprogress.com").first()
    if existing:
        print("Database already seeded. Skipping.")
        db.close()
        return

    educator = User(
        email="admin@pawprogress.com",
        password_hash=hash_password("password123"),
        role=UserRole.EDUCATOR,
        first_name="Sarah",
        last_name="Johnson",
        phone="+1-555-100-0001",
    )
    db.add(educator)
    db.flush()

    client_user = User(
        email="client@example.com",
        password_hash=hash_password("password123"),
        role=UserRole.CLIENT,
        first_name="Mike",
        last_name="Thompson",
        phone="+1-555-200-0001",
    )
    db.add(client_user)
    db.flush()

    client = Client(
        user_id=client_user.id,
        address="123 Oak Street, Portland, OR 97201",
        emergency_contact="Jane Thompson",
        emergency_phone="+1-555-200-0002",
        notes="Referred by Dr. Martinez (vet).",
    )
    db.add(client)
    db.flush()

    client_user2 = User(
        email="client2@example.com",
        password_hash=hash_password("password123"),
        role=UserRole.CLIENT,
        first_name="Emily",
        last_name="Davis",
        phone="+1-555-300-0001",
    )
    db.add(client_user2)
    db.flush()

    client2 = Client(
        user_id=client_user2.id,
        address="456 Elm Avenue, Seattle, WA 98101",
        emergency_contact="Bob Davis",
        emergency_phone="+1-555-300-0002",
    )
    db.add(client2)
    db.flush()

    dog1 = Dog(
        client_id=client.id,
        name="Max",
        breed="German Shepherd",
        date_of_birth=date(2021, 3, 15),
        weight_kg=32.5,
        sex=DogSex.MALE,
        is_neutered=True,
        medical_notes="Up to date on vaccinations. Mild hip dysplasia.",
        behavior_notes="Reactive to other dogs on leash. Good recall off-leash.",
    )
    dog2 = Dog(
        client_id=client.id,
        name="Bella",
        breed="Labrador Retriever",
        date_of_birth=date(2022, 7, 20),
        weight_kg=28.0,
        sex=DogSex.FEMALE,
        is_neutered=True,
        behavior_notes="Pulls on leash. Loves fetch.",
    )
    dog3 = Dog(
        client_id=client2.id,
        name="Rocky",
        breed="French Bulldog",
        date_of_birth=date(2023, 1, 10),
        weight_kg=12.0,
        sex=DogSex.MALE,
        is_neutered=False,
        behavior_notes="Separation anxiety when left alone.",
    )
    db.add_all([dog1, dog2, dog3])
    db.flush()

    case1 = BehaviorCase(
        dog_id=dog1.id,
        title="Leash Reactivity to Other Dogs",
        description="Max lunges and barks at other dogs while on leash. Calm off-leash at dog parks.",
        category=CaseCategory.REACTIVITY,
        severity=CaseSeverity.HIGH,
        status=CaseStatus.IN_PROGRESS,
    )
    case2 = BehaviorCase(
        dog_id=dog2.id,
        title="Excessive Leash Pulling",
        description="Bella pulls hard on walks, especially when seeing squirrels.",
        category=CaseCategory.LEASH_PULLING,
        severity=CaseSeverity.MEDIUM,
        status=CaseStatus.ASSESSMENT,
    )
    case3 = BehaviorCase(
        dog_id=dog3.id,
        title="Separation Anxiety",
        description="Rocky whines and destroys items when left alone for more than 30 minutes.",
        category=CaseCategory.SEPARATION_ANXIETY,
        severity=CaseSeverity.HIGH,
        status=CaseStatus.NEW,
    )
    db.add_all([case1, case2, case3])
    db.flush()

    plan1 = TrainingPlan(
        case_id=case1.id,
        title="Desensitization & Counter-Conditioning",
        objective="Reduce leash reactivity to other dogs by 80%",
        methodology="BAT 2.0 protocol with gradual exposure and positive reinforcement",
        frequency="3x per week",
        success_criteria="Max can pass another dog at 10ft without reacting",
        progress_pct=33,
        status=PlanStatus.ACTIVE,
        visible_to_client=True,
    )
    plan2 = TrainingPlan(
        case_id=case2.id,
        title="Loose Leash Walking",
        objective="Teach Bella to walk on a loose leash consistently",
        methodology="Silky Leash technique with high-value treats",
        frequency="Daily practice, 15 min sessions",
        success_criteria="Bella walks 500m without pulling",
        progress_pct=0,
        status=PlanStatus.DRAFT,
        visible_to_client=False,
    )
    db.add_all([plan1, plan2])
    db.flush()

    now = datetime.now(timezone.utc)
    steps = [
        TrainingStep(
            plan_id=plan1.id,
            title="Distance Assessment",
            instructions="Find Max's threshold distance where he notices other dogs but doesn't react.",
            homework="Walk Max in a quiet area and note how far from another dog he starts reacting.",
            duration_minutes=30,
            repetitions=3,
            status=StepStatus.COMPLETED,
            order=1,
            visible_to_client=True,
            completed_at=now - timedelta(days=7),
        ),
        TrainingStep(
            plan_id=plan1.id,
            title="Engage-Disengage at Threshold",
            instructions="At threshold distance, mark and reward when Max looks at the other dog and then looks back at you.",
            homework="Practice the engage-disengage game at the park. Use high-value treats (chicken).",
            duration_minutes=20,
            repetitions=5,
            status=StepStatus.IN_PROGRESS,
            order=2,
            visible_to_client=True,
        ),
        TrainingStep(
            plan_id=plan1.id,
            title="Decrease Distance Gradually",
            instructions="Move 5 feet closer each session if Max remains calm at current distance.",
            homework="Record distance for each session. Only move closer after 3 calm sessions.",
            duration_minutes=25,
            repetitions=5,
            status=StepStatus.PENDING,
            order=3,
            visible_to_client=True,
        ),
    ]
    db.add_all(steps)
    db.flush()

    session1 = SessionModel(
        dog_id=dog1.id,
        plan_id=plan1.id,
        session_type=SessionType.IN_PERSON,
        scheduled_at=now - timedelta(days=14),
        duration_minutes=60,
        notes="Initial assessment session. Max is highly reactive at 30ft.",
        observations="Strong lunging. Arousal level 8/10. Recovers in about 15 seconds.",
        homework_given="Practice name game at home. 5 minutes, 3x daily.",
        next_session_date=(now - timedelta(days=7)).date(),
    )
    session2 = SessionModel(
        dog_id=dog1.id,
        plan_id=plan1.id,
        session_type=SessionType.IN_PERSON,
        scheduled_at=now - timedelta(days=7),
        duration_minutes=60,
        notes="Started engage-disengage at 25ft. Good progress.",
        observations="Reactivity threshold improved to 25ft. Arousal level 6/10.",
        homework_given="Continue engage-disengage at the park. Use chicken treats.",
    )
    session3 = SessionModel(
        dog_id=dog1.id,
        plan_id=plan1.id,
        session_type=SessionType.VIRTUAL,
        scheduled_at=now + timedelta(days=3),
        duration_minutes=30,
        notes="Check-in on homework progress.",
    )
    db.add_all([session1, session2, session3])

    db.commit()
    db.close()
    print("Database seeded successfully!")
    print()
    print("Demo accounts:")
    print("  Educator: admin@pawprogress.com / password123")
    print("  Client:   client@example.com / password123")
    print("  Client:   client2@example.com / password123")


if __name__ == "__main__":
    seed()
