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
- i18n support via Babel
- JWT authentication and user management

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLModel, Alembic |
| Database | PostgreSQL (psycopg2) |
| Frontend | Jinja2, Vanilla JS |
| Auth | JWT (python-jose, passlib/bcrypt) |
| i18n | Babel |
| Email | SMTP (smtplib) |
| Server | Gunicorn + UvicornWorker, Nginx |

## Project Structure

```
app/
├── api/v1/
│   └── endpoints/   # blog, company, consulting, contact, products, projects, technology
├── core/            # Config, logging, exceptions, security
├── database.py      # SQLAlchemy engine
├── deps.py          # FastAPI dependencies
├── middleware/      # i18n
├── models/          # SQLModel ORM models (blog, products, projects, services)
├── repositories/    # DB query layer
├── schemas/         # Pydantic schemas
├── services/        # Business logic (blog, portfolio, mail, pibi)
├── static/          # CSS, JS, images
└── templates/       # Jinja2 HTML templates
scripts/             # DB setup and Nginx/Supervisor reference configs
migrations/          # Alembic migrations
i18n/                # Babel translation files
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/v1/blog/` | List published blog posts |
| `GET` | `/api/v1/blog/{slug}` | Get single post |
| `GET` | `/api/v1/products/` | List active products |
| `GET` | `/api/v1/products/{slug}` | Get product detail |
| `GET` | `/api/v1/projects/` | List published projects |
| `GET` | `/api/v1/projects/{slug}` | Get project detail |
| `GET` | `/api/v1/consulting/services` | List consulting services |
| `POST` | `/api/v1/contact/` | Submit contact form |
| `GET` | `/api/v1/company/about` | Company information |
| `GET` | `/health` | Health check |

## Setup

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env with DATABASE_URL, SECRET_KEY, SMTP_*, etc.

alembic upgrade head
uvicorn app.main:app --reload
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `SECRET_KEY` | JWT signing secret |
| `SMTP_HOST` | SMTP server host |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP username |
| `SMTP_PASSWORD` | SMTP password |
| `CONTACT_EMAIL` | Recipient for contact form emails |
| `DEFAULT_LANGUAGE` | Default locale (`es`) |
| `DEBUG` | Enable debug mode |

## License

MIT — see [LICENSE](LICENSE)
