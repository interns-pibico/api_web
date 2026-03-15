"""Contact form API endpoint."""
import logging

from fastapi import APIRouter

from app.schemas.contact import ContactForm, ContactResponse
from app.services.mail_service import MailService

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/", response_model=ContactResponse)
def submit_contact(data: ContactForm):
    """Submit a contact form. Sends an email to the configured CONTACT_EMAIL."""
    success = MailService.send_contact_email(data)
    if success:
        return ContactResponse(success=True, message="Mensaje enviado correctamente.")
    return ContactResponse(success=False, message="Error al enviar el mensaje. Inténtelo de nuevo.")
