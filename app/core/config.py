"""
Centralized application configuration.
Reads variables from the .env file and provides validation with Pydantic.
"""
from pydantic_settings import BaseSettings
from typing import List
from functools import lru_cache


class Settings(BaseSettings):
    """
    Application configuration using Pydantic Settings.
    Automatically reads from the .env file.
    """

    # ==========================================
    # APPLICATION
    # ==========================================
    APP_NAME: str = "pibiCo Web"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    ENVIRONMENT: str = "development"

    # ==========================================
    # SERVER
    # ==========================================
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # ==========================================
    # DATABASE
    # ==========================================
    DATABASE_URL: str
    DB_ECHO: bool = False

    # ==========================================
    # SECURITY
    # ==========================================
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # ==========================================
    # EMAIL
    # ==========================================
    SMTP_HOST: str
    SMTP_PORT: int
    SMTP_USER: str
    SMTP_PASSWORD: str
    CONTACT_EMAIL: str = "clientes@pibico.es"

    # ==========================================
    # PHONE
    # ==========================================
    CONTACT_PHONE_1: str = "676516562"
    CONTACT_PHONE_2: str = "680756089"
    # ==========================================
    # INTERNATIONALIZATION
    # ==========================================
    DEFAULT_LANGUAGE: str = "es"
    SUPPORTED_LANGUAGES: str = "es,en,fr,pt,de,it"

    @property
    def supported_languages_list(self) -> List[str]:
        """Convert the string of languages into a list"""
        return [lang.strip() for lang in self.SUPPORTED_LANGUAGES.split(",")]

    # ==========================================
    # DOMAINS
    # ==========================================
    DOMAIN_ES: str = "www.pibico.es"
    DOMAIN_ORG: str = "www.pibico.org"

    # ==========================================
    # PYDANTIC CONFIG
    # ==========================================
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


# ==========================================
# SINGLETON PATTERN
# ==========================================
@lru_cache()
def get_settings() -> Settings:
    """
    Creates a single instance of Settings (Singleton).
    The decorator @lru_cache ensures that it is only created once.
    """
    return Settings()


# Instancia global para importar facilmente
settings = get_settings()
