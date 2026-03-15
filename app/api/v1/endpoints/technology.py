"""Technology stack API endpoint."""
from fastapi import APIRouter

router = APIRouter()


@router.get("/stack")
def tech_stack():
    """Return the technology stack used by pibiCo."""
    return {
        "backend": ["Python", "FastAPI", "SQLAlchemy", "SQLModel", "PostgreSQL", "Alembic"],
        "frontend": ["Jinja2", "Three.js", "Vanilla JS", "CSS3"],
        "infrastructure": ["Nginx", "Gunicorn", "Uvicorn", "Supervisor", "Let's Encrypt"],
        "tools": ["Babel (i18n)", "Pydantic", "psycopg2"],
    }
