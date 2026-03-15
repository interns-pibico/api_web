"""
Import all models so Alembic and SQLModel.metadata can discover them.
"""
from app.models.services import ServiceCategory, Service  # noqa: F401
from app.models.products import ProductCategory, Product  # noqa: F401
from app.models.projects import Project  # noqa: F401
from app.models.blog import BlogCategory, BlogTag, BlogPost, BlogPostTag  # noqa: F401
