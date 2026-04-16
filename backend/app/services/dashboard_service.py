from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.behavior_case import BehaviorCase, CaseStatus
from app.models.client import Client
from app.models.dog import Dog
from app.models.session import Session as SessionModel
from app.models.training_plan import PlanStatus, TrainingPlan


def get_dashboard_stats(db: Session) -> dict:
    active_clients = db.query(Client).count()
    total_dogs = db.query(Dog).count()
    active_plans = (
        db.query(TrainingPlan)
        .filter(TrainingPlan.status == PlanStatus.ACTIVE)
        .count()
    )
    total_sessions = db.query(SessionModel).count()
    completed_cases = (
        db.query(BehaviorCase)
        .filter(BehaviorCase.status == CaseStatus.COMPLETED)
        .count()
    )
    in_progress_cases = (
        db.query(BehaviorCase)
        .filter(BehaviorCase.status == CaseStatus.IN_PROGRESS)
        .count()
    )
    return {
        "active_clients": active_clients,
        "total_dogs": total_dogs,
        "active_plans": active_plans,
        "total_sessions": total_sessions,
        "completed_cases": completed_cases,
        "in_progress_cases": in_progress_cases,
    }


def get_case_status_distribution(db: Session) -> list[dict]:
    results = (
        db.query(BehaviorCase.status, func.count(BehaviorCase.id))
        .group_by(BehaviorCase.status)
        .all()
    )
    return [{"status": str(r[0].value), "count": r[1]} for r in results]


def get_plan_progress_distribution(db: Session) -> list[dict]:
    buckets = [
        ("0-25%", 0, 25),
        ("26-50%", 26, 50),
        ("51-75%", 51, 75),
        ("76-100%", 76, 100),
    ]
    result = []
    for label, low, high in buckets:
        count = (
            db.query(TrainingPlan)
            .filter(
                TrainingPlan.progress_pct >= low,
                TrainingPlan.progress_pct <= high,
            )
            .count()
        )
        result.append({"range": label, "count": count})
    return result
