"""Products API endpoints."""
from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.deps import get_db
from app.schemas.products import ProductCategoryRead, ProductList, ProductRead
from app.services.pibi_service import PibiService

router = APIRouter()


@router.get("/", response_model=list[ProductList])
def list_products(db: Session = Depends(get_db)):
    """List all active products."""
    return PibiService.get_active_products(db)


@router.get("/categories", response_model=list[ProductCategoryRead])
def list_categories(db: Session = Depends(get_db)):
    """List product categories."""
    from app.repositories.products_repo import ProductRepository
    return ProductRepository.get_categories(db)


@router.get("/{slug}", response_model=ProductRead)
def get_product(slug: str, db: Session = Depends(get_db)):
    """Get a single product by slug."""
    return PibiService.get_product_detail(db, slug)
