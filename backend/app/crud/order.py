from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status

from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.customer import Customer
from app.schemas.order import OrderCreate


async def create_order(db: AsyncSession, order_data: OrderCreate) -> Order:
    """
    Create a new order with inventory validation.
    - Validates customer exists
    - Validates all products exist and have sufficient stock
    - Calculates total amount automatically
    - Reduces stock for each product
    """
    # Validate customer exists
    customer_result = await db.execute(
        select(Customer).where(Customer.id == order_data.customer_id)
    )
    customer = customer_result.scalar_one_or_none()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {order_data.customer_id} not found."
        )

    # Validate products and stock
    total_amount = 0.0
    order_items = []

    for item in order_data.items:
        product_result = await db.execute(
            select(Product).where(Product.id == item.product_id)
        )
        product = product_result.scalar_one_or_none()

        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with ID {item.product_id} not found."
            )

        if product.quantity_in_stock < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}'. "
                       f"Available: {product.quantity_in_stock}, Requested: {item.quantity}"
            )

        subtotal = product.price * item.quantity
        total_amount += subtotal

        order_items.append({
            "product": product,
            "quantity": item.quantity,
            "unit_price": product.price,
            "subtotal": subtotal,
        })

    # Create the order
    order = Order(
        customer_id=order_data.customer_id,
        total_amount=round(total_amount, 2),
        status="confirmed",
    )
    db.add(order)
    await db.flush()

    # Create order items and reduce stock
    for item_data in order_items:
        order_item = OrderItem(
            order_id=order.id,
            product_id=item_data["product"].id,
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"],
            subtotal=item_data["subtotal"],
        )
        db.add(order_item)

        # Reduce stock
        item_data["product"].quantity_in_stock -= item_data["quantity"]

    await db.flush()
    await db.refresh(order)
    return order


async def get_orders(db: AsyncSession) -> list[dict]:
    """Retrieve all orders with customer name."""
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.customer))
        .order_by(Order.created_at.desc())
    )
    orders = result.scalars().all()

    return [
        {
            "id": order.id,
            "customer_id": order.customer_id,
            "customer_name": order.customer.full_name if order.customer else None,
            "total_amount": order.total_amount,
            "status": order.status,
            "created_at": order.created_at,
        }
        for order in orders
    ]


async def get_order(db: AsyncSession, order_id: int) -> dict:
    """Retrieve a detailed order by ID with items and customer info."""
    result = await db.execute(
        select(Order)
        .options(
            selectinload(Order.customer),
            selectinload(Order.items).selectinload(OrderItem.product),
        )
        .where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found."
        )

    return {
        "id": order.id,
        "customer_id": order.customer_id,
        "customer_name": order.customer.full_name if order.customer else None,
        "customer_email": order.customer.email if order.customer else None,
        "total_amount": order.total_amount,
        "status": order.status,
        "created_at": order.created_at,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product.name if item.product else None,
                "product_sku": item.product.sku if item.product else None,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
                "subtotal": item.subtotal,
            }
            for item in order.items
        ],
    }


async def delete_order(db: AsyncSession, order_id: int) -> dict:
    """
    Cancel/delete an order and restore stock.
    """
    result = await db.execute(
        select(Order)
        .options(selectinload(Order.items).selectinload(OrderItem.product))
        .where(Order.id == order_id)
    )
    order = result.scalar_one_or_none()

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID {order_id} not found."
        )

    # Restore stock for each item
    for item in order.items:
        if item.product:
            item.product.quantity_in_stock += item.quantity

    await db.delete(order)
    await db.flush()
    return {"message": f"Order #{order_id} cancelled and stock restored."}


async def get_order_count(db: AsyncSession) -> int:
    """Get total number of orders."""
    result = await db.execute(select(func.count(Order.id)))
    return result.scalar() or 0
