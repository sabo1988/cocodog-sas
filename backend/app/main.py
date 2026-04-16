from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import (
    admin,
    auth,
    behavior_cases,
    clients,
    comments,
    dashboard,
    dogs,
    files,
    portal,
    sessions,
    training_plans,
    training_steps,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(
    title="PawProgress API",
    description="Dog Educator SaaS Platform",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [o.strip() for o in settings.cors_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(clients.router)
app.include_router(dogs.router)
app.include_router(behavior_cases.router)
app.include_router(training_plans.router)
app.include_router(training_steps.router)
app.include_router(sessions.router)
app.include_router(comments.router)
app.include_router(dashboard.router)
app.include_router(files.router)
app.include_router(portal.router)


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
