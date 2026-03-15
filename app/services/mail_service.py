"""Email service for the contact form."""
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.core.config import settings
from app.schemas.contact import ContactForm

logger = logging.getLogger(__name__)


class MailService:

    @staticmethod
    def send_contact_email(data: ContactForm) -> bool:
        """Send a contact form email via SMTP. Returns True on success."""
        subject = f"[pibiCo Web] Contacto de {data.name}"
        html_body = f"""\
        <html>
        <body>
            <h2>Nuevo mensaje de contacto</h2>
            <table>
                <tr><td><strong>Nombre:</strong></td><td>{data.name}</td></tr>
                <tr><td><strong>Email:</strong></td><td>{data.email}</td></tr>
                <tr><td><strong>Teléfono:</strong></td><td>{data.phone or "—"}</td></tr>
                <tr><td><strong>Empresa:</strong></td><td>{data.company or "—"}</td></tr>
                <tr><td><strong>Idioma:</strong></td><td>{data.lang}</td></tr>
            </table>
            <h3>Mensaje</h3>
            <p>{data.message}</p>
        </body>
        </html>
        """

        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.SMTP_USER
        msg["To"] = settings.CONTACT_EMAIL
        msg["Reply-To"] = data.email
        msg.attach(MIMEText(data.message, "plain"))
        msg.attach(MIMEText(html_body, "html"))

        try:
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
                server.sendmail(settings.SMTP_USER, settings.CONTACT_EMAIL, msg.as_string())
            logger.info("Contact email sent from %s", data.email)
            return True
        except Exception:
            logger.exception("Failed to send contact email")
            return False
