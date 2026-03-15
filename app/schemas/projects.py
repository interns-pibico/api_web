"""Pydantic schemas for Projects API requests and responses."""
from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class ProjectBase(BaseModel):
    title: str = Field(max_length=250)
    slug: str = Field(max_length=270)
    description: Optional[str] = None
    short_description: Optional[str] = None
    client_name: Optional[str] = Field(default=None, max_length=200)
    location: Optional[str] = Field(default=None, max_length=200)
    image_url: Optional[str] = Field(default=None, max_length=500)
    technologies: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    expected_results: Optional[List[str]] = None
    photos: Optional[List[str]] = None
    sector: Optional[str] = Field(default=None, max_length=120)
    start_date: Optional[date] = None
    end_date: Optional[date] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=250)
    slug: Optional[str] = Field(default=None, max_length=270)
    description: Optional[str] = None
    short_description: Optional[str] = None
    client_name: Optional[str] = Field(default=None, max_length=200)
    location: Optional[str] = Field(default=None, max_length=200)
    image_url: Optional[str] = Field(default=None, max_length=500)
    technologies: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    expected_results: Optional[List[str]] = None
    photos: Optional[List[str]] = None
    sector: Optional[str] = Field(default=None, max_length=120)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_published: Optional[bool] = None


class ProjectRead(ProjectBase):
    id: int
    is_published: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ProjectList(BaseModel):
    """Lightweight schema for listing projects."""
    id: int
    title: str
    slug: str
    client_name: Optional[str] = None
    location: Optional[str] = None
    short_description: Optional[str] = None
    image_url: Optional[str] = None
    sector: Optional[str] = None
    technologies: Optional[List[str]] = None

    model_config = {"from_attributes": True}
