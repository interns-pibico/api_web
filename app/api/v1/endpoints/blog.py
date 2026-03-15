"""Blog API endpoints."""
from fastapi import APIRouter, Depends, Query
from sqlmodel import Session

from app.deps import get_db
from app.schemas.blog import BlogCategoryRead, BlogPostList, BlogPostRead, BlogTagRead
from app.services.blog_service import BlogService

router = APIRouter()


@router.get("/", response_model=list[BlogPostList])
def list_posts(
    lang: str | None = Query(default=None, max_length=5),
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    """List published blog posts with optional language filter and pagination."""
    result = BlogService.get_published_posts(db, lang=lang, page=page, per_page=per_page)
    return result["items"]


@router.get("/categories", response_model=list[BlogCategoryRead])
def list_categories(db: Session = Depends(get_db)):
    """List all blog categories."""
    return BlogService.get_categories(db)


@router.get("/tags", response_model=list[BlogTagRead])
def list_tags(db: Session = Depends(get_db)):
    """List all blog tags."""
    return BlogService.get_tags(db)


@router.get("/{slug}", response_model=BlogPostRead)
def get_post(slug: str, db: Session = Depends(get_db)):
    """Get a single blog post by slug."""
    return BlogService.get_post_detail(db, slug)
