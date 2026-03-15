"""Business logic for pibiCo products and services."""
from fastapi import HTTPException
from sqlmodel import Session, select

from app.models.services import Service, ServiceCategory
from app.repositories.products_repo import ProductRepository
from app.schemas.products import ProductCreate, ProductUpdate


class PibiService:
    """Handles products (PILoT, etc.) and consulting service listings."""

    # --- Products ---

    @staticmethod
    def get_active_products(session: Session):
        return ProductRepository.get_all(session, active_only=True)

    @staticmethod
    def get_product_detail(session: Session, slug: str):
        product = ProductRepository.get_by_slug(session, slug)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product

    @staticmethod
    def create_product(session: Session, data: ProductCreate):
        existing = ProductRepository.get_by_slug(session, data.slug)
        if existing:
            raise HTTPException(status_code=409, detail="Slug already exists")
        return ProductRepository.create(session, data)

    @staticmethod
    def update_product(session: Session, product_id: int, data: ProductUpdate):
        product = ProductRepository.update(session, product_id, data)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        return product

    # --- Services ---

    @staticmethod
    def get_service_categories(session: Session) -> list[ServiceCategory]:
        stmt = (
            select(ServiceCategory)
            .where(ServiceCategory.is_active == True)  # noqa: E712
            .order_by(ServiceCategory.sort_order)
        )
        return list(session.exec(stmt).all())

    @staticmethod
    def get_services_by_category(session: Session, category_id: int) -> list[Service]:
        stmt = (
            select(Service)
            .where(Service.category_id == category_id, Service.is_active == True)  # noqa: E712
            .order_by(Service.sort_order)
        )
        return list(session.exec(stmt).all())

    @staticmethod
    def get_all_services_grouped(session: Session) -> list[dict]:
        """Return service categories with their services nested."""
        categories = PibiService.get_service_categories(session)
        result = []
        for cat in categories:
            services = PibiService.get_services_by_category(session, cat.id)
            result.append({
                "category": cat,
                "services": services,
            })
        return result
