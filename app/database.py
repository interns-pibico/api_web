"""
Database configuration and session management.
Uses SQLModel (wrapping SQLAlchemy) with synchronous psycopg2 driver.
"""
from typing import Generator

from sqlalchemy import create_engine
from sqlmodel import SQLModel, Session

from app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DB_ECHO,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
)


def create_db_and_tables() -> None:
    """Create all tables from SQLModel metadata. For development only; production uses Alembic."""
    SQLModel.metadata.create_all(engine)


def get_session() -> Generator[Session, None, None]:
    """Yield a database session and ensure it is closed after use."""
    with Session(engine) as session:
        yield session
