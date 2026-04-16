from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.rbac import require_educator
from app.dependencies import get_db
from app.models.user import User
from app.schemas.dashboard import DashboardResponse
from app.services import dashboard_service

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    _user: User = Depends(require_educator),
):
    stats = dashboard_service.get_dashboard_stats(db)
    case_dist = dashboard_service.get_case_status_distribution(db)
    plan_dist = dashboard_service.get_plan_progress_distribution(db)
    return DashboardResponse(
        stats=stats,
        case_status_distribution=case_dist,
        plan_progress_distribution=plan_dist,
    )
