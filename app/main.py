import logging
from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import Depends, FastAPI, Request
from sqlmodel import Session
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pathlib import Path
from sqlalchemy import text

from app.api.v1.api import api_router
from app.core.config import settings
from app.database import engine
from app.deps import get_db, get_template_context
from app.services.portfolio_service import PortfolioService
from app.middleware.i18n import get_gettext

logger = logging.getLogger("uvicorn.error")

# Obtener ruta absoluta del directorio actual
BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"


# Lifespan: startup / shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: verify DB connection
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("DB connection verified")
    except Exception as e:
        logger.error(f"DB connection failed: {e}")
    yield
    # Shutdown: dispose engine
    engine.dispose()
    logger.info("DB engine disposed")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    lifespan=lifespan,
    root_path="/web",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://cris.pibico.es",
        "https://www.pibico.es",
        "https://www.pibico.org",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

# Jinja2 templates with i18n support
templates = Jinja2Templates(directory=BASE_DIR / "templates")
templates.env.add_extension("jinja2.ext.i18n")
# Default fallback for templates rendered outside request context (e.g. error handlers)
templates.env.globals.update(_=get_gettext(settings.DEFAULT_LANGUAGE))


# Exception handlers
@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    detail = getattr(exc, "detail", "Not found")
    if request.url.path.startswith("/api/") or "application/json" in request.headers.get("accept", ""):
        return JSONResponse(status_code=404, content={"detail": detail})
    lang = request.query_params.get("lang", settings.DEFAULT_LANGUAGE)
    return templates.TemplateResponse(
        "v1/base.html",
        {"request": request, "lang": lang, "page_title": "404 - No encontrado",
         "current_year": datetime.now().year, "_": get_gettext(lang)},
        status_code=404,
    )


@app.exception_handler(500)
async def server_error_handler(request: Request, exc):
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


# API v1
app.include_router(api_router, prefix="/api/v1")


# Routes
@app.get("/", response_class=HTMLResponse)
async def home(context: dict = Depends(get_template_context), db: Session = Depends(get_db)):
    result = PortfolioService.get_published_projects(db)
    context.update({
        "page_title": "pibiCo - Industrial Precision meets Digital Clarity",
        "meta_description": "Transformamos empresas industriales con soluciones digitales de precision.",
        "projects": result["items"],
    })
    return templates.TemplateResponse("v1/index.html", context)


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/favicon.ico")
async def favicon():
    """Servir favicon"""
    favicon_path = STATIC_DIR / "img" / "favicon.ico"
    if favicon_path.exists():
        return FileResponse(favicon_path)
    return JSONResponse(status_code=404, content={"error": "Favicon not found"})


# Is used for recharge the page automatically
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
