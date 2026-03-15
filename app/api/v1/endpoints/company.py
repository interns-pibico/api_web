"""Company information API endpoints."""
from fastapi import APIRouter

from app.core.config import settings

router = APIRouter()


@router.get("/about")
def about():
    """Return company information."""
    return {
        "name": "PibiCo - Compania de Inteligencia de Negocio y Control S.L.",
        "domains": {
            "es": settings.DOMAIN_ES,
            "org": settings.DOMAIN_ORG,
        },
        "contact": {
            "email": settings.CONTACT_EMAIL,
            "phone_1": settings.CONTACT_PHONE_1,
            "phone_2": settings.CONTACT_PHONE_2,
        },
        "languages": settings.supported_languages_list,
    }


@router.get("/team")
def team():
    """Return team members. Placeholder for future database-backed implementation."""
    return []
