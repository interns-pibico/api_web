# Documentación del Proyecto — api_web

**Versión:** 1.0.0
**URL producción:** https://cris.pibico.es/web/
**Repositorio:** interno pibiCo
**Última actualización:** 2026-03-23

---

## Índice

1. [Descripción General](#1-descripción-general)
2. [Stack Tecnológico](#2-stack-tecnológico)
3. [Arquitectura](#3-arquitectura)
4. [Estructura de Ficheros](#4-estructura-de-ficheros)
5. [Modelos de Base de Datos](#5-modelos-de-base-de-datos)
6. [Endpoints de la API](#6-endpoints-de-la-api)
7. [Configuración y Variables de Entorno](#7-configuración-y-variables-de-entorno)
8. [Despliegue](#8-despliegue)
9. [Mantenimiento y Operaciones](#9-mantenimiento-y-operaciones)

---

## 1. Descripción General

`api_web` es el backend de la web corporativa de pibiCo. Sirve la web pública de la empresa en `https://cris.pibico.es/web/` mediante una aplicación FastAPI con renderizado SSR (Jinja2) y una API REST versionada.

### Funcionalidades principales

- **Web corporativa pública**: página de inicio con portfolio de proyectos destacados
- **Blog** multilingüe (es, en, fr, pt, de, it) con categorías y etiquetas
- **Catálogo de productos** con categorías, características y sectores (JSONB)
- **Portfolio de proyectos** con fotografías, tecnologías, cliente y sector
- **Servicios de consultoría** agrupados por categoría
- **Formulario de contacto** con envío de email por SMTP
- **Información corporativa**: about, equipo, tecnologías
- **i18n** via Babel/gettext — detección automática de idioma por query param, cookie o Accept-Language

### URLs relevantes

| URL | Descripción |
|-----|-------------|
| https://cris.pibico.es/web/ | Página de inicio |
| https://cris.pibico.es/web/api/v1/ | API REST v1 |
| https://cris.pibico.es/web/health | Health check |

---

## 2. Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Framework | FastAPI (con `root_path="/web"`) |
| ORM | SQLModel 0.0.x + SQLAlchemy |
| Base de datos | PostgreSQL (psycopg2 síncrono) |
| Templates | Jinja2 con extensión i18n |
| i18n | Babel + gettext (.po/.mo) — 6 idiomas |
| Auth | JWT (python-jose, passlib/bcrypt) |
| Email | SMTP nativo (smtplib vía `mail_service.py`) |
| Frontend JS | Vanilla JS (ES modules) |
| CSS | CSS modular por sección |
| Fuentes | Poppins, Raleway, Nunito Sans (woff2 locales) |
| Iconos | FontAwesome 6.5.1 (local) |
| 3D | Three.js r128 (local, escena de productos) |
| ASGI Server | Uvicorn (dev) / Gunicorn + UvicornWorker (prod) |
| Process Manager | Supervisor |
| Reverse Proxy | Nginx |

> **Nota**: A diferencia de `app_example`, este proyecto usa SQLModel con engine **síncrono** (psycopg2), no asyncpg.

---

## 3. Arquitectura

```
Browser
   │
   ▼
Nginx (/web/ → localhost:XXXX)
   │
   ▼
Gunicorn + UvicornWorker
   │
   ▼
FastAPI app (root_path="/web")
   ├── Middleware CORS
   ├── Middleware i18n
   ├── StaticFiles (/static)
   ├── Jinja2 Templates (SSR)
   │    └── v1/index.html, blog/, products/, projects/, contact/, company/
   └── APIRouter /api/v1/
        ├── /blog          → BlogService      → BlogRepo      → PostgreSQL
        ├── /products      → (directo repo)   → ProductsRepo  → PostgreSQL
        ├── /projects      → PortfolioService → ProjectsRepo  → PostgreSQL
        ├── /consulting    → (directo)                        → PostgreSQL
        ├── /contact       → MailService      → SMTP
        ├── /company       → PibiService      → (datos fijos)
        └── /technology    → (datos fijos)
```

### Patrón de capas

```
Endpoint (routers) → Service → Repository → SQLModel/DB
```

- **Endpoints**: validación HTTP, parámetros de query, respuesta
- **Services**: lógica de negocio, paginación, filtros
- **Repositories**: queries SQL con SQLModel/SQLAlchemy
- **Models**: tablas ORM (SQLModel `table=True`)
- **Schemas**: Pydantic para request/response (separados de los modelos ORM)

---

## 4. Estructura de Ficheros

```
api_web/
├── app/
│   ├── main.py                        # FastAPI app, lifespan, rutas SSR, CORS
│   ├── database.py                    # Engine síncrono psycopg2 + get_session
│   ├── deps.py                        # get_db, get_template_context
│   ├── core/
│   │   └── config.py                  # Pydantic Settings + @lru_cache
│   ├── middleware/
│   │   └── i18n.py                    # Detección idioma + ContextVar gettext
│   ├── api/
│   │   └── v1/
│   │       ├── api.py                 # Agrega todos los sub-routers
│   │       └── endpoints/
│   │           ├── blog.py            # GET /blog/, /blog/categories, /blog/{slug}
│   │           ├── products.py        # GET /products/, /products/{slug}
│   │           ├── projects.py        # GET /projects/, /projects/{slug}
│   │           ├── consulting.py      # GET /consulting/services
│   │           ├── contact.py         # POST /contact/
│   │           ├── company.py         # GET /company/about, /company/team
│   │           └── technology.py      # GET /technology/
│   ├── models/
│   │   ├── blog.py                    # BlogPost, BlogCategory, BlogTag, BlogPostTag
│   │   ├── products.py                # Product, ProductCategory
│   │   ├── projects.py                # Project
│   │   └── services.py                # Service, ServiceCategory
│   ├── schemas/
│   │   ├── blog.py                    # BlogPostList, BlogPostRead, BlogCategoryRead, BlogTagRead
│   │   ├── products.py                # ProductList, ProductRead
│   │   ├── projects.py                # ProjectList, ProjectRead
│   │   └── contact.py                 # ContactForm, ContactResponse
│   ├── repositories/
│   │   ├── blog_repo.py               # Queries blog con filtros y paginación
│   │   ├── products_repo.py           # Queries productos activos
│   │   └── projects_repo.py           # Queries proyectos publicados
│   ├── services/
│   │   ├── blog_service.py            # get_published_posts, get_post_detail
│   │   ├── portfolio_service.py       # get_published_projects, get_project_detail
│   │   ├── mail_service.py            # send_contact_email (SMTP)
│   │   └── pibi_service.py            # Datos corporativos fijos (about, team, tech)
│   ├── static/
│   │   ├── css/                       # base.css, header.css, hero.css, footer.css,
│   │   │                              #   products.css, projects.css, services.css,
│   │   │                              #   contact.css, clients.css, subsides.css, themes.css
│   │   ├── js/                        # main.js, navigation.js, hero-particles.js,
│   │   │                              #   products-scene.js, projects.js, contact.js,
│   │   │                              #   clients.js, theme.js, bulb.js
│   │   ├── img/
│   │   │   ├── brands/                # Logos de clientes (png, jpg, webp)
│   │   │   ├── flags/                 # Banderas de idiomas (es, en, fr, pt, de, it)
│   │   │   ├── pilot/                 # Imágenes producto pibiAId
│   │   │   └── subsidies/             # Imágenes subvenciones
│   │   └── vendor/
│   │       ├── fontawesome/6.5.1/     # FA local (css + webfonts woff2/ttf)
│   │       ├── fonts/                 # Poppins, Raleway, Nunito Sans (woff2)
│   │       └── three/r128/            # Three.js r128 minificado (escena productos)
│   └── templates/
│       └── v1/
│           ├── base.html              # Layout base (navbar, footer, i18n, cookies)
│           ├── index.html             # Página de inicio (hero + proyectos + servicios)
│           ├── blog/                  # post_list.html, post_detail.html
│           ├── products/              # products.html, product_detail.html
│           ├── projects/              # portfolio.html, project_detail.html
│           ├── contact/               # contact.html, contact_detail.html
│           ├── company/               # about_us.html, team.html
│           ├── partials/              # hero.html, services.html, clients.html, subsides.html
│           └── modals/                # cookies.html, legal.html
├── alembic/
│   └── versions/
│       ├── aa6ab0eab9ea_initial_schema.py     # Tablas iniciales
│       └── 848b5ef6262e_add_project_detail_fields.py
├── i18n/                              # Catálogos Babel (.po/.mo) — 6 idiomas
├── scripts/                           # Scripts de configuración Nginx/Supervisor
├── deploy/                            # Configs de producción
├── tests/
├── requirements.txt
├── alembic.ini
└── .env.example
```

---

## 5. Modelos de Base de Datos

### Blog

```
blog_categories
├── id (PK)
├── name          VARCHAR(120)
├── slug          VARCHAR(140) UNIQUE INDEX
├── description   VARCHAR(500)
└── created_at    TIMESTAMP

blog_tags
├── id (PK)
├── name          VARCHAR(80)
└── slug          VARCHAR(100) UNIQUE INDEX

blog_posts
├── id (PK)
├── title         VARCHAR(300)
├── slug          VARCHAR(320) UNIQUE INDEX
├── content       TEXT
├── excerpt       VARCHAR(500)
├── author        VARCHAR(150)
├── image_url     VARCHAR(500)
├── category_id   FK → blog_categories.id
├── lang          VARCHAR(5) INDEX  ('es','en','fr','pt','de','it')
├── is_published  BOOLEAN
├── published_at  TIMESTAMP
├── created_at    TIMESTAMP
└── updated_at    TIMESTAMP

blog_post_tags  (tabla pivote)
├── post_id       FK → blog_posts.id (PK)
└── tag_id        FK → blog_tags.id  (PK)
```

### Productos

```
product_categories
├── id (PK)
├── name          VARCHAR(120)
├── slug          VARCHAR(140) UNIQUE INDEX
├── description   VARCHAR(500)
└── sort_order    INT

products
├── id (PK)
├── name          VARCHAR(200)
├── slug          VARCHAR(220) UNIQUE INDEX
├── tagline       VARCHAR(300)
├── description   TEXT
├── features      JSONB   — {key: [items]}
├── sectors       JSONB   — [str]
├── validations   JSONB   — [{label, value}]
├── implementations JSONB — [str]
├── image_url     VARCHAR(500)
├── demo_url      VARCHAR(500)
├── category_id   FK → product_categories.id
├── is_active     BOOLEAN
├── sort_order    INT
├── created_at    TIMESTAMP
└── updated_at    TIMESTAMP
```

### Proyectos (Portfolio)

```
projects
├── id (PK)
├── title             VARCHAR(250)
├── slug              VARCHAR(270) UNIQUE INDEX
├── description       TEXT
├── short_description TEXT
├── client_name       VARCHAR(200)
├── image_url         VARCHAR(500)
├── location          VARCHAR(200)
├── technologies      JSONB   — [str]
├── requirements      JSONB   — [str]
├── expected_results  JSONB   — [str]
├── photos            JSONB   — [url_str]
├── sector            VARCHAR(120)
├── start_date        DATE
├── end_date          DATE
├── is_published      BOOLEAN
├── created_at        TIMESTAMP
└── updated_at        TIMESTAMP
```

### Servicios de Consultoría

```
service_categories
├── id (PK)
├── name        VARCHAR(120)
├── number      VARCHAR(4)   — "01", "02", ...
├── description VARCHAR(500)
├── icon_class  VARCHAR(80)  — clase FontAwesome
├── sort_order  INT
└── is_active   BOOLEAN

services
├── id (PK)
├── title       VARCHAR(200)
├── description VARCHAR(1000)
├── icon_class  VARCHAR(80)
├── category_id FK → service_categories.id
├── sort_order  INT
└── is_active   BOOLEAN
```

---

## 6. Endpoints de la API

Base: `https://cris.pibico.es/web/api/v1`

### Blog

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/blog/` | Listar posts publicados. Params: `lang`, `page`, `per_page` (máx 50) |
| GET | `/blog/categories` | Listar categorías del blog |
| GET | `/blog/tags` | Listar etiquetas del blog |
| GET | `/blog/{slug}` | Detalle de un post por slug |

### Productos

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/products/` | Listar productos activos. Params: `page`, `per_page` |
| GET | `/products/{slug}` | Detalle de un producto por slug |

### Proyectos (Portfolio)

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/projects/` | Listar proyectos publicados. Params: `page`, `per_page` (máx 50) |
| GET | `/projects/{slug}` | Detalle de un proyecto por slug |

### Consultoría

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/consulting/services` | Listar servicios agrupados por categoría |

### Contacto

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/contact/` | Enviar formulario de contacto (dispara email SMTP) |

Body esperado:
```json
{
  "name": "string",
  "email": "string",
  "message": "string"
}
```

### Empresa

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/company/about` | Información corporativa pibiCo |
| GET | `/company/team` | Equipo de pibiCo |

### Tecnología

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/technology/` | Stack tecnológico de pibiCo |

### Utilidades

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | Health check (`{"status":"ok","app":"pibiCo Web","version":"1.0.0"}`) |

---

## 7. Configuración y Variables de Entorno

Fichero: `.env` (copiar desde `.env.example`)

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `APP_NAME` | Nombre de la aplicación | `pibiCo Web` |
| `APP_VERSION` | Versión semver | `1.0.0` |
| `DEBUG` | Modo debug | `false` |
| `ENVIRONMENT` | Entorno | `production` |
| `HOST` | Host de escucha | `0.0.0.0` |
| `PORT` | Puerto | `8000` |
| `DATABASE_URL` | Conexión PostgreSQL (psycopg2) | `postgresql://user:pass@localhost:5432/db` |
| `DB_ECHO` | Log SQL queries | `false` |
| `SECRET_KEY` | Clave JWT | `openssl rand -hex 32` |
| `SMTP_HOST` | Servidor SMTP | `smtp.example.com` |
| `SMTP_PORT` | Puerto SMTP | `587` |
| `SMTP_USER` | Usuario SMTP | `noreply@pibico.es` |
| `SMTP_PASSWORD` | Contraseña SMTP | `...` |
| `CONTACT_EMAIL` | Destinatario formulario | `clientes@pibico.es` |
| `CONTACT_PHONE_1` | Teléfono 1 | `676516562` |
| `CONTACT_PHONE_2` | Teléfono 2 | `680756089` |
| `DEFAULT_LANGUAGE` | Idioma por defecto | `es` |
| `SUPPORTED_LANGUAGES` | Idiomas soportados | `es,en,fr,pt,de,it` |
| `DOMAIN_ES` | Dominio .es | `www.pibico.es` |
| `DOMAIN_ORG` | Dominio .org | `www.pibico.org` |

> **CRÍTICO**: El `APP_ENV` de Supervisor en `/etc/supervisor/conf.d/api_web.conf` sobreescribe el `.env`. Verificar la línea `environment=` si hay comportamientos inesperados.

---

## 8. Despliegue

### Requisitos del servidor

- Python 3.11+
- PostgreSQL 14+
- Nginx
- Supervisor

### Instalación desde cero

```bash
# 1. Clonar y entrar al proyecto
cd /home/erpnext/.services/api_web

# 2. Crear entorno virtual
python3 -m venv venv
source venv/bin/activate

# 3. Instalar dependencias
pip install -r requirements.txt

# 4. Crear base de datos PostgreSQL
psql -U postgres -c "CREATE DATABASE api_web_db;"
psql -U postgres -c "CREATE USER webuser WITH PASSWORD 'yourpassword';"
psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE api_web_db TO webuser;"

# 5. Configurar entorno
cp .env.example .env
# Editar .env con DATABASE_URL, SECRET_KEY, SMTP_*, etc.

# 6. Aplicar migraciones
alembic upgrade head

# 7. Compilar traducciones
pybabel compile -d i18n/locales -D messages

# 8. Verificar arranque
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

### Supervisor

Configuración en `/etc/supervisor/conf.d/api_web.conf`:

```ini
[program:api_web]
command=/home/erpnext/.services/api_web/venv/bin/gunicorn app.main:app -c deploy/scripts/gunicorn_conf.py
directory=/home/erpnext/.services/api_web
user=erpnext
autostart=true
autorestart=true
redirect_stderr=true
stdout_logfile=/home/erpnext/.services/api_web/logs/api_web.log
environment=PATH="/home/erpnext/.services/api_web/venv/bin",APP_ENV="production"
```

```bash
# Aplicar cambios
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl status api_web

# Reiniciar manualmente
sudo supervisorctl restart api_web
```

### Nginx

El bloque relevante en `/etc/nginx/conf.d/app_example.conf`:

```nginx
upstream api_web_backend {
    server 127.0.0.1:<puerto>;
}
```

Y en `/etc/nginx/conf.d/locations/web.conf`:

```nginx
# Estáticos
location /web/static/ {
    alias /home/erpnext/.services/api_web/app/static/;
}

# App
location /web/ {
    proxy_pass http://api_web_backend/;
}
```

### Migraciones de base de datos

```bash
# Ver estado actual
alembic current

# Aplicar todas las pendientes
alembic upgrade head

# Crear nueva migración (tras modificar modelos)
alembic revision --autogenerate -m "descripción del cambio"

# Revertir última migración
alembic downgrade -1
```

---

## 9. Mantenimiento y Operaciones

### Verificar estado del servicio

```bash
sudo supervisorctl status api_web
curl https://cris.pibico.es/web/health
```

### Ver logs

```bash
tail -f /home/erpnext/.services/api_web/logs/api_web.log
```

### Reiniciar tras cambios de código

```bash
sudo supervisorctl restart api_web
```

### Actualizar traducciones

```bash
cd /home/erpnext/.services/api_web
source venv/bin/activate

# Extraer strings nuevos de templates y código
pybabel extract -F babel.cfg -o i18n/locales/messages.pot .

# Actualizar catálogos existentes
pybabel update -i i18n/locales/messages.pot -d i18n/locales

# Traducir: editar i18n/locales/<lang>/LC_MESSAGES/messages.po

# Compilar
pybabel compile -d i18n/locales -D messages

# Reiniciar para aplicar
sudo supervisorctl restart api_web
```

### Añadir contenido a la base de datos

El proyecto no tiene panel de administración — el contenido se inserta directamente en PostgreSQL o mediante scripts SQL. Los campos clave:

- **Blog**: `is_published = true` y `published_at` para que aparezca en la API
- **Productos**: `is_active = true`
- **Proyectos**: `is_published = true`
- **Servicios**: `is_active = true`

### Gotchas y notas importantes

| Situación | Solución |
|-----------|----------|
| Cambios de CSS no se reflejan | Starlette dev no envía `Cache-Control` → limpiar caché del browser o forzar recarga con Ctrl+Shift+R |
| Formulario de contacto no envía emails | Verificar `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` en `.env` y que Supervisor los cargue |
| Error 500 en producción | Ver logs en `logs/api_web.log`; verificar que `APP_ENV=production` en Supervisor |
| Traducciones no funcionan | Compilar `.mo` con `pybabel compile` y reiniciar el servidor |
| Puerto en uso al arrancar | Verificar con `ss -tlnp | grep <puerto>` y matar proceso si es necesario |
| `root_path="/web"` | Todos los `url_for()` generan URLs con prefijo `/web/` automáticamente — no añadir el prefijo manualmente |
| Engine síncrono | Este proyecto usa psycopg2 síncrono (no asyncpg). No mezclar con dependencias `async` de SQLAlchemy |
