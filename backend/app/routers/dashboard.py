from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.database import get_db
from app.models.product import Product
from app.models.customer import Customer
from app.models.order import Order
from app.crud.product import get_low_stock_products
from app.schemas.product import ProductResponse

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
async def get_dashboard_summary(db: AsyncSession = Depends(get_db)):
    """Get dashboard summary with key metrics."""
    # Total products
    products_result = await db.execute(select(func.count(Product.id)))
    total_products = products_result.scalar() or 0

    # Total customers
    customers_result = await db.execute(select(func.count(Customer.id)))
    total_customers = customers_result.scalar() or 0

    # Total orders
    orders_result = await db.execute(select(func.count(Order.id)))
    total_orders = orders_result.scalar() or 0

    # Total revenue
    revenue_result = await db.execute(select(func.sum(Order.total_amount)))
    total_revenue = round(revenue_result.scalar() or 0.0, 2)

    # Low stock products (quantity < 10)
    low_stock = await get_low_stock_products(db, threshold=10)
    low_stock_data = [
        {
            "id": p.id,
            "name": p.name,
            "sku": p.sku,
            "quantity_in_stock": p.quantity_in_stock,
        }
        for p in low_stock
    ]

    # Recent orders
    recent_orders_result = await db.execute(
        select(Order)
        .order_by(Order.created_at.desc())
        .limit(5)
    )
    recent_orders = recent_orders_result.scalars().all()

    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "low_stock_products": low_stock_data,
        "low_stock_count": len(low_stock_data),
    }
