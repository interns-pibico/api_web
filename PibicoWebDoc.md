# pibiCo Web - Documentacion Tecnica Completa

**Proyecto:** pibiCo Web
**Version:** 1.0.0
**Fecha:** 2026-02-06
**Stack:** FastAPI + Jinja2 + Three.js + PostgreSQL + SQLModel + Alembic + Babel
**Dominio:** https://cris.pibico.es

---

## Indice

1. [Vision General](#1-vision-general)
2. [Estructura del Proyecto](#2-estructura-del-proyecto)
3. [Arquitectura de la Aplicacion](#3-arquitectura-de-la-aplicacion)
4. [Fase 1: Cimientos](#4-fase-1-cimientos)
5. [Fase 2: Modelos y Migraciones](#5-fase-2-modelos-y-migraciones)
6. [Fase 3: Schemas, Repositories y Services](#6-fase-3-schemas-repositories-y-services)
7. [Fase 4: Internacionalizacion (i18n)](#7-fase-4-internacionalizacion-i18n)
8. [Fase 5: Endpoints API v1](#8-fase-5-endpoints-api-v1)
9. [Fase 6: Infraestructura de Despliegue](#9-fase-6-infraestructura-de-despliegue)
10. [Fase 7: Tests](#10-fase-7-tests)
11. [Configuracion del Entorno](#11-configuracion-del-entorno)
12. [Dependencias](#12-dependencias)
13. [Comandos Utiles](#13-comandos-utiles)
14. [Diagrama de Dependencias entre Fases](#14-diagrama-de-dependencias-entre-fases)
15. [Problemas Resueltos](#15-problemas-resueltos)

---

## 1. Vision General

pibiCo Web es una aplicacion web hibrida que combina:

- **Frontend HTML** renderizado con Jinja2 + Three.js (escenas 3D de particulas, productos y bombilla)
- **API REST JSON** bajo `/api/v1/` con endpoints para blog, productos, proyectos, contacto, empresa, consultoria y tecnologia
- **Internacionalizacion** con Babel para 6 idiomas: es (defecto), en, fr, pt, de, it
- **Base de datos** PostgreSQL con SQLModel/SQLAlchemy y migraciones Alembic
- **Despliegue** con Gunicorn + Uvicorn Workers detras de Nginx con SSL

### Principio clave

El frontend ya estaba **completamente funcional** antes de iniciar el proceso. Todo el trabajo se centro en rellenar la infraestructura backend (31 ficheros Python a 0 bytes) sin romper nada del frontend existente.

---

## 2. Estructura del Proyecto

```
/home/erpnext/.services/api_web/
|
|-- .env                            # Variables de entorno (privado)
|-- .env.example                    # Plantilla de configuracion
|-- requirements.txt                # Dependencias Python
|-- alembic.ini                     # Configuracion de Alembic
|-- babel.cfg                       # Configuracion de extraccion Babel
|
|-- app/                            # Aplicacion principal
|   |-- __init__.py
|   |-- main.py                     # Entry point FastAPI (132 lineas)
|   |-- database.py                 # Engine SQLAlchemy y sesiones (30 lineas)
|   |-- deps.py                     # Inyeccion de dependencias (40 lineas)
|   |
|   |-- core/
|   |   |-- __init__.py
|   |   `-- config.py               # Pydantic Settings desde .env (96 lineas)
|   |
|   |-- middleware/
|   |   |-- __init__.py
|   |   `-- i18n.py                 # Traducciones Babel con cache (44 lineas)
|   |
|   |-- models/                     # Modelos SQLModel (ORM)
|   |   |-- __init__.py             # Re-exporta todos los modelos
|   |   |-- blog.py                 # BlogPost, BlogCategory, BlogTag, BlogPostTag
|   |   |-- products.py             # Product, ProductCategory (con JSONB)
|   |   |-- projects.py             # Project (con JSONB)
|   |   `-- services.py             # Service, ServiceCategory
|   |
|   |-- schemas/                    # Schemas Pydantic (validacion API)
|   |   |-- __init__.py
|   |   |-- blog.py                 # BlogPostRead, BlogPostList, etc.
|   |   |-- contact.py              # ContactForm, ContactResponse
|   |   |-- products.py             # ProductRead, ProductList, etc.
|   |   `-- projects.py             # ProjectRead, ProjectList, etc.
|   |
|   |-- repositories/               # Capa de acceso a datos
|   |   |-- __init__.py
|   |   |-- blog_repo.py            # BlogRepository (87 lineas)
|   |   |-- products_repo.py        # ProductRepository (69 lineas)
|   |   `-- projects_repo.py        # ProjectRepository (70 lineas)
|   |
|   |-- services/                   # Capa de logica de negocio
|   |   |-- __init__.py
|   |   |-- blog_service.py         # BlogService (65 lineas)
|   |   |-- mail_service.py         # MailService SMTP (55 lineas)
|   |   |-- pibi_service.py         # PibiService productos/servicios (71 lineas)
|   |   `-- portfolio_service.py    # PortfolioService proyectos (56 lineas)
|   |
|   |-- api/
|   |   |-- __init__.py
|   |   `-- v1/
|   |       |-- __init__.py
|   |       |-- api.py              # Router agregador (14 lineas)
|   |       `-- endpoints/
|   |           |-- __init__.py
|   |           |-- blog.py         # GET /, /categories, /tags, /{slug}
|   |           |-- products.py     # GET /, /categories, /{slug}
|   |           |-- projects.py     # GET /, /{slug}
|   |           |-- contact.py      # POST /
|   |           |-- company.py      # GET /about, /team
|   |           |-- consulting.py   # GET /services
|   |           `-- technology.py   # GET /stack
|   |
|   |-- templates/v1/               # Templates Jinja2 (16 ficheros)
|   |   |-- base.html               # Layout maestro
|   |   |-- index.html              # Pagina principal
|   |   |-- blog/                   # post_list.html, post_detail.html
|   |   |-- company/                # about_us.html, team.html
|   |   |-- products/               # products.html, product_detail.html
|   |   |-- projects/               # portfolio.html, project_detail.html
|   |   |-- modals/                 # cookies.html, legal.html
|   |   `-- partials/               # hero.html, services.html, clients.html, subsides.html
|   |
|   `-- static/                     # Ficheros estaticos
|       |-- css/                    # 9 hojas de estilo
|       |-- js/                     # 7 modulos JavaScript
|       |-- img/                    # 47 imagenes (SVG, PNG, ICO)
|       |   |-- brands/             # 25 logos de clientes
|       |   |-- flags/              # 6 banderas de idiomas
|       |   `-- pilot/              # 3 imagenes del producto PILoT
|       `-- vendor/
|           |-- three/r128/         # Three.js r128
|           |-- fontawesome/6.5.1/  # Font Awesome CSS + webfonts
|           `-- fonts/              # Google Fonts (Raleway, Poppins, Nunito Sans)
|
|-- alembic/
|   |-- env.py                      # Configuracion del entorno Alembic
|   |-- script.py.mako              # Template de migraciones
|   `-- versions/
|       `-- aa6ab0eab9ea_initial_schema.py
|
|-- i18n/                           # Ficheros de traduccion
|   |-- messages.pot                # Plantilla extraida (162 strings)
|   |-- es/LC_MESSAGES/             # Espanol (162/162 completo)
|   |-- en/LC_MESSAGES/             # Ingles (162/162 completo)
|   |-- fr/LC_MESSAGES/             # Frances (162/162 completo)
|   |-- pt/LC_MESSAGES/             # Portugues (162/162 completo)
|   |-- de/LC_MESSAGES/             # Aleman (162/162 completo)
|   `-- it/LC_MESSAGES/             # Italiano (162/162 completo)
|
|-- scripts/
|   |-- setup_db.py                 # Script de inicializacion de BD (175 lineas)
|   |-- supervisor.conf             # Configuracion Supervisor/Gunicorn
|   `-- nginx.conf                  # Configuracion Nginx con SSL
|
|-- tests/
|   |-- __init__.py
|   |-- conftest.py                 # Fixtures pytest (57 lineas)
|   |-- test_health.py              # 2 tests
|   |-- test_home.py                # 4 tests
|   |-- test_api_blog.py            # 6 tests
|   `-- test_api_contact.py         # 5 tests
|
|-- logs/                           # Directorio de logs
`-- venv/                           # Entorno virtual Python
```

**Total:** ~2.010 lineas de codigo Python en 51 ficheros

---

## 3. Arquitectura de la Aplicacion

### Patron por capas

```
Request
  |
  v
[Endpoint]  ------>  [Service]  ------>  [Repository]  ------>  [Model/DB]
  (API)              (Logica)            (Datos)                (SQLModel)
  |                                                                 |
  v                                                                 v
[Schema]                                                      [PostgreSQL]
(Validacion Pydantic)
```

### Flujo de una peticion API

1. **Endpoint** (`app/api/v1/endpoints/`) recibe la peticion HTTP
2. **Schema** (`app/schemas/`) valida el body/query params con Pydantic
3. **Dependency** (`app/deps.py`) inyecta la sesion de BD
4. **Service** (`app/services/`) ejecuta la logica de negocio
5. **Repository** (`app/repositories/`) accede a la BD via SQLModel
6. **Model** (`app/models/`) define la estructura de las tablas

### Flujo de una peticion HTML

1. `app/main.py` ruta `/` recibe la peticion
2. `get_template_context` inyecta: request, lang, current_year, funcion `_()`
3. Jinja2 renderiza el template con extension `jinja2.ext.i18n`
4. `_("string")` traduce el texto al idioma solicitado via Babel

---

## 4. Fase 1: Cimientos

**Objetivo:** Establecer la conexion a BD, inyeccion de dependencias, CORS, lifespan y error handlers.

### 4.1 database.py

Fichero central de conexion a la base de datos:

```python
# app/database.py
engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.DB_ECHO,
    pool_size=5,          # Conexiones permanentes en el pool
    max_overflow=10,      # Conexiones extra bajo carga
    pool_pre_ping=True,   # Verifica conexiones antes de usarlas
)

def get_session() -> Generator[Session, None, None]:
    """Yield a database session and ensure it is closed after use."""
    with Session(engine) as session:
        yield session
```

**Decisiones de diseno:**
- Driver sincrono `psycopg2-binary` (suficiente para la carga esperada)
- `pool_pre_ping=True` evita errores por conexiones cerradas por el servidor
- Funcion de conveniencia `create_db_and_tables()` solo para desarrollo

### 4.2 deps.py

Tres dependencias inyectables en endpoints y rutas:

```python
# app/deps.py

def get_db():
    """Sesion de BD para endpoints API."""
    yield from get_session()

def get_current_language(request: Request) -> str:
    """Extrae y valida el idioma del query param ?lang="""
    lang = request.query_params.get("lang", settings.DEFAULT_LANGUAGE)
    if lang not in settings.supported_languages_list:
        lang = settings.DEFAULT_LANGUAGE
    return lang

def get_template_context(request, lang=Depends(get_current_language)) -> dict:
    """Contexto comun para todas las rutas de paginas HTML."""
    return {
        "request": request,
        "lang": lang,
        "current_year": datetime.now().year,
        "_": get_gettext(lang),  # Funcion de traduccion Babel
    }
```

### 4.3 main.py

Punto de entrada de la aplicacion con:

- **Lifespan:** Verifica conexion a BD al arrancar, dispose al parar
- **CORS:** Origenes permitidos: cris.pibico.es, pibico.es, pibico.org
- **Error handlers:** 404 (HTML o JSON segun ruta), 500 (siempre JSON)
- **Static files:** Montados en `/static`
- **Templates Jinja2:** Con extension `jinja2.ext.i18n`

```python
# Lifespan: verificacion de BD
@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("DB connection verified")
    except Exception as e:
        logger.error(f"DB connection failed: {e}")
    yield
    engine.dispose()

# Error handler inteligente: JSON para /api/*, HTML para el resto
@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    detail = getattr(exc, "detail", "Not found")
    if request.url.path.startswith("/api/") or "application/json" in request.headers.get("accept", ""):
        return JSONResponse(status_code=404, content={"detail": detail})
    # ... renderiza template HTML 404
```

### 4.4 .env.example

Plantilla sanitizada con valores placeholder para facilitar la configuracion en nuevos entornos.

---

## 5. Fase 2: Modelos y Migraciones

**Objetivo:** Definir todos los modelos de BD y configurar Alembic.

### 5.1 Diagrama Entidad-Relacion

```
service_categories (1) -----> (*) services
product_categories (1) -----> (*) products
blog_categories    (1) -----> (*) blog_posts
blog_posts         (*) <----> (*) blog_tags   [via blog_post_tags]
projects           (standalone)
```

### 5.2 Modelos SQLModel

#### ServiceCategory + Service

```python
class ServiceCategory(SQLModel, table=True):
    __tablename__ = "service_categories"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=120)
    number: str = Field(max_length=4)        # "01", "02"
    description: Optional[str] = Field(default=None, max_length=500)
    icon_class: Optional[str] = Field(default=None, max_length=80)
    sort_order: int = Field(default=0)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    services: List["Service"] = Relationship(back_populates="category")

class Service(SQLModel, table=True):
    __tablename__ = "services"
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=200)
    description: Optional[str] = Field(default=None, max_length=1000)
    icon_class: Optional[str] = Field(default=None, max_length=80)
    category_id: Optional[int] = Field(default=None, foreign_key="service_categories.id")
    sort_order: int = Field(default=0)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    category: Optional[ServiceCategory] = Relationship(back_populates="services")
```

#### Product + ProductCategory (con JSONB)

```python
class Product(SQLModel, table=True):
    __tablename__ = "products"
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=200)
    slug: str = Field(max_length=220, unique=True, index=True)
    tagline: Optional[str] = Field(default=None, max_length=300)
    description: Optional[str] = Field(default=None, sa_column=Column(Text))
    features: Optional[Dict[str, Any]] = Field(default=None, sa_column=Column(JSONB))
    sectors: Optional[List[str]] = Field(default=None, sa_column=Column(JSONB))
    validations: Optional[List[Dict[str, Any]]] = Field(default=None, sa_column=Column(JSONB))
    implementations: Optional[List[str]] = Field(default=None, sa_column=Column(JSONB))
    image_url: Optional[str] = Field(default=None, max_length=500)
    demo_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = Field(default=None, foreign_key="product_categories.id")
    is_active: bool = Field(default=True)
    sort_order: int = Field(default=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default=None)
    category: Optional[ProductCategory] = Relationship(back_populates="products")
```

**Nota:** Se usan columnas JSONB de PostgreSQL para `features`, `sectors`, `validations` e `implementations`. Esto permite almacenar datos estructurados flexibles sin necesidad de tablas adicionales.

#### BlogPost + BlogCategory + BlogTag

```python
class BlogPostTag(SQLModel, table=True):
    """Tabla enlace many-to-many."""
    __tablename__ = "blog_post_tags"
    post_id: int = Field(foreign_key="blog_posts.id", primary_key=True)
    tag_id: int = Field(foreign_key="blog_tags.id", primary_key=True)

class BlogPost(SQLModel, table=True):
    __tablename__ = "blog_posts"
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=300)
    slug: str = Field(max_length=320, unique=True, index=True)
    content: Optional[str] = Field(default=None, sa_column=Column(Text))
    excerpt: Optional[str] = Field(default=None, max_length=500)
    author: Optional[str] = Field(default=None, max_length=150)
    image_url: Optional[str] = Field(default=None, max_length=500)
    category_id: Optional[int] = Field(default=None, foreign_key="blog_categories.id")
    lang: str = Field(default="es", max_length=5, index=True)
    is_published: bool = Field(default=False)
    published_at: Optional[datetime] = Field(default=None)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default=None)
    category: Optional[BlogCategory] = Relationship(back_populates="posts")
    tags: List[BlogTag] = Relationship(back_populates="posts", link_model=BlogPostTag)
```

#### Project (con JSONB)

```python
class Project(SQLModel, table=True):
    __tablename__ = "projects"
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=250)
    slug: str = Field(max_length=270, unique=True, index=True)
    description: Optional[str] = Field(default=None, sa_column=Column(Text))
    client_name: Optional[str] = Field(default=None, max_length=200)
    image_url: Optional[str] = Field(default=None, max_length=500)
    technologies: Optional[List[str]] = Field(default=None, sa_column=Column(JSONB))
    sector: Optional[str] = Field(default=None, max_length=120)
    start_date: Optional[date] = Field(default=None)
    end_date: Optional[date] = Field(default=None)
    is_published: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = Field(default=None)
```

### 5.3 Alembic

#### alembic/env.py

```python
# Override sqlalchemy.url desde settings del .env
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)

# Importar todos los modelos para que metadata este poblada
from app.models import *
target_metadata = SQLModel.metadata

# Naming convention para constraints
target_metadata.naming_convention = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}
```

#### Migracion inicial

- **Revision:** `aa6ab0eab9ea`
- **9 tablas creadas:** service_categories, services, product_categories, products, projects, blog_categories, blog_tags, blog_posts, blog_post_tags
- **+ 1 tabla:** alembic_version (gestion interna)

---

## 6. Fase 3: Schemas, Repositories y Services

**Objetivo:** Rellenar las capas de validacion, acceso a datos y logica de negocio.

### 6.1 Schemas Pydantic

Todos los schemas usan `model_config = {"from_attributes": True}` para la conversion automatica desde modelos SQLModel.

#### ContactForm (ejemplo representativo)

```python
class ContactForm(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    company: str | None = Field(default=None, max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    lang: str = Field(default="es", max_length=5)

class ContactResponse(BaseModel):
    success: bool
    message: str
```

#### Patron de schemas por entidad

Cada entidad (Blog, Products, Projects) sigue el mismo patron:
- `*Base` - Campos comunes compartidos
- `*Create` - Para creacion (hereda de Base)
- `*Update` - Para actualizacion (campos opcionales)
- `*Read` - Respuesta completa con id y timestamps
- `*List` - Respuesta ligera para listados

### 6.2 Repositories

Capa de acceso a datos con metodos estaticos. Patron comun:

```python
class BlogRepository:
    @staticmethod
    def get_all(session, *, lang=None, published_only=True, skip=0, limit=10):
        """Listar con filtros opcionales y paginacion."""
        ...

    @staticmethod
    def count(session, *, lang=None, published_only=True) -> int:
        """Contar registros para paginacion."""
        ...

    @staticmethod
    def get_by_slug(session, slug: str):
        """Buscar por slug unico."""
        ...

    @staticmethod
    def create(session, data) -> BlogPost:
        """Crear nuevo registro."""
        ...

    @staticmethod
    def update(session, post_id: int, data):
        """Actualizar registro existente."""
        ...

    @staticmethod
    def delete(session, post_id: int) -> bool:
        """Eliminar registro."""
        ...
```

Repositorios implementados:
- `BlogRepository` - Posts, categorias y tags
- `ProductRepository` - Productos y categorias
- `ProjectRepository` - Proyectos de portfolio

### 6.3 Services

Capa de logica de negocio que coordina repositories y lanza HTTPExceptions:

| Service | Responsabilidad |
|---------|----------------|
| `BlogService` | Publicacion de posts, paginacion, detalle por slug |
| `PibiService` | Productos y servicios agrupados por categoria |
| `PortfolioService` | Gestion de proyectos del portfolio |
| `MailService` | Envio de emails de contacto via SMTP |

#### MailService (envio de email)

```python
class MailService:
    @staticmethod
    def send_contact_email(data: ContactForm) -> bool:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"[pibiCo Web] Contacto de {data.name}"
        msg["From"] = settings.SMTP_USER
        msg["To"] = settings.CONTACT_EMAIL
        msg["Reply-To"] = data.email
        msg.attach(MIMEText(data.message, "plain"))
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, settings.CONTACT_EMAIL, msg.as_string())
```

---

## 7. Fase 4: Internacionalizacion (i18n)

**Objetivo:** Reemplazar `_=lambda x: x` con traducciones reales de Babel.

### 7.1 Arquitectura i18n

```
Template: {{ _("NUESTROS SERVICIOS") }}
    |
    v
deps.py: get_template_context() inyecta _=get_gettext(lang)
    |
    v
i18n.py: get_gettext(lang) -> trans.gettext
    |
    v
Babel: i18n/{lang}/LC_MESSAGES/messages.mo
```

### 7.2 middleware/i18n.py

```python
# Cache de traducciones en memoria para evitar lecturas a disco
_translations_cache: dict[str, Translations | NullTranslations] = {}

def get_translations(lang: str) -> Translations | NullTranslations:
    """Carga y cachea traducciones Babel para el idioma dado."""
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
    """Devuelve la funcion gettext para el idioma dado."""
    return get_translations(lang).gettext
```

### 7.3 Configuracion Babel

```ini
# babel.cfg
[python: app/**.py]
[jinja2: app/templates/**.html]
encoding = utf-8
```

### 7.4 Workflow de traducciones

```bash
# 1. Extraer strings de codigo y templates
pybabel extract -F babel.cfg -o i18n/messages.pot .

# 2. Inicializar catalogos por idioma
pybabel init -i i18n/messages.pot -d i18n -l es
pybabel init -i i18n/messages.pot -d i18n -l en
pybabel init -i i18n/messages.pot -d i18n -l fr
pybabel init -i i18n/messages.pot -d i18n -l pt
pybabel init -i i18n/messages.pot -d i18n -l de
pybabel init -i i18n/messages.pot -d i18n -l it

# 3. Editar ficheros .po con traducciones

# 4. Compilar a .mo
pybabel compile -d i18n

# 5. Actualizar catalogos cuando cambian strings
pybabel update -i i18n/messages.pot -d i18n
```

### 7.5 Estado de traducciones

| Idioma | Codigo | Strings | Estado |
|--------|--------|---------|--------|
| Espanol | es | 162/162 | Completo (msgstr = msgid, fuente es espanol) |
| Ingles | en | 162/162 | Completo |
| Frances | fr | 162/162 | Completo |
| Portugues | pt | 162/162 | Completo |
| Aleman | de | 162/162 | Completo |
| Italiano | it | 162/162 | Completo |

**Total: 972 strings traducidos** (162 x 6 idiomas)

### 7.6 Proceso de traduccion (fr, pt, de, it)

Los catalogos de frances, portugues, aleman e italiano se completaron mediante un script Python que usa la API de Babel para generar ficheros .po/.mo correctos sin problemas de formato.

**Metodo:**

1. Se creo un diccionario de traducciones por idioma con las 162 entradas (msgid espanol -> msgstr traducido)
2. Se uso `babel.messages.pofile.read_po()` para leer la plantilla .pot
3. Se creo un nuevo `Catalog` por idioma con las traducciones
4. Se escribieron los ficheros .po con `write_po()` y .mo con `write_mo()`
5. Se reinicio Gunicorn (`supervisorctl restart api_web`) para limpiar la cache de traducciones en memoria

**Verificacion en vivo:**

```
es: NUESTROS SERVICIOS
en: OUR SERVICES
fr: NOS SERVICES
pt: OS NOSSOS SERVIÇOS
de: UNSERE DIENSTLEISTUNGEN
it: I NOSTRI SERVIZI
```

**Nota sobre la cache:** El modulo `app/middleware/i18n.py` cachea las traducciones en memoria (`_translations_cache`). Tras recompilar ficheros .mo, es necesario reiniciar los workers de Gunicorn para que los nuevos .mo se carguen. En desarrollo con `--reload`, basta con llamar a `clear_translations_cache()`.

### 7.7 Muestra de traducciones por idioma

#### Navegacion

| Espanol | Frances | Portugues | Aleman | Italiano |
|---------|---------|-----------|--------|----------|
| Inicio | Accueil | Início | Startseite | Home |
| Servicios | Services | Serviços | Dienstleistungen | Servizi |
| Productos | Produits | Produtos | Produkte | Prodotti |
| Clientes | Clients | Clientes | Kunden | Clienti |
| Contacto | Contact | Contacto | Kontakt | Contatto |
| Idioma | Langue | Idioma | Sprache | Lingua |

#### Secciones principales

| Espanol | Frances | Portugues | Aleman | Italiano |
|---------|---------|-----------|--------|----------|
| NUESTROS SERVICIOS | NOS SERVICES | OS NOSSOS SERVIÇOS | UNSERE DIENSTLEISTUNGEN | I NOSTRI SERVIZI |
| Hablemos | Parlons-en | Falemos | Sprechen wir | Parliamone |
| Explorar Servicios | Explorer les services | Explorar serviços | Dienstleistungen entdecken | Esplora i servizi |
| Ver producto | Voir le produit | Ver produto | Produkt ansehen | Vedi prodotto |
| Solicitar informacion | Demander des informations | Solicitar informacao | Informationen anfordern | Richiedi informazioni |

#### Textos legales (RGPD)

| Espanol | Frances | Portugues | Aleman | Italiano |
|---------|---------|-----------|--------|----------|
| Politica de Privacidad | Politique de confidentialité | Politica de privacidade | Datenschutzrichtlinie | Informativa sulla privacy |
| Derechos del Usuario | Droits de l'utilisateur | Direitos do utilizador | Benutzerrechte | Diritti dell'utente |
| Delegado de Proteccion de Datos | Délégué à la protection des données | Encarregado de protecao de dados | Datenschutzbeauftragter | Responsabile della protezione dei dati |

---

## 8. Fase 5: Endpoints API v1

**Objetivo:** Conectar routers y endpoints. 21 rutas totales.

### 8.1 Router central

```python
# app/api/v1/api.py
api_router = APIRouter()
api_router.include_router(blog.router,        prefix="/blog",        tags=["blog"])
api_router.include_router(products.router,     prefix="/products",    tags=["products"])
api_router.include_router(projects.router,     prefix="/projects",    tags=["projects"])
api_router.include_router(contact.router,      prefix="/contact",     tags=["contact"])
api_router.include_router(company.router,      prefix="/company",     tags=["company"])
api_router.include_router(consulting.router,   prefix="/consulting",  tags=["consulting"])
api_router.include_router(technology.router,    prefix="/technology",  tags=["technology"])
```

### 8.2 Tabla completa de endpoints

#### Rutas principales (app/main.py)

| Metodo | Ruta | Descripcion | Respuesta |
|--------|------|-------------|-----------|
| GET | `/` | Pagina principal | HTML |
| GET | `/health` | Health check | JSON |
| GET | `/favicon.ico` | Favicon | Fichero |

#### API v1 - Blog (`/api/v1/blog`)

| Metodo | Ruta | Parametros | Descripcion |
|--------|------|------------|-------------|
| GET | `/` | `?lang=`, `?page=`, `?per_page=` | Listar posts publicados |
| GET | `/categories` | - | Listar categorias |
| GET | `/tags` | - | Listar tags |
| GET | `/{slug}` | - | Detalle de post por slug |

#### API v1 - Products (`/api/v1/products`)

| Metodo | Ruta | Parametros | Descripcion |
|--------|------|------------|-------------|
| GET | `/` | - | Listar productos activos |
| GET | `/categories` | - | Listar categorias |
| GET | `/{slug}` | - | Detalle de producto por slug |

#### API v1 - Projects (`/api/v1/projects`)

| Metodo | Ruta | Parametros | Descripcion |
|--------|------|------------|-------------|
| GET | `/` | `?page=`, `?per_page=` | Listar proyectos publicados |
| GET | `/{slug}` | - | Detalle de proyecto por slug |

#### API v1 - Contact (`/api/v1/contact`)

| Metodo | Ruta | Body | Descripcion |
|--------|------|------|-------------|
| POST | `/` | `ContactForm` | Enviar formulario de contacto |

#### API v1 - Company (`/api/v1/company`)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | `/about` | Informacion de la empresa |
| GET | `/team` | Equipo (placeholder) |

#### API v1 - Consulting (`/api/v1/consulting`)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | `/services` | Servicios agrupados por categoria |

#### API v1 - Technology (`/api/v1/technology`)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | `/stack` | Stack tecnologico |

### 8.3 Documentacion automatica

Swagger UI disponible en: `https://cris.pibico.es/docs`
ReDoc disponible en: `https://cris.pibico.es/redoc`

---

## 9. Fase 6: Infraestructura de Despliegue

### 9.1 Supervisor + Gunicorn

```ini
# scripts/supervisor.conf
[program:api_web]
command=/home/erpnext/.services/api_web/venv/bin/gunicorn app.main:app
    --workers 2
    --worker-class uvicorn.workers.UvicornWorker
    --bind 127.0.0.1:8002
    --timeout 120
    --graceful-timeout 30
    --access-logfile /home/erpnext/.services/api_web/logs/access.log
    --error-logfile /home/erpnext/.services/api_web/logs/error.log
    --log-level info
directory=/home/erpnext/.services/api_web
user=erpnext
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
```

**Decisiones:**
- **2 workers** con clase `UvicornWorker` para servir ASGI
- **Bind local** en `127.0.0.1:8002` (Nginx hace de proxy)
- **Timeouts:** 120s worker, 30s graceful shutdown
- **Restart automatico** en caso de crash

### 9.2 Nginx

```nginx
# scripts/nginx.conf

# Redirect HTTP -> HTTPS
server {
    listen 80;
    server_name cris.pibico.es;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name cris.pibico.es;

    # SSL (Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/cris.pibico.es/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/cris.pibico.es/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; ..." always;

    # Gzip
    gzip on;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript image/svg+xml;

    # Static files con cache escalonada
    location /static/ {
        alias /home/erpnext/.services/api_web/app/static/;
        expires 30d;                          # Imagenes: 30 dias

        location ~* \.(woff2|woff|ttf|eot)$ {
            expires 365d;                     # Fuentes: 1 ano
        }
        location ~* \.(css|js)$ {
            expires 7d;                       # CSS/JS: 7 dias
        }
    }

    # Proxy al backend
    location / {
        proxy_pass http://api_web_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 9.3 Script de setup de BD

```bash
# Uso basico: verificar conexion y ejecutar migraciones
python scripts/setup_db.py

# Con datos iniciales de seed
python scripts/setup_db.py --seed
```

**Datos seed:**
- 2 categorias de servicios: "Asesoria Empresarial" y "Soluciones Tecnologicas"
- 11 servicios distribuidos entre las dos categorias
- 1 categoria de producto: "IoT"
- 1 producto: PILoT con features, sectors, validations e implementations en JSONB

El seed es **idempotente**: comprueba si ya existen datos antes de insertar.

---

## 10. Fase 7: Tests

**Objetivo:** Infraestructura de tests con pytest y cobertura basica.

### 10.1 Configuracion (conftest.py)

```python
# tests/conftest.py

# JSONB no existe en SQLite -> compilar como JSON
@compiles(JSONB, "sqlite")
def compile_jsonb_sqlite(type_, compiler, **kw):
    return compiler.visit_JSON(type_, **kw)

# Motor SQLite en memoria compartido
engine_test = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

@pytest.fixture(scope="session", autouse=True)
def create_tables():
    """Crear tablas una vez para toda la sesion de tests."""
    import app.models  # Poblar metadata
    SQLModel.metadata.create_all(engine_test)
    yield
    SQLModel.metadata.drop_all(engine_test)

@pytest.fixture()
def db_session():
    """Sesion fresca por test con rollback."""
    with Session(engine_test) as session:
        yield session
        session.rollback()

@pytest.fixture()
def client(db_session):
    """TestClient con override de get_db."""
    app.dependency_overrides[get_db] = lambda: (yield db_session)
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
```

**Punto clave:** Se registra un compilador custom `@compiles(JSONB, "sqlite")` para que las columnas JSONB de PostgreSQL se rendericen como JSON en SQLite durante los tests.

### 10.2 Tests implementados

| Fichero | Tests | Descripcion |
|---------|-------|-------------|
| `test_health.py` | 2 | Status 200, estructura JSON correcta |
| `test_home.py` | 4 | Status 200, contenido espanol por defecto, lang=en, fallback lang invalido |
| `test_api_blog.py` | 6 | Listas vacias, 404 por slug inexistente, filtro por idioma, paginacion |
| `test_api_contact.py` | 5 | Validacion campos requeridos, email invalido, nombre corto, mensaje corto, envio valido |
| **Total** | **17** | |

### 10.3 Ejecucion

```bash
source venv/bin/activate
python -m pytest tests/ -v

# Resultado: 17 passed in 0.94s
```

---

## 11. Configuracion del Entorno

### 11.1 Variables de entorno (.env)

```ini
# APPLICATION
APP_NAME=pibiCo Web
APP_VERSION=1.0.0
DEBUG=True
ENVIRONMENT=development

# SERVER
HOST=0.0.0.0
PORT=8000

# DATABASE
DATABASE_URL=postgresql+psycopg2://usuario:password@localhost:5432/pibico_web
DB_ECHO=False

# SECURITY
SECRET_KEY=tu-clave-secreta-aqui
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# EMAIL
SMTP_HOST=smtp.tuproveedor.com
SMTP_PORT=587
SMTP_USER=usuario@dominio.com
SMTP_PASSWORD=tu-password-smtp
CONTACT_EMAIL=clientes@pibico.es

# PHONE
CONTACT_PHONE_1=676516562
CONTACT_PHONE_2=680756089

# INTERNATIONALIZATION
DEFAULT_LANGUAGE=es
SUPPORTED_LANGUAGES=es,en,fr,pt,de,it

# DOMAINS
DOMAIN_ES=www.pibico.es
DOMAIN_ORG=www.pibico.org
```

### 11.2 Settings (Pydantic)

La clase `Settings` en `app/core/config.py` valida todas las variables usando Pydantic BaseSettings. Variables sin valor por defecto son **obligatorias** (DATABASE_URL, SECRET_KEY, SMTP_*).

Se usa el patron **Singleton** con `@lru_cache()` para que la instancia se cree una sola vez:

```python
@lru_cache()
def get_settings() -> Settings:
    return Settings()

settings = get_settings()
```

---

## 12. Dependencias

### Dependencias principales

| Paquete | Version | Uso |
|---------|---------|-----|
| fastapi | 0.128.0 | Framework web ASGI |
| uvicorn | 0.40.0 | Servidor ASGI |
| gunicorn | 24.1.1 | Servidor WSGI/ASGI con workers |
| starlette | 0.50.0 | Base HTTP de FastAPI |
| SQLAlchemy | 2.0.46 | ORM y motor de BD |
| sqlmodel | 0.0.31 | Wrapper SQLAlchemy + Pydantic |
| alembic | 1.18.2 | Migraciones de base de datos |
| psycopg2-binary | 2.9.11 | Driver PostgreSQL |
| pydantic | 2.12.5 | Validacion de datos |
| pydantic-settings | 2.12.0 | Configuracion desde .env |
| email-validator | 2.3.0 | Validacion de EmailStr |
| Jinja2 | 3.1.6 | Motor de templates HTML |
| babel | 2.17.0 | Internacionalizacion |
| Mako | 1.3.10 | Templates Alembic |
| python-jose | 3.5.0 | JWT tokens |
| passlib | 1.7.4 | Hashing de passwords |
| bcrypt | 5.0.0 | Backend de hashing |
| aiofiles | 25.1.0 | Ficheros async |
| httpx | 0.28.1 | Cliente HTTP async |
| python-multipart | 0.0.22 | Parsing de formularios |
| pytest | 9.0.2 | Framework de testing |
| python-dotenv | 1.2.1 | Carga de .env |

---

## 13. Comandos Utiles

### Desarrollo

```bash
# Activar entorno virtual
source venv/bin/activate

# Arrancar servidor de desarrollo
python -m uvicorn app.main:app --reload --port 8000

# Ejecutar tests
python -m pytest tests/ -v

# Ver documentacion API
# http://localhost:8000/docs (Swagger UI)
# http://localhost:8000/redoc (ReDoc)
```

### Base de datos

```bash
# Setup completo con datos iniciales
python scripts/setup_db.py --seed

# Crear nueva migracion
alembic revision --autogenerate -m "descripcion del cambio"

# Aplicar migraciones
alembic upgrade head

# Revertir ultima migracion
alembic downgrade -1

# Ver estado de migraciones
alembic current

# Verificar tablas en PostgreSQL
psql -U api_web_cris -d pibico_web -c "\dt"
```

### Traducciones (i18n)

```bash
# Extraer strings
pybabel extract -F babel.cfg -o i18n/messages.pot .

# Inicializar nuevo idioma
pybabel init -i i18n/messages.pot -d i18n -l xx

# Actualizar catalogos existentes
pybabel update -i i18n/messages.pot -d i18n

# Compilar .po -> .mo
pybabel compile -d i18n
```

### Despliegue

```bash
# Copiar config de Supervisor
sudo cp scripts/supervisor.conf /etc/supervisor/conf.d/api_web.conf
sudo supervisorctl reread && sudo supervisorctl update

# Verificar estado
sudo supervisorctl status api_web

# Restart
sudo supervisorctl restart api_web

# Copiar config de Nginx
sudo cp scripts/nginx.conf /etc/nginx/sites-available/api_web
sudo ln -sf /etc/nginx/sites-available/api_web /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Instalar dependencias
pip install -r requirements.txt

# Generar requirements.txt
pip freeze > requirements.txt
```

---

## 14. Diagrama de Dependencias entre Fases

```
FASE 1 (Cimientos: DB + Deps + App Bootstrap)
  |
  |-----> FASE 2 (Modelos SQLModel + Alembic)
  |         |
  |         `-----> FASE 3 (Schemas + Repos + Services)
  |                   |
  |                   `-----> FASE 5 (Endpoints API v1)
  |                             |
  |                             `-----> FASE 7 (Tests)
  |
  |-----> FASE 4 (i18n con Babel) ---- independiente de 2, 3, 5
  |
  `-----> FASE 6 (Despliegue) -------- independiente de 2, 3, 4, 5
```

Las Fases 4 y 6 se pueden ejecutar en paralelo con el flujo principal 2 -> 3 -> 5.

---

## 15. Problemas Resueltos

### 15.1 `import *` dentro de funcion (Fase 7)

**Problema:** `from app.models import *` dentro de un fixture de pytest causa `SyntaxError: import * only allowed at module level`.

**Solucion:** Cambiar a `import app.models` que registra los modelos en metadata igualmente.

### 15.2 JSONB incompatible con SQLite (Fase 7)

**Problema:** Los modelos Product y Project usan columnas `JSONB` de PostgreSQL. Al crear tablas en SQLite para tests, falla con `SQLiteTypeCompiler can't render element of type JSONB`.

**Solucion:** Registrar un compilador custom en conftest.py:

```python
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.dialects.postgresql import JSONB

@compiles(JSONB, "sqlite")
def compile_jsonb_sqlite(type_, compiler, **kw):
    return compiler.visit_JSON(type_, **kw)
```

### 15.3 404 handler devolviendo HTML en rutas API (Fase 7)

**Problema:** El exception handler de 404 en `main.py` interceptaba todos los 404, incluyendo los de endpoints API, devolviendo HTML en lugar de JSON.

**Solucion:** Comprobar si la ruta empieza por `/api/` y devolver siempre JSON en ese caso:

```python
@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    detail = getattr(exc, "detail", "Not found")
    if request.url.path.startswith("/api/") or "application/json" in request.headers.get("accept", ""):
        return JSONResponse(status_code=404, content={"detail": detail})
    # ... HTML para el resto
```

### 15.4 Ficheros .po con flag fuzzy (Fase 4)

**Problema:** `pybabel compile` omitia los catalogos es/en porque estaban marcados como "fuzzy", resultando en traducciones vacias.

**Solucion:** Eliminar flags fuzzy de las entradas usando la API de Babel antes de compilar.

### 15.5 email-validator no instalado (Fase 3)

**Problema:** `EmailStr` de Pydantic requiere `email-validator` como dependencia extra que no estaba instalada.

**Solucion:** `pip install email-validator` y actualizar requirements.txt.

### 15.6 Corrupcion de fichero .po (Fase 4)

**Problema:** Intentar rellenar traducciones espanolas con manipulacion de texto rompio el formato .po para msgids multilinea.

**Solucion:** Regenerar el catalogo desde cero usando la API de Babel (`read_po` -> crear `Catalog` -> `write_po`).

### 15.7 Cache de traducciones tras compilar nuevos .mo (Fase 4+)

**Problema:** Tras completar las traducciones de fr, pt, de, it y compilar los nuevos .mo, el servidor Gunicorn seguia mostrando los textos en espanol para portugues (y otros idiomas previamente cacheados con traducciones vacias).

**Causa:** El modulo `app/middleware/i18n.py` cachea las traducciones en `_translations_cache` al primer acceso. Los workers de Gunicorn habian cacheado `NullTranslations` para los idiomas que aun no tenian .mo compilados.

**Solucion:** Reiniciar los workers de Gunicorn para vaciar la cache en memoria:

```bash
sudo supervisorctl restart api_web
```

**Prevencion futura:** En entornos de desarrollo con `--reload`, se puede llamar a `clear_translations_cache()` en lugar de reiniciar. Para produccion, siempre reiniciar workers tras actualizar ficheros .mo.

---

## Resumen Final

| Fase | Descripcion | Ficheros | Estado |
|------|-------------|----------|--------|
| 1 | Cimientos (DB + Deps + Bootstrap) | 5 | Completado |
| 2 | Modelos SQLModel + Alembic | 9 | Completado |
| 3 | Schemas + Repos + Services | 14 | Completado |
| 4 | Internacionalizacion (i18n) | 15+ | Completado (6/6 idiomas - 972 strings) |
| 5 | Endpoints API v1 | 10 | Completado (21 rutas) |
| 6 | Infraestructura de Despliegue | 3 | Completado |
| 7 | Tests | 6 | Completado (17 tests passing) |

**Total de ficheros creados/rellenados:** 62+
**Total de lineas de codigo Python:** ~2.010
**Tests:** 17 passed en 0.94s
**Tablas en BD:** 10 (9 + alembic_version)
**Idiomas completados:** 6/6 (es, en, fr, pt, de, it)
**Strings traducidos:** 972 (162 x 6 idiomas)
**Endpoints API:** 21 rutas
