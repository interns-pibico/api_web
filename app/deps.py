"""
FastAPI dependency injection functions.
Provides database sessions, language resolution, and common template context.
"""
from datetime import datetime
from typing import Generator

from fastapi import Depends, Request
from sqlmodel import Session

from app.core.config import settings
from app.database import get_session
from app.middleware.i18n import get_gettext


def get_db() -> Generator[Session, None, None]:
    """Database session dependency for API endpoints."""
    yield from get_session()


def get_current_language(request: Request) -> str:
    """Extract and validate the current language from query params."""
    lang = request.query_params.get("lang", settings.DEFAULT_LANGUAGE)
    if lang not in settings.supported_languages_list:
        lang = settings.DEFAULT_LANGUAGE
    return lang


def get_template_context(
    request: Request,
    lang: str = Depends(get_current_language),
) -> dict:
    """Build common template context dict shared by all page routes."""
    return {
        "request": request,
        "lang": lang,
        "current_year": datetime.now().year,
        "_": get_gettext(lang),
    }
