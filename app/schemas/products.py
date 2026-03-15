"""Pydantic schemas for Products API requests and responses."""
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


# --- Category ---

class ProductCategoryRead(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None

    model_config = {"from_attributes": True}


# --- Product ---

class ProductBase(BaseModel):
    name: str = Field(max_length=200)
    slug: str = Field(max_length=220)
    tagline: Optional[str] = Field(default=None, max_length=300)
    description: Optional[str] = None
    features: Optional[Dict[str, Any]] = None
    sectors: Optional[List[str]] = None
    validations: Optional[List[Dict[str, Any]]] = None
    implementations: Optional[List[str]] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    demo_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    tagline: Optional[str] = Field(default=None, max_length=300)
    description: Optional[str] = None
    features: Optional[Dict[str, Any]] = None
    sectors: Optional[List[str]] = None
    validations: Optional[List[Dict[str, Any]]] = None
    implementations: Optional[List[str]] = None
    image_url: Optional[str] = Field(default=None, max_length=500)
    demo_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = None
    is_active: Optional[bool] = None
    sort_order: Optional[int] = None


class ProductRead(ProductBase):
    id: int
    is_active: bool
    sort_order: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    category: Optional[ProductCategoryRead] = None

    model_config = {"from_attributes": True}


class ProductList(BaseModel):
    """Lightweight schema for listing products."""
    id: int
    name: str
    slug: str
    tagline: Optional[str] = None
    image_url: Optional[str] = None
    is_active: bool

    model_config = {"from_attributes": True}
