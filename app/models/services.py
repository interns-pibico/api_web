"""Service and ServiceCategory models."""
from datetime import datetime
from typing import Optional, List

from sqlmodel import Field, Relationship, SQLModel


class ServiceCategory(SQLModel, table=True):
    __tablename__ = "service_categories"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=120)
    number: str = Field(max_length=4)  # "01", "02", etc.
    description: Optional[str] = Field(default=None, max_length=500)
    icon_class: Optional[str] = Field(default=None, max_length=80)
    sort_order: int = Field(default=0)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    services: List["Service"] = Relationship(back_populates="category")


class Service(SQLModel, table=True):
    __tablename__ = "services"

    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    icon_class: Optional[str] = Field(default=None, max_length=80)  # e.g. "fa-solid fa-bullseye"
    category_id: Optional[int] = Field(default=None, foreign_key="service_categories.id")
    sort_order: int = Field(default=0)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    category: Optional[ServiceCategory] = Relationship(back_populates="services")
