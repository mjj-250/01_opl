from fastapi.testclient import TestClient


def test_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_demo_item_crud_flow(client: TestClient) -> None:
    created = client.post(
        "/api/demo-items",
        json={"title": "  示例事项  ", "note": "初始备注"},
    )
    assert created.status_code == 201
    item = created.json()
    assert item["id"] == 1
    assert item["title"] == "示例事项"
    assert item["note"] == "初始备注"
    assert item["completed"] is False

    listed = client.get("/api/demo-items")
    assert listed.status_code == 200
    assert listed.json() == [item]

    updated = client.patch(
        f"/api/demo-items/{item['id']}",
        json={"completed": True, "note": None},
    )
    assert updated.status_code == 200
    assert updated.json() == {**item, "note": None, "completed": True}

    deleted = client.delete(f"/api/demo-items/{item['id']}")
    assert deleted.status_code == 204
    assert deleted.content == b""
    assert client.get("/api/demo-items").json() == []


def test_create_requires_non_blank_title(client: TestClient) -> None:
    assert client.post("/api/demo-items", json={}).status_code == 422
    assert client.post("/api/demo-items", json={"title": "   "}).status_code == 422


def test_update_rejects_blank_or_null_title(client: TestClient) -> None:
    item_id = client.post("/api/demo-items", json={"title": "保留"}).json()["id"]
    assert client.patch(f"/api/demo-items/{item_id}", json={"title": " "}).status_code == 422
    assert client.patch(f"/api/demo-items/{item_id}", json={"title": None}).status_code == 422


def test_missing_item_returns_404(client: TestClient) -> None:
    assert client.patch("/api/demo-items/999", json={"completed": True}).status_code == 404
    assert client.delete("/api/demo-items/999").status_code == 404
