#!/usr/bin/env python3
"""
Database setup script for pibiCo Web.

Usage:
    python scripts/setup_db.py [--seed]

Actions:
    1. Verifies PostgreSQL connection using DATABASE_URL from .env
    2. Runs Alembic migrations (upgrade head)
    3. Optionally seeds initial data (--seed flag)
"""
import subprocess
import sys
from pathlib import Path

# Ensure project root is on sys.path
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from sqlmodel import Session
from app.core.config import settings
from app.database import engine, create_db_and_tables
from app.models import *  # noqa: F401, F403


def check_connection():
    """Verify database connection."""
    from sqlalchemy import text
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print(f"[OK] Connected to: {settings.DATABASE_URL.split('@')[1]}")
        return True
    except Exception as e:
        print(f"[ERROR] Cannot connect to database: {e}")
        return False


def run_migrations():
    """Run Alembic migrations."""
    print("[...] Running Alembic migrations...")
    result = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=str(PROJECT_ROOT),
        capture_output=True,
        text=True,
    )
    if result.returncode == 0:
        print("[OK] Migrations applied successfully")
        if result.stderr:
            for line in result.stderr.strip().split("\n"):
                if "Running upgrade" in line or "Context impl" in line:
                    print(f"     {line.strip()}")
    else:
        print(f"[ERROR] Migration failed:\n{result.stderr}")
        return False
    return True


def seed_data():
    """Insert initial seed data."""
    from app.models.services import ServiceCategory, Service
    from app.models.products import ProductCategory, Product

    with Session(engine) as session:
        # Check if data already exists
        existing = session.exec(
            __import__("sqlmodel").select(ServiceCategory)
        ).first()
        if existing:
            print("[SKIP] Seed data already exists")
            return

        # Service categories
        cat_consulting = ServiceCategory(
            name="Asesoria Empresarial", number="01",
            description="Consultoria estrategica y gestion empresarial",
            icon_class="fa-solid fa-briefcase", sort_order=1,
        )
        cat_tech = ServiceCategory(
            name="Soluciones Tecnologicas", number="02",
            description="Desarrollo tecnologico y transformacion digital",
            icon_class="fa-solid fa-microchip", sort_order=2,
        )
        session.add_all([cat_consulting, cat_tech])
        session.flush()

        # Services for category 01
        services_01 = [
            ("Planificacion Estrategica", "Definicion de objetivos y estrategias de crecimiento sostenible.", "fa-solid fa-bullseye"),
            ("Gestion de Conflictos", "Mediacion y resolucion de conflictos empresariales y societarios.", "fa-solid fa-handshake"),
            ("Analisis Forense de Proyectos", "Investigacion y diagnostico de proyectos fallidos o en crisis.", "fa-solid fa-magnifying-glass-chart"),
            ("Optimizacion de Procesos", "Mejora continua de la eficiencia operativa.", "fa-solid fa-chart-line"),
            ("Desarrollo de Negocio", "Estrategias de expansion y crecimiento empresarial.", "fa-solid fa-rocket"),
            ("Captacion de Clientes", "Busqueda y adquisicion de nuevos clientes y oportunidades de negocio.", "fa-solid fa-user-plus"),
        ]
        for i, (title, desc, icon) in enumerate(services_01, 1):
            session.add(Service(
                title=title, description=desc, icon_class=icon,
                category_id=cat_consulting.id, sort_order=i,
            ))

        # Services for category 02
        services_02 = [
            ("Gestion Empresarial Integrada", "Todas las herramientas de gestion en una unica plataforma unificada.", "fa-solid fa-sitemap"),
            ("Transformacion Digital", "Modernizacion de sistemas y procesos empresariales.", "fa-solid fa-digital-tachograph"),
            ("IoT Industrial", "Conectividad y automatizacion para la industria 4.0.", "fa-solid fa-microchip"),
            ("Inteligencia Artificial", "Soluciones de IA aplicadas a problemas reales de negocio.", "fa-solid fa-brain"),
            ("Desarrollo a Medida", "Software personalizado para necesidades especificas.", "fa-solid fa-code"),
        ]
        for i, (title, desc, icon) in enumerate(services_02, 1):
            session.add(Service(
                title=title, description=desc, icon_class=icon,
                category_id=cat_tech.id, sort_order=i,
            ))

        # Product category + PILoT product
        cat_iot = ProductCategory(name="IoT", slug="iot", sort_order=1)
        session.add(cat_iot)
        session.flush()

        pilot = Product(
            name="PILoT",
            slug="pilot",
            tagline="Processes with Internet or Localnet of Things",
            description="Solucion integral hardware + software disenada para PYMEs que integra dispositivos IoT industriales.",
            features={
                "multi": "Multiusuario, multiempresa, multiidioma y multidivisa",
                "opensource": "Tecnologia open-source (Python, Web)",
                "offline": "Funciona en local sin conexion a Internet",
                "iot": "Integracion de sensores IoT industriales",
                "management": "Gestion documental, RRHH, materiales y equipos",
                "portal": "Portal web, tienda y portal de proveedores integrado",
                "ai": "Mejora continua con IA explicable",
            },
            sectors=["Metalmecanico", "Construccion", "Agroalimentario", "Salud", "Reciclaje", "Maritimo", "Medioambiente"],
            validations=[
                {"title": "South Summit 2022", "description": "Presentacion del prototipo en Madrid", "icon": "fa-solid fa-mountain-sun"},
                {"title": "AT-Virtual Interreg", "description": "Ganador de los 3 Retos IoT Internacionales", "icon": "fa-solid fa-trophy"},
                {"title": "IDEPA - SEKUENS - EBT 2021", "description": "Subvencion Empresa Base Tecnologica", "icon": "fa-solid fa-award"},
            ],
            implementations=["Munster Technological University", "ENIDH Lisboa", "SASEMAR", "Mecanizados Gijon", "Leolia", "KRL", "Iquord", "Imasa", "Garciarama"],
            image_url="/static/img/pilot/pilotBase.png",
            demo_url="https://demo.pibico.es",
            category_id=cat_iot.id,
            sort_order=1,
        )
        session.add(pilot)
        session.commit()
        print("[OK] Seed data inserted (2 service categories, 11 services, 1 product)")


def main():
    seed = "--seed" in sys.argv

    print("=" * 50)
    print("pibiCo Web - Database Setup")
    print("=" * 50)

    if not check_connection():
        sys.exit(1)

    if not run_migrations():
        sys.exit(1)

    if seed:
        seed_data()

    print("=" * 50)
    print("[DONE] Database setup complete")


if __name__ == "__main__":
    main()
