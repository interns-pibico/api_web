"""Tests for the blog API endpoints."""


def test_list_posts_empty(client):
    response = client.get("/api/v1/blog/")
    assert response.status_code == 200
    assert response.json() == []


def test_list_categories_empty(client):
    response = client.get("/api/v1/blog/categories")
    assert response.status_code == 200
    assert response.json() == []


def test_list_tags_empty(client):
    response = client.get("/api/v1/blog/tags")
    assert response.status_code == 200
    assert response.json() == []


def test_get_post_not_found(client):
    response = client.get("/api/v1/blog/nonexistent-slug")
    assert response.status_code == 404
    assert response.json()["detail"] == "Post not found"


def test_list_posts_with_lang_filter(client):
    response = client.get("/api/v1/blog/?lang=en")
    assert response.status_code == 200
    assert response.json() == []


def test_list_posts_pagination_params(client):
    response = client.get("/api/v1/blog/?page=1&per_page=5")
    assert response.status_code == 200
