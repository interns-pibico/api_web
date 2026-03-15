"""Data access layer for projects."""
from typing import Optional

from sqlmodel import Session, select

from app.models.projects import Project
from app.schemas.projects import ProjectCreate, ProjectUpdate


class ProjectRepository:

    @staticmethod
    def get_all(
        session: Session,
        *,
        published_only: bool = True,
        skip: int = 0,
        limit: int = 50,
    ) -> list[Project]:
        stmt = select(Project)
        if published_only:
            stmt = stmt.where(Project.is_published == True)  # noqa: E712
        stmt = stmt.order_by(Project.created_at.desc()).offset(skip).limit(limit)
        return list(session.exec(stmt).all())

    @staticmethod
    def count(session: Session, *, published_only: bool = True) -> int:
        stmt = select(Project)
        if published_only:
            stmt = stmt.where(Project.is_published == True)  # noqa: E712
        return len(list(session.exec(stmt).all()))

    @staticmethod
    def get_by_slug(session: Session, slug: str) -> Optional[Project]:
        stmt = select(Project).where(Project.slug == slug)
        return session.exec(stmt).first()

    @staticmethod
    def get_by_id(session: Session, project_id: int) -> Optional[Project]:
        return session.get(Project, project_id)

    @staticmethod
    def create(session: Session, data: ProjectCreate) -> Project:
        project = Project.model_validate(data)
        session.add(project)
        session.commit()
        session.refresh(project)
        return project

    @staticmethod
    def update(session: Session, project_id: int, data: ProjectUpdate) -> Optional[Project]:
        project = session.get(Project, project_id)
        if not project:
            return None
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(project, key, value)
        session.add(project)
        session.commit()
        session.refresh(project)
        return project

    @staticmethod
    def delete(session: Session, project_id: int) -> bool:
        project = session.get(Project, project_id)
        if not project:
            return False
        session.delete(project)
        session.commit()
        return True
