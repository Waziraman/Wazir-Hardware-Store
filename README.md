# Wazir Hardware Store

A responsive store-management application with a React, Tailwind CSS, and DaisyUI
frontend; FastAPI and SQLAlchemy backend; and PostgreSQL database managed by Alembic.

The public storefront at `/` features locally illustrated rural steel-sheet roofing,
cement, paint, nails and hardware, current priced products, and direct WhatsApp/email
contact. Manage the catalog after signing in at `/admin`. Product prices are required
and displayed in PKR per sale unit; add your actual current shop prices in management.
Sample market prices are intentionally not invented.

## Run with Docker Compose

1. If you do not already have a `.env` file, copy `.env.example` to `.env`. Change
   `POSTGRES_PASSWORD` and `SECRET_KEY`.
   Use a URL-safe database password (letters, numbers, `_` and `-`) with the current
   Docker connection URL. Change `POSTGRES_PORT` if port 5432 is already in use.
2. From the project root, run `docker compose up --build`.
3. Open the public store at `http://localhost:8080`, the owner login/dashboard at
   `http://localhost:8080/admin`, and API documentation at
   `http://localhost:8000/docs`.
4. On first visit to `/admin`, create the owner account. There is no account
   pre-created by the app. For a local demo, you can enter these suggested values:

   | Login field | Suggested value |
   | --- | --- |
   | Username | `owner@wazirhardware.com` |
   | Password | `WazirStore!2026` |

   The login field is a username (it does not authenticate by email); an
   email-formatted username is accepted. These are example first-setup values, not
   built-in credentials. Choose your own private password before using the app beyond
   a local demo. Account creation is disabled once the first account exists; sign in
   with the username and password you created afterward.

The database schema is applied automatically when the backend starts. PostgreSQL data
is stored in the `postgres_data` Docker volume. The database is reachable from tools on
your computer at `127.0.0.1:${POSTGRES_PORT:-5432}`; containers connect to the database
at `db:5432` on Docker's private network. The PostgreSQL port is bound to localhost,
not exposed to the public network.

### PostgreSQL schema

Alembic creates and updates the schema automatically. The application uses:

| Table | Purpose |
| --- | --- |
| `users` | Store-owner sign-in; passwords are stored as secure hashes. |
| `categories` | Product groupings such as roofing, cement, paint and tools. |
| `products` | Catalog, SKU, category, PKR price/cost, sale unit and current stock. |
| `customers` | Customer contact information. |
| `suppliers` | Supplier contact information. |
| `orders` | Sales order header, customer, date, total and status. |
| `purchases` | Supplier purchase header, date, total and status. |
| `payments` | Payments linked to exactly one order or purchase. |
| `alembic_version` | Alembic's schema revision tracking. |

Foreign keys protect product/category, order/customer, purchase/supplier and
payment/order-or-purchase references. Unique indexes protect usernames, category
names, SKUs and document/payment references; checks protect prices, stock, totals and
payment references. Current inventory quantity and reorder level are stored on
`products`; manual stock changes use the inventory API. Orders and purchases are
currently header-level records (the app does not yet track product line items).

For pgAdmin or another database client, use host `127.0.0.1`, port `POSTGRES_PORT`,
database `POSTGRES_DB`, and the username/password from your private `.env` file.
Inside Docker, use host `db` and port `5432` instead. Do not use `localhost` as the
database host from the backend container.

### Open `index.html` with VS Code Live Server

Start Docker Compose first, then open the `wazirs-hardware-store` project folder in
VS Code and use **Go Live** on `frontend/index.html`. Live Server serves the file and
redirects to the full React application at `http://localhost:8080`; the API and
database must remain running in Docker.

## Run locally

Start a PostgreSQL database and Set `DATABASE_URL` and a private `SECRET_KEY` in `backend/.env` (see
`backend/.env.example`). Then run:

```powershell
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The public store is at `http://localhost:5173` and the owner login/dashboard is at
`http://localhost:5173/admin`. `VITE_API_URL` may be set to the API base URL (default
`http://localhost:8000/api`).

## Features

- Dashboard with sales, orders, customer, and low-stock summaries.
- Searchable, sortable, paginated create/read/update/delete screens for products,
  categories, customers, suppliers, orders, purchases, and payments.
- One-time owner account setup, password hashing, bearer-token sign-in, and protected
  store-management endpoints.
- Inventory view with stock adjustment and reorder-level warnings.
- Validated input, unique identifiers, relational constraints, and clear API errors.
- API reference at `/docs`; health check at `/api/health`.

Prices are entered and shown in Pakistani rupees (PKR). The database starts empty;
add categories, products, contacts, and business records through the interface.
