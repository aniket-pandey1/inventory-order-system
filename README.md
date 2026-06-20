# InvenTrack — Inventory & Order Management System

A full-stack, production-ready, containerized application for managing products, customers, orders, and inventory tracking.

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

## 🔗 Live Deployments & Deliverables

*   **Live Web Application (Vercel Frontend)**: [https://inventory-order-system-six.vercel.app](https://inventory-order-system-six.vercel.app)
*   **Live Backend API (Render)**: [https://inventory-backend-1sbt.onrender.com](https://inventory-backend-1sbt.onrender.com)
*   **Swagger API Documentation**: [https://inventory-backend-1sbt.onrender.com/docs](https://inventory-backend-1sbt.onrender.com/docs)
*   **Docker Hub Backend Image**: [https://hub.docker.com/r/aniketpandey0145/inventory-backend](https://hub.docker.com/r/aniketpandey0145/inventory-backend)
*   **GitHub Repository**: [https://github.com/aniket-pandey1/inventory-order-system](https://github.com/aniket-pandey1/inventory-order-system)

---
## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   React UI  │────▶│  FastAPI API  │────▶│  PostgreSQL  │
│  (Port 3000)│     │  (Port 8000)  │     │  (Port 5432) │
└─────────────┘     └──────────────┘     └──────────────┘
```

## 🚀 Quick Start with Docker

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/install/)

### Run the Application

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd inventory-order-system

# 2. Copy environment file
cp .env.example .env

# 3. Build and start all services
docker-compose up --build

# 4. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Stop the Application

```bash
docker-compose down

# To also remove the database volume:
docker-compose down -v
```

## 📋 API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/products/` | Create a new product |
| GET | `/products/` | List all products |
| GET | `/products/{id}` | Get product by ID |
| PUT | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/customers/` | Create a new customer |
| GET | `/customers/` | List all customers |
| GET | `/customers/{id}` | Get customer by ID |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/orders/` | Create a new order |
| GET | `/orders/` | List all orders |
| GET | `/orders/{id}` | Get order details |
| DELETE | `/orders/{id}` | Cancel/delete order |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/summary` | Get dashboard metrics |

## 🔧 Technology Stack

| Component | Technology |
|-----------|------------|
| Backend | Python 3.11, FastAPI, SQLAlchemy 2.0, asyncpg |
| Frontend | React 18, Vite, React Router, Axios |
| Database | PostgreSQL 16 |
| Containerization | Docker, Docker Compose |

## 🏢 Business Logic

- **Unique SKU**: Product SKU codes must be unique (409 Conflict on duplicate)
- **Unique Email**: Customer emails must be unique (409 Conflict on duplicate)
- **Non-negative Stock**: Product quantity cannot go below zero
- **Stock Validation**: Orders are rejected if insufficient inventory
- **Auto Stock Deduction**: Creating an order reduces available stock
- **Stock Restoration**: Cancelling an order restores the stock
- **Auto Total Calculation**: Order total is computed from item quantities × prices

## 🚢 Deployment

### Backend → Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set **Root Directory**: `backend`
5. Set **Build Command**: `pip install -r requirements.txt`
6. Set **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
7. Add environment variables:
   - `DATABASE_URL` — Your Render PostgreSQL connection string (use `postgresql+asyncpg://` prefix)
   - `CORS_ORIGINS` — Your frontend deployment URL

### Database → Render PostgreSQL

1. Go to Render → New → PostgreSQL
2. Create a free instance
3. Copy the **Internal Database URL**
4. Replace `postgresql://` with `postgresql+asyncpg://` for the backend env var

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Set **Root Directory**: `frontend`
4. Set **Framework Preset**: Vite
5. Add environment variable:
   - `VITE_API_URL` — Your Render backend URL (e.g., `https://your-app.onrender.com`)

### Docker Hub

```bash
# Build the backend image
docker build -t yourusername/inventory-backend:latest ./backend

# Push to Docker Hub
docker login
docker push yourusername/inventory-backend:latest
```

## 📁 Project Structure

```
inventory-order-system/
├── backend/
│   ├── app/
│   │   ├── config.py          # Environment configuration
│   │   ├── database.py        # SQLAlchemy setup
│   │   ├── main.py            # FastAPI entry point
│   │   ├── models/            # Database models
│   │   ├── schemas/           # Pydantic validation schemas
│   │   ├── crud/              # Database operations
│   │   └── routers/           # API route handlers
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── services/          # API client
│   │   ├── hooks/             # Custom hooks
│   │   └── App.jsx            # Root component
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
├── .env.example
└── README.md
```

## 📝 License

MIT License
