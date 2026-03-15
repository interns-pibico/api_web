"""Tests for the home page (/) with i18n."""


def test_home_returns_200(client):
    response = client.get("/")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]


def test_home_default_spanish(client):
    response = client.get("/")
    assert "pibiCo" in response.text


def test_home_lang_en(client):
    response = client.get("/?lang=en")
    assert response.status_code == 200


def test_home_invalid_lang_falls_back(client):
    response = client.get("/?lang=xx")
    assert response.status_code == 200
