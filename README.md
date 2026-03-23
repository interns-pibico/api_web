# api_web

Corporate website backend API for pibiCo, providing content endpoints for blog posts, products, portfolio projects, consulting services, and a contact form.

## Overview

`api_web` is a FastAPI application served at `/web/` on the pibiCo server. It powers the pibiCo public-facing website with structured content managed via PostgreSQL and exposed through a versioned REST API. It supports multiple languages and includes a Jinja2-rendered frontend.

## Features

- Blog with categories, tags, and multilingual posts (es, en, fr, pt, de, it)
- Product catalogue with categories and detailed feature descriptions
- Portfolio of client projects with photos, technologies, and sectors
- Consulting services grouped by category
- Contact form with email delivery via SMTP
- Company information endpoint (about, team)
- Technology stack endpoint
- i18n support via Babel (6 languages)
- JWT authentication and user management

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLModel, Alembic |
| Database | PostgreSQL (psycopg2 — synchronous) |
| Frontend | Jinja2, Vanilla JS |
| Auth | JWT (python-jose, passlib/bcrypt) |
| i18n | Babel + gettext (.po/.mo) |
| Email | SMTP (smtplib) |
| Fonts/Icons | Poppins, Raleway, Nunito Sans + FontAwesome 6.5.1 (all local) |
| Server | Gunicorn + UvicornWorker, Nginx |
| Process Manager | Supervisor |

## Project Structure

```
app/
├── api/v1/
│   └── endpoints/   # blog, company, consulting, contact, products, projects, technology
├── core/            # Config (Pydantic Settings)
├── middleware/      # i18n detection
├── models/          # SQLModel ORM models (blog, products, projects, services)
├── repositories/    # DB query layer
├── schemas/         # Pydantic schemas for request/response
├── services/        # Business logic (blog, portfolio, mail, pibi)
├── static/          # CSS, JS, images, vendor fonts/icons/Three.js
└── templates/       # Jinja2 HTML templates (v1/)
alembic/             # Alembic migrations
i18n/                # Babel translation files (es, en, fr, pt, de, it)
docs/                # Extended documentation
```

---

## Clone and Run on a New Machine

### Prerequisites

- Python 3.11+
- PostgreSQL 14+
- Git

### 1. Clone the repository

```bash
git clone https://github.com/interns-pibico/api_web.git
cd api_web
```

### 2. Create virtual environment and install dependencies

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Create the PostgreSQL database

```bash
# Connect to PostgreSQL as superuser
psql -U postgres

# Inside psql:
CREATE DATABASE api_web_db;
CREATE USER webuser WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE api_web_db TO webuser;
\q
```

### 4. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set at minimum:

```ini
DATABASE_URL=postgresql://webuser:yourpassword@localhost:5432/api_web_db
SECRET_KEY=<generate with: openssl rand -hex 32>
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASSWORD=yoursmtppassword
CONTACT_EMAIL=your@email.com
```

### 5. Run database migrations

```bash
alembic upgrade head
```

This creates the tables: `blog_posts`, `blog_categories`, `blog_tags`, `products`, `product_categories`, `projects`, `services`, `service_categories`.

### 6. Compile translations

```bash
pybabel compile -d i18n/locales -D messages
```

### 7. Start the development server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Open http://localhost:8000 in your browser.

### Verify it works

| URL | Expected |
|-----|----------|
| `http://localhost:8000/` | pibiCo corporate website |
| `http://localhost:8000/health` | `{"status":"ok","app":"pibiCo Web","version":"1.0.0"}` |
| `http://localhost:8000/api/v1/blog/` | Blog posts JSON (empty array if no data) |
| `http://localhost:8000/api/v1/projects/` | Projects JSON (empty array if no data) |

---

## API Endpoints

Base path: `/api/v1`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/blog/` | List published posts — params: `lang`, `page`, `per_page` |
| GET | `/blog/{slug}` | Get single post |
| GET | `/products/` | List active products |
| GET | `/products/{slug}` | Get product detail |
| GET | `/projects/` | List published projects |
| GET | `/projects/{slug}` | Get project detail |
| GET | `/consulting/services` | List consulting services by category |
| POST | `/contact/` | Submit contact form (triggers SMTP email) |
| GET | `/company/about` | Company information |
| GET | `/company/team` | Team members |
| GET | `/technology/` | Technology stack |
| GET | `/health` | Health check |

---

## Production Deployment

See `docs/DOCUMENTACION_PROYECTO.md` → Section 8 (Despliegue) for the full Nginx + Supervisor setup.

Quick summary:
```bash
# Supervisor
sudo cp deploy/supervisor/app.conf /etc/supervisor/conf.d/api_web.conf
sudo supervisorctl reread && sudo supervisorctl update

# Nginx — add /web/ location block pointing to the app port
sudo nginx -t && sudo systemctl reload nginx
```

---

## Documentation

| File | Contents |
|------|----------|
| `docs/DOCUMENTACION_PROYECTO.md` | Full technical documentation (architecture, DB schema, API endpoints, deploy, maintenance) |

## License

MIT — see [LICENSE](LICENSE)
