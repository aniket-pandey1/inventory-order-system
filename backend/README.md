# InvenTrack - Backend API Service

This is the containerized backend API service for **InvenTrack**, built with Python 3.11 and FastAPI. It provides the REST API endpoints and business logic for managing products, customers, orders, and real-time inventory updates.

## 🚀 Features

- **FastAPI Framework**: High performance, asynchronous API endpoints, and auto-generated OpenAPI documentation.
- **SQLAlchemy 2.0 ORM**: Fully asynchronous database operations with PostgreSQL.
- **Atomic Transactions**: Orders are created atomically, validating stock levels and decrementing stock quantities.
- **Input Validation**: Pydantic schemas enforce type safety and database integrity constraints (e.g., unique SKU, non-negative quantities).

## 📦 Docker Usage

To pull and run this backend image directly:

```bash
docker pull aniketpandey0145/inventory-backend:latest
```

### Run Container

```bash
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql+asyncpg://user:password@host:port/dbname" \
  -e CORS_ORIGINS="http://localhost:3000" \
  aniketpandey0145/inventory-backend:latest
```

## 🛠️ API Endpoints Summary

- **Products**: `GET/POST/PUT/DELETE /products/`
- **Customers**: `GET/POST/DELETE /customers/`
- **Orders**: `GET/POST/DELETE /orders/`
- **Dashboard**: `GET /dashboard/summary`
