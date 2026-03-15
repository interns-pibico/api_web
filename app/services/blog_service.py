"""Business logic for blog posts."""
from fastapi import HTTPException
from sqlmodel import Session

from app.repositories.blog_repo import BlogRepository
from app.schemas.blog import BlogPostCreate, BlogPostRead, BlogPostUpdate


class BlogService:

    @staticmethod
    def get_published_posts(
        session: Session,
        *,
        lang: str | None = None,
        page: int = 1,
        per_page: int = 10,
    ) -> dict:
        skip = (page - 1) * per_page
        posts = BlogRepository.get_all(
            session, lang=lang, published_only=True, skip=skip, limit=per_page
        )
        total = BlogRepository.count(session, lang=lang, published_only=True)
        return {
            "items": posts,
            "total": total,
            "page": page,
            "per_page": per_page,
            "pages": (total + per_page - 1) // per_page if per_page else 0,
        }

    @staticmethod
    def get_post_detail(session: Session, slug: str) -> BlogPostRead:
        post = BlogRepository.get_by_slug(session, slug)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        return post

    @staticmethod
    def create_post(session: Session, data: BlogPostCreate):
        existing = BlogRepository.get_by_slug(session, data.slug)
        if existing:
            raise HTTPException(status_code=409, detail="Slug already exists")
        return BlogRepository.create(session, data)

    @staticmethod
    def update_post(session: Session, post_id: int, data: BlogPostUpdate):
        post = BlogRepository.update(session, post_id, data)
        if not post:
            raise HTTPException(status_code=404, detail="Post not found")
        return post

    @staticmethod
    def delete_post(session: Session, post_id: int) -> bool:
        if not BlogRepository.delete(session, post_id):
            raise HTTPException(status_code=404, detail="Post not found")
        return True

    @staticmethod
    def get_categories(session: Session):
        return BlogRepository.get_categories(session)

    @staticmethod
    def get_tags(session: Session):
        return BlogRepository.get_tags(session)
