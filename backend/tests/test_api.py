import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import models  # noqa: F401
from app.db.base import Base
from app.db.dependencies import get_db
from app.main import app

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)


@event.listens_for(engine, "connect")
def enable_sqlite_foreign_keys(connection, _record):
    cursor = connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


TestSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


@pytest.fixture()
def client():
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def authenticated_client(client: TestClient):
    setup = client.post(
        "/api/auth/setup",
        json={"username": "storeowner", "password": "secure-password-123"},
    )
    assert setup.status_code == 201
    login = client.post(
        "/api/auth/login",
        json={"username": "storeowner", "password": "secure-password-123"},
    )
    assert login.status_code == 200
    client.headers["Authorization"] = f"Bearer {login.json()['access_token']}"
    return client


def test_first_user_setup_and_protected_access(client: TestClient):
    assert client.get("/api/products").status_code == 401
    assert client.get("/api/store/products").status_code == 200
    assert client.get("/api/auth/setup-status").json() == {"setup_required": True}
    setup = client.post(
        "/api/auth/setup",
        json={"username": "storeowner", "password": "secure-password-123"},
    )
    assert setup.status_code == 201
    assert (
        client.post(
            "/api/auth/setup",
            json={"username": "other", "password": "secure-password-456"},
        ).status_code
        == 409
    )
    assert (
        client.post(
            "/api/auth/login",
            json={"username": "storeowner", "password": "wrong-password-123"},
        ).status_code
        == 401
    )
    login = client.post(
        "/api/auth/login",
        json={"username": "storeowner", "password": "secure-password-123"},
    )
    assert login.status_code == 200
    client.headers["Authorization"] = f"Bearer {login.json()['access_token']}"
    assert client.get("/api/auth/me").json()["username"] == "storeowner"
    assert client.get("/api/products").status_code == 200


def test_product_crud_and_inventory_adjustment(authenticated_client: TestClient):
    client = authenticated_client
    category = client.post("/api/categories", json={"name": "Hand tools"})
    assert category.status_code == 201

    created = client.post(
        "/api/products",
        json={
            "name": "Claw hammer",
            "category_id": category.json()["id"],
            "price": "1200.00",
            "stock": 4,
        },
    )
    assert created.status_code == 201
    product_id = created.json()["id"]
    assert client.get(f"/api/products/{product_id}").json()["name"] == "Claw hammer"

    updated = client.patch(f"/api/products/{product_id}", json={"price": "1350.00"})
    assert updated.status_code == 200
    assert updated.json()["name"] == "Claw hammer"
    assert float(updated.json()["price"]) == 1350

    adjusted = client.post(f"/api/inventory/{product_id}/adjust", json={"change": -2})
    assert adjusted.status_code == 200
    assert adjusted.json()["stock"] == 2
    assert (
        client.post(
            f"/api/inventory/{product_id}/adjust", json={"change": -5}
        ).status_code
        == 422
    )

    assert client.delete(f"/api/products/{product_id}").status_code == 204
    assert client.get(f"/api/products/{product_id}").status_code == 404


def test_products_require_a_positive_price_and_catalog_is_public(
    authenticated_client: TestClient,
):
    client = authenticated_client
    assert (
        client.post("/api/products", json={"name": "Unpriced nails"}).status_code == 422
    )
    assert (
        client.post(
            "/api/products", json={"name": "Free cement", "price": "0"}
        ).status_code
        == 422
    )
    created = client.post(
        "/api/products",
        json={"name": "Roofing sheet", "price": "3250.00", "unit": "sheet", "stock": 5},
    )
    assert created.status_code == 201
    public_catalog = client.get("/api/store/products", headers={"Authorization": ""})
    assert public_catalog.status_code == 200
    item = next(
        product
        for product in public_catalog.json()
        if product["id"] == created.json()["id"]
    )
    assert item["price"] == "3250.00"
    assert item["unit"] == "sheet"
    assert "stock" not in item


def test_rejects_duplicate_and_invalid_relationships(authenticated_client: TestClient):
    client = authenticated_client
    assert client.post("/api/categories", json={"name": "Fasteners"}).status_code == 201
    assert client.post("/api/categories", json={"name": "Fasteners"}).status_code == 409
    invalid = client.post(
        "/api/products", json={"name": "Bolt", "category_id": 404, "price": "1.00"}
    )
    assert invalid.status_code == 409


def test_payment_requires_exactly_one_reference(authenticated_client: TestClient):
    client = authenticated_client
    no_reference = client.post(
        "/api/payments", json={"reference": "PAY-1", "amount": "10.00"}
    )
    both_references = client.post(
        "/api/payments",
        json={"reference": "PAY-2", "amount": "10.00", "order_id": 1, "purchase_id": 1},
    )
    assert no_reference.status_code == 422
    assert both_references.status_code == 422


def test_customer_order_purchase_and_payment_crud(authenticated_client: TestClient):
    client = authenticated_client
    customer = client.post(
        "/api/customers", json={"name": "Amina Khan", "phone": "+923001234567"}
    )
    supplier = client.post(
        "/api/suppliers", json={"name": "Metro Tools", "contact_person": "Ali"}
    )
    assert customer.status_code == 201
    assert supplier.status_code == 201

    order = client.post(
        "/api/orders",
        json={
            "order_number": "ORD-1001",
            "customer_id": customer.json()["id"],
            "total": "5000.00",
        },
    )
    purchase = client.post(
        "/api/purchases",
        json={
            "purchase_number": "PUR-1001",
            "supplier_id": supplier.json()["id"],
            "total": "3000.00",
        },
    )
    assert order.status_code == purchase.status_code == 201

    payment = client.post(
        "/api/payments",
        json={
            "reference": "PAY-1001",
            "order_id": order.json()["id"],
            "amount": "5000.00",
        },
    )
    assert payment.status_code == 201
    payment_id = payment.json()["id"]
    updated = client.patch(f"/api/payments/{payment_id}", json={"method": "card"})
    assert updated.status_code == 200
    assert updated.json()["method"] == "card"

    assert client.delete(f"/api/orders/{order.json()['id']}").status_code == 409
    assert client.delete(f"/api/payments/{payment_id}").status_code == 204
    assert client.delete(f"/api/orders/{order.json()['id']}").status_code == 204
    assert client.delete(f"/api/purchases/{purchase.json()['id']}").status_code == 204
    assert (
        client.patch(
            f"/api/customers/{customer.json()['id']}", json={"phone": "555-0100"}
        ).status_code
        == 200
    )
    assert client.delete(f"/api/customers/{customer.json()['id']}").status_code == 204
    assert client.delete(f"/api/suppliers/{supplier.json()['id']}").status_code == 204
