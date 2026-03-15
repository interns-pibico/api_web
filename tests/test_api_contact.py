"""Tests for the contact API endpoint."""


def test_contact_validation_missing_fields(client):
    response = client.post("/api/v1/contact/", json={})
    assert response.status_code == 422
    errors = response.json()["detail"]
    field_names = [e["loc"][-1] for e in errors]
    assert "name" in field_names
    assert "email" in field_names
    assert "message" in field_names


def test_contact_validation_invalid_email(client):
    response = client.post("/api/v1/contact/", json={
        "name": "Test",
        "email": "not-an-email",
        "message": "This is a test message for validation.",
    })
    assert response.status_code == 422


def test_contact_validation_short_name(client):
    response = client.post("/api/v1/contact/", json={
        "name": "A",
        "email": "test@example.com",
        "message": "This is a test message for validation.",
    })
    assert response.status_code == 422


def test_contact_validation_short_message(client):
    response = client.post("/api/v1/contact/", json={
        "name": "Test User",
        "email": "test@example.com",
        "message": "Short",
    })
    assert response.status_code == 422


def test_contact_valid_form_returns_response(client):
    """Valid form submission - SMTP will fail but endpoint should return a ContactResponse."""
    response = client.post("/api/v1/contact/", json={
        "name": "Test User",
        "email": "test@example.com",
        "message": "This is a valid test message for the contact form.",
    })
    assert response.status_code == 200
    data = response.json()
    assert "success" in data
    assert "message" in data
    # success=False is expected because SMTP credentials are placeholder
    assert data["success"] is False
