"""Consulting services API endpoints."""
from fastapi import APIRouter, Depends
from sqlmodel import Session

from app.deps import get_db
from app.services.pibi_service import PibiService

router = APIRouter()


@router.get("/services")
def list_services(db: Session = Depends(get_db)):
    """List all consulting service categories with their services."""
    return PibiService.get_all_services_grouped(db)
