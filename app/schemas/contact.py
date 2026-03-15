"""Pydantic schemas for the contact form."""
from pydantic import BaseModel, EmailStr, Field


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
