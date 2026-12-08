# Wazir Hardware Store API

FastAPI, SQLAlchemy, Alembic, and PostgreSQL API. Use Python 3.11 or newer.

```powershell
cd backend
uv sync
Copy-Item .env.example .env
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`; interactive documentation is at `/docs`.
Copy `.env.example` to `.env` and set a private random `SECRET_KEY` before starting.
On first use, the frontend creates the owner account through the one-time setup
endpoint. Setup is disabled after the first account is created.

CRUD endpoints are available for `/api/categories`, `/api/products`, `/api/customers`,
`/api/suppliers`, `/api/orders`, `/api/purchases`, and `/api/payments`. Each supports
list, read-by-ID, create, partial update (`PATCH`), and delete. Inventory is listed at
`/api/inventory` and stock can be adjusted with `POST /api/inventory/{product_id}/adjust`
using `{"change": 3}` or `{"change": -2}`. Deleting a record referenced by another
record returns `409`; invalid payloads return `422`.

Product selling prices must be greater than zero. Product prices are stored in PKR
with a sale unit such as `piece`, `kg`, `bag`, `sheet`, or `liter`. The public
`GET /api/store/products` endpoint returns priced product details without exposing
inventory counts or requiring a sign-in.

Set `DATABASE_URL` and comma-separated `CORS_ORIGINS` in `.env` for your environment.
The initial Alembic migration creates the schema; it does not seed an administrator or demo data.