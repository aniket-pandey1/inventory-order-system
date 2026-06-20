from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.order import OrderCreate, OrderResponse, OrderDetailResponse
from app.crud import order as order_crud

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.post("/", response_model=OrderResponse, status_code=201)
async def create_order(order: OrderCreate, db: AsyncSession = Depends(get_db)):
    """Create a new order. Validates stock and calculates total automatically."""
    new_order = await order_crud.create_order(db, order)
    # Re-fetch to get customer name
    return await order_crud.get_order(db, new_order.id)


@router.get("/", response_model=list[OrderResponse])
async def get_orders(db: AsyncSession = Depends(get_db)):
    """Retrieve all orders."""
    return await order_crud.get_orders(db)


@router.get("/{order_id}", response_model=OrderDetailResponse)
async def get_order(order_id: int, db: AsyncSession = Depends(get_db)):
    """Retrieve order details by ID."""
    return await order_crud.get_order(db, order_id)


@router.delete("/{order_id}")
async def delete_order(order_id: int, db: AsyncSession = Depends(get_db)):
    """Cancel/delete an order and restore stock."""
    return await order_crud.delete_order(db, order_id)
