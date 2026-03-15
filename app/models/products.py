"""Product and ProductCategory models."""
from datetime import datetime
from typing import Any, Dict, List, Optional

from sqlalchemy import Column, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, Relationship, SQLModel


class ProductCategory(SQLModel, table=True):
    __tablename__ = "product_categories"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=120)
    slug: str = Field(max_length=140, unique=True, index=True)
    description: Optional[str] = Field(default=None, max_length=500)
    sort_order: int = Field(default=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    products: List["Product"] = Relationship(back_populates="category")


class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=200)
    slug: str = Field(max_length=220, unique=True, index=True)
    tagline: Optional[str] = Field(default=None, max_length=300)
    description: Optional[str] = Field(default=None, sa_column=Column(Text))
    features: Optional[Dict[str, Any]] = Field(default=None, sa_column=Column(JSONB))
    sectors: Optional[List[str]] = Field(default=None, sa_column=Column(JSONB))
    validations: Optional[List[Dict[str, Any]]] = Field(default=None, sa_column=Column(JSONB))
    implementations: Optional[List[str]] = Field(default=None, sa_column=Column(JSONB))
    image_url: Optional[str] = Field(default=None, max_length=500)
    demo_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = Field(default=None, foreign_key="product_categories.id")
    is_active: bool = Field(default=True)
    sort_order: int = Field(default=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default=None)

    category: Optional[ProductCategory] = Relationship(back_populates="products")
