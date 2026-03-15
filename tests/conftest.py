"""
Shared test fixtures.
Uses SQLite in-memory so tests never touch the real PostgreSQL database.
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import StaticPool, create_engine, JSON
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import SQLModel, Session

from app.deps import get_db
from app.main import app

# Make JSONB render as JSON on SQLite
from sqlalchemy.ext.compiler import compiles

@compiles(JSONB, "sqlite")
def compile_jsonb_sqlite(type_, compiler, **kw):
    return compiler.visit_JSON(type_, **kw)

# In-memory SQLite engine shared across a test session
engine_test = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)


@pytest.fixture(scope="session", autouse=True)
def create_tables():
    """Create all tables once for the entire test session."""
    # Import models so metadata is populated
    import app.models  # noqa: F401
    SQLModel.metadata.create_all(engine_test)
    yield
    SQLModel.metadata.drop_all(engine_test)


@pytest.fixture()
def db_session():
    """Yield a fresh session per test, rolled back afterwards."""
    with Session(engine_test) as session:
        yield session
        session.rollback()


@pytest.fixture()
def client(db_session: Session):
    """TestClient with get_db overridden to use the test session."""

    def _override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
