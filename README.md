# PawProgress - Dog Educator SaaS Platform

A full-stack SaaS application for professional dog educators to manage clients, dogs, behavior cases, training plans, and sessions. Includes a client portal where customers can track progress and complete homework.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Drag & Drop | @dnd-kit |
| Backend | Python 3.12, FastAPI |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2.0 |
| Migrations | Alembic |
| Auth | JWT (access + refresh tokens), Argon2id |
| File Storage | Local filesystem (dev) / AWS S3 (production) |
| Containerization | Docker, Docker Compose |

## Features

- **Client Management** - Full CRUD with search and filters
- **Dog Profiles** - Medical notes, behavior data, linked to clients
- **Behavior Cases** - Track reactivity, separation anxiety, leash pulling, etc.
- **Training Plans** - Objectives, methodology, success criteria, auto-calculated progress
- **Training Steps** - Ordered steps with drag-and-drop reordering
- **Session Tracking** - In-person/virtual sessions with notes and homework
- **File Uploads** - Attach files to dogs, cases, plans, steps
- **Client Portal** - Separate experience for clients to track progress
- **Dashboard** - KPIs and charts for educators

## Local Development Setup

### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL 16+ (or Docker)

### Option 1: Docker Compose (Recommended)

```bash
# Clone and enter the project
cd dog-educator-saas

# Copy environment file
cp .env.example .env

# Start all services
docker compose up -d

# Run database migrations
docker compose exec backend alembic upgrade head

# Seed demo data
docker compose exec backend python seed.py
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Option 2: Manual Setup

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
alembic upgrade head

# Seed demo data
python seed.py

# Start the server
uvicorn app.main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Educator | admin@pawprogress.com | password123 |
| Client | client@example.com | password123 |
| Client | client2@example.com | password123 |

## Project Structure

```
dog-educator-saas/
├── backend/
│   ├── app/
│   │   ├── auth/          # JWT, password hashing, RBAC
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic v2 schemas
│   │   ├── routers/       # FastAPI route handlers
│   │   ├── services/      # Business logic layer
│   │   ├── config.py      # Settings (pydantic-settings)
│   │   ├── database.py    # DB engine and session
│   │   ├── dependencies.py# Auth and DB dependencies
│   │   └── main.py        # FastAPI app entry point
│   ├── alembic/           # Database migrations
│   ├── seed.py            # Demo data seeder
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios API modules
│   │   ├── components/    # UI components, layouts
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities, Zod validators
│   │   ├── pages/         # Page components (educator + portal)
│   │   ├── store/         # Zustand stores
│   │   ├── types/         # TypeScript type definitions
│   │   └── App.tsx        # Router with role-based layouts
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login (returns JWT)
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Educator APIs (requires educator role)
- `GET/POST /api/clients` - List/create clients
- `GET/PATCH/DELETE /api/clients/:id` - Client detail
- `GET/POST /api/dogs` - List/create dogs
- `GET/PATCH/DELETE /api/dogs/:id` - Dog detail
- `GET/POST /api/cases` - List/create behavior cases
- `GET/PATCH/DELETE /api/cases/:id` - Case detail
- `GET/POST /api/plans` - List/create training plans
- `GET/PATCH/DELETE /api/plans/:id` - Plan detail
- `GET/POST /api/steps` - List/create training steps
- `PUT /api/steps/plan/:id/reorder` - Reorder steps
- `GET/POST /api/sessions` - List/create sessions
- `GET /api/dashboard` - Dashboard stats and charts
- `GET/POST/DELETE /api/files` - File management
- `GET/POST /api/comments` - Comments

### Client Portal APIs (requires client role)
- `GET /api/portal/dashboard` - Portal dashboard
- `GET /api/portal/dogs` - Client's dogs
- `GET /api/portal/plans` - Visible training plans
- `GET /api/portal/plans/:id/steps` - Plan steps
- `PATCH /api/portal/steps/:id/complete` - Mark step complete
- `GET /api/portal/sessions` - Session history
- `POST /api/portal/comments` - Add comments
- `POST /api/portal/files` - Upload homework

## Cloud Deployment

### Backend (AWS ECS / Render / Railway)

1. Build and push Docker image:
```bash
cd backend
docker build -t pawprogress-api .
```

2. Set environment variables:
   - `DATABASE_URL` - PostgreSQL connection string
   - `SECRET_KEY` - Random 32+ character string
   - `CORS_ORIGINS` - Frontend URL
   - `STORAGE_BACKEND` - `s3` for production
   - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_S3_REGION`

3. Run migrations: `alembic upgrade head`

### Frontend (Vercel / Netlify)

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Deploy the `dist/` folder

3. Configure environment:
   - Set API proxy to backend URL
   - For Vercel, add a `vercel.json`:
```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://your-backend-url/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Database

Use a managed PostgreSQL service:
- AWS RDS
- Render PostgreSQL
- Railway PostgreSQL
- Supabase

## License

MIT
