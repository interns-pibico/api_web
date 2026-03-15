"""Business logic for projects / portfolio."""
from fastapi import HTTPException
from sqlmodel import Session

from app.repositories.projects_repo import ProjectRepository
from app.schemas.projects import ProjectCreate, ProjectUpdate


class PortfolioService:

    @staticmethod
    def get_published_projects(
        session: Session,
        *,
        page: int = 1,
        per_page: int = 50,
    ) -> dict:
        skip = (page - 1) * per_page
        projects = ProjectRepository.get_all(
            session, published_only=True, skip=skip, limit=per_page
        )
        total = ProjectRepository.count(session, published_only=True)
        return {
            "items": projects,
            "total": total,
            "page": page,
            "per_page": per_page,
            "pages": (total + per_page - 1) // per_page if per_page else 0,
        }

    @staticmethod
    def get_project_detail(session: Session, slug: str):
        project = ProjectRepository.get_by_slug(session, slug)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project

    @staticmethod
    def create_project(session: Session, data: ProjectCreate):
        existing = ProjectRepository.get_by_slug(session, data.slug)
        if existing:
            raise HTTPException(status_code=409, detail="Slug already exists")
        return ProjectRepository.create(session, data)

    @staticmethod
    def update_project(session: Session, project_id: int, data: ProjectUpdate):
        project = ProjectRepository.update(session, project_id, data)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return project

    @staticmethod
    def delete_project(session: Session, project_id: int) -> bool:
        if not ProjectRepository.delete(session, project_id):
            raise HTTPException(status_code=404, detail="Project not found")
        return True
