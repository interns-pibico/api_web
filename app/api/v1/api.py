"""API v1 router. Aggregates all endpoint sub-routers."""
from fastapi import APIRouter

from app.api.v1.endpoints import blog, company, consulting, contact, products, projects, technology

api_router = APIRouter()

api_router.include_router(blog.router, prefix="/blog", tags=["blog"])
api_router.include_router(products.router, prefix="/products", tags=["products"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
api_router.include_router(contact.router, prefix="/contact", tags=["contact"])
api_router.include_router(company.router, prefix="/company", tags=["company"])
api_router.include_router(consulting.router, prefix="/consulting", tags=["consulting"])
api_router.include_router(technology.router, prefix="/technology", tags=["technology"])
