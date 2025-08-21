# FastAPI backend for TeeShop

## Prerequisites
- Python 3.10+

## Setup
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
```

## Run (development)
```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

## Environment
Create a `.env` file next to this README (see example values):

```
ADMIN_EMAIL=admin@teeshop.com
ADMIN_PASSWORD=admin123
SECRET_KEY=change-me
CORS_ORIGINS=http://localhost:3000
ACCESS_TOKEN_EXPIRE_MINUTES=120
DATABASE_URL=sqlite:///./teeshop.db
```

## Features
- JWT auth (signup, login, me)
- Users with roles (user/admin); seeded admin on startup
- Products CRUD (admin for write)
- Orders create/list/get; user-scoped listing; admin listing and status updates
- Simple stats for admin dashboard

## Notes
This is a minimal starter using SQLite. For production, add migrations (Alembic), move secrets out of `.env`, and harden CORS.

