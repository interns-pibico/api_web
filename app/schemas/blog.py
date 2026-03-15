"""Pydantic schemas for Blog API requests and responses."""
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


# --- Category ---

class BlogCategoryRead(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None

    model_config = {"from_attributes": True}


# --- Tag ---

class BlogTagRead(BaseModel):
    id: int
    name: str
    slug: str

    model_config = {"from_attributes": True}


# --- Post ---

class BlogPostBase(BaseModel):
    title: str = Field(max_length=300)
    slug: str = Field(max_length=320)
    content: Optional[str] = None
    excerpt: Optional[str] = Field(default=None, max_length=500)
    author: Optional[str] = Field(default=None, max_length=150)
    image_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = None
    lang: str = Field(default="es", max_length=5)


class BlogPostCreate(BlogPostBase):
    pass


class BlogPostUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=300)
    slug: Optional[str] = Field(default=None, max_length=320)
    content: Optional[str] = None
    excerpt: Optional[str] = Field(default=None, max_length=500)
    author: Optional[str] = Field(default=None, max_length=150)
    image_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = None
    lang: Optional[str] = Field(default=None, max_length=5)
    is_published: Optional[bool] = None
    published_at: Optional[datetime] = None


class BlogPostRead(BlogPostBase):
    id: int
    is_published: bool
    published_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    category: Optional[BlogCategoryRead] = None
    tags: List[BlogTagRead] = []

    model_config = {"from_attributes": True}


class BlogPostList(BaseModel):
    """Lightweight schema for listing posts."""
    id: int
    title: str
    slug: str
    excerpt: Optional[str] = None
    author: Optional[str] = None
    image_url: Optional[str] = None
    lang: str
    published_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
