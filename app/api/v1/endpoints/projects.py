"""Projects / Portfolio API endpoints."""
from fastapi import APIRouter, Depends, Query
from sqlmodel import Session

from app.deps import get_db
from app.schemas.projects import ProjectList, ProjectRead
from app.services.portfolio_service import PortfolioService

router = APIRouter()


@router.get("/", response_model=list[ProjectList])
def list_projects(
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=12, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """List published projects with pagination."""
    result = PortfolioService.get_published_projects(db, page=page, per_page=per_page)
    return result["items"]


@router.get("/{slug}", response_model=ProjectRead)
def get_project(slug: str, db: Session = Depends(get_db)):
    """Get a single project by slug."""
    return PortfolioService.get_project_detail(db, slug)
