"""
Internationalization utilities using Babel.
Provides gettext translation functions with per-language caching.
"""
import os
from pathlib import Path
from typing import Callable

from babel.support import Translations, NullTranslations

from app.core.config import settings

# Directory where .mo files live: i18n/{lang}/LC_MESSAGES/messages.mo
I18N_DIR = Path(__file__).resolve().parents[2] / "i18n"

# Cache loaded translations per language to avoid disk reads on every request
_translations_cache: dict[str, Translations | NullTranslations] = {}


def get_translations(lang: str) -> Translations | NullTranslations:
    """Load and cache Babel Translations for the given language."""
    if lang in _translations_cache:
        return _translations_cache[lang]

    locale_dir = str(I18N_DIR)
    if os.path.isdir(I18N_DIR / lang / "LC_MESSAGES"):
        trans = Translations.load(locale_dir, locales=[lang])
    else:
        trans = NullTranslations()

    _translations_cache[lang] = trans
    return trans


def get_gettext(lang: str) -> Callable[[str], str]:
    """Return a gettext function for the given language."""
    trans = get_translations(lang)
    return trans.gettext


def clear_translations_cache() -> None:
    """Clear the cache (useful after recompiling .mo files in dev)."""
    _translations_cache.clear()
