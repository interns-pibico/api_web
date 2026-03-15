"""Data access layer for blog posts, categories, and tags."""
from typing import Optional

from sqlmodel import Session, select

from app.models.blog import BlogCategory, BlogPost, BlogTag
from app.schemas.blog import BlogPostCreate, BlogPostUpdate


class BlogRepository:

    @staticmethod
    def get_all(
        session: Session,
        *,
        lang: str | None = None,
        published_only: bool = True,
        skip: int = 0,
        limit: int = 20,
    ) -> list[BlogPost]:
        stmt = select(BlogPost)
        if published_only:
            stmt = stmt.where(BlogPost.is_published == True)  # noqa: E712
        if lang:
            stmt = stmt.where(BlogPost.lang == lang)
        stmt = stmt.order_by(BlogPost.published_at.desc()).offset(skip).limit(limit)
        return list(session.exec(stmt).all())

    @staticmethod
    def count(session: Session, *, lang: str | None = None, published_only: bool = True) -> int:
        stmt = select(BlogPost)
        if published_only:
            stmt = stmt.where(BlogPost.is_published == True)  # noqa: E712
        if lang:
            stmt = stmt.where(BlogPost.lang == lang)
        return len(list(session.exec(stmt).all()))

    @staticmethod
    def get_by_slug(session: Session, slug: str) -> Optional[BlogPost]:
        stmt = select(BlogPost).where(BlogPost.slug == slug)
        return session.exec(stmt).first()

    @staticmethod
    def get_by_id(session: Session, post_id: int) -> Optional[BlogPost]:
        return session.get(BlogPost, post_id)

    @staticmethod
    def create(session: Session, data: BlogPostCreate) -> BlogPost:
        post = BlogPost.model_validate(data)
        session.add(post)
        session.commit()
        session.refresh(post)
        return post

    @staticmethod
    def update(session: Session, post_id: int, data: BlogPostUpdate) -> Optional[BlogPost]:
        post = session.get(BlogPost, post_id)
        if not post:
            return None
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(post, key, value)
        session.add(post)
        session.commit()
        session.refresh(post)
        return post

    @staticmethod
    def delete(session: Session, post_id: int) -> bool:
        post = session.get(BlogPost, post_id)
        if not post:
            return False
        session.delete(post)
        session.commit()
        return True

    # --- Categories ---

    @staticmethod
    def get_categories(session: Session) -> list[BlogCategory]:
        return list(session.exec(select(BlogCategory)).all())

    # --- Tags ---

    @staticmethod
    def get_tags(session: Session) -> list[BlogTag]:
        return list(session.exec(select(BlogTag)).all())
