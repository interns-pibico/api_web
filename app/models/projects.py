"""Project model for the portfolio section."""
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import Column, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, SQLModel


class Project(SQLModel, table=True):
    __tablename__ = "projects"

    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=250)
    slug: str = Field(max_length=270, unique=True, index=True)
    description: Optional[str] = Field(default=None, sa_column=Column(Text))
    client_name: Optional[str] = Field(default=None, max_length=200)
    image_url: Optional[str] = Field(default=None, max_length=500)
    location: Optional[str] = Field(default=None, max_length=200)
    short_description: Optional[str] = Field(default=None, sa_column=Column("short_description", Text))
    technologies: Optional[List[str]] = Field(default=None, sa_column=Column(JSONB))
    requirements: Optional[List[str]] = Field(default=None, sa_column=Column("requirements", JSONB))
    expected_results: Optional[List[str]] = Field(default=None, sa_column=Column("expected_results", JSONB))
    photos: Optional[List[str]] = Field(default=None, sa_column=Column("photos", JSONB))
    sector: Optional[str] = Field(default=None, max_length=120)
    start_date: Optional[date] = Field(default=None)
    end_date: Optional[date] = Field(default=None)
    is_published: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default=None)
