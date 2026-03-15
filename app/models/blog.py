"""Blog models: posts, categories, and tags."""
from datetime import datetime
from typing import List, Optional

from sqlalchemy import Column, Text
from sqlmodel import Field, Relationship, SQLModel


class BlogPostTag(SQLModel, table=True):
    """Link table between BlogPost and BlogTag."""
    __tablename__ = "blog_post_tags"

    post_id: int = Field(foreign_key="blog_posts.id", primary_key=True)
    tag_id: int = Field(foreign_key="blog_tags.id", primary_key=True)


class BlogCategory(SQLModel, table=True):
    __tablename__ = "blog_categories"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=120)
    slug: str = Field(max_length=140, unique=True, index=True)
    description: Optional[str] = Field(default=None, max_length=500)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    posts: List["BlogPost"] = Relationship(back_populates="category")


class BlogTag(SQLModel, table=True):
    __tablename__ = "blog_tags"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=80)
    slug: str = Field(max_length=100, unique=True, index=True)

    posts: List["BlogPost"] = Relationship(back_populates="tags", link_model=BlogPostTag)


class BlogPost(SQLModel, table=True):
    __tablename__ = "blog_posts"

    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=300)
    slug: str = Field(max_length=320, unique=True, index=True)
    content: Optional[str] = Field(default=None, sa_column=Column(Text))
    excerpt: Optional[str] = Field(default=None, max_length=500)
    author: Optional[str] = Field(default=None, max_length=150)
    image_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = Field(default=None, foreign_key="blog_categories.id")
    lang: str = Field(default="es", max_length=5, index=True)
    is_published: bool = Field(default=False)
    published_at: Optional[datetime] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default=None)

    category: Optional[BlogCategory] = Relationship(back_populates="posts")
    tags: List[BlogTag] = Relationship(back_populates="posts", link_model=BlogPostTag)
