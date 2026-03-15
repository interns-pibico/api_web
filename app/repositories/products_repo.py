"""Data access layer for products and product categories."""
from typing import Optional

from sqlmodel import Session, select

from app.models.products import Product, ProductCategory
from app.schemas.products import ProductCreate, ProductUpdate


class ProductRepository:

    @staticmethod
    def get_all(
        session: Session,
        *,
        active_only: bool = True,
        skip: int = 0,
        limit: int = 50,
    ) -> list[Product]:
        stmt = select(Product)
        if active_only:
            stmt = stmt.where(Product.is_active == True)  # noqa: E712
        stmt = stmt.order_by(Product.sort_order).offset(skip).limit(limit)
        return list(session.exec(stmt).all())

    @staticmethod
    def get_by_slug(session: Session, slug: str) -> Optional[Product]:
        stmt = select(Product).where(Product.slug == slug)
        return session.exec(stmt).first()

    @staticmethod
    def get_by_id(session: Session, product_id: int) -> Optional[Product]:
        return session.get(Product, product_id)

    @staticmethod
    def create(session: Session, data: ProductCreate) -> Product:
        product = Product.model_validate(data)
        session.add(product)
        session.commit()
        session.refresh(product)
        return product

    @staticmethod
    def update(session: Session, product_id: int, data: ProductUpdate) -> Optional[Product]:
        product = session.get(Product, product_id)
        if not product:
            return None
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(product, key, value)
        session.add(product)
        session.commit()
        session.refresh(product)
        return product

    @staticmethod
    def delete(session: Session, product_id: int) -> bool:
        product = session.get(Product, product_id)
        if not product:
            return False
        session.delete(product)
        session.commit()
        return True

    # --- Categories ---

    @staticmethod
    def get_categories(session: Session) -> list[ProductCategory]:
        return list(session.exec(select(ProductCategory).order_by(ProductCategory.sort_order)).all())
