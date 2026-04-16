from pydantic import BaseModel


class DashboardStats(BaseModel):
    active_clients: int
    total_dogs: int
    active_plans: int
    total_sessions: int
    completed_cases: int
    in_progress_cases: int


class CaseStatusCount(BaseModel):
    status: str
    count: int


class PlanProgressBucket(BaseModel):
    range: str
    count: int


class DashboardResponse(BaseModel):
    stats: DashboardStats
    case_status_distribution: list[CaseStatusCount]
    plan_progress_distribution: list[PlanProgressBucket]
