from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status

from app.models.customer import Customer
from app.schemas.customer import CustomerCreate


async def create_customer(db: AsyncSession, customer_data: CustomerCreate) -> Customer:
    """Create a new customer with unique email validation."""
    customer = Customer(**customer_data.model_dump())
    db.add(customer)
    try:
        await db.flush()
        await db.refresh(customer)
        return customer
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A customer with email '{customer_data.email}' already exists."
        )


async def get_customers(db: AsyncSession) -> list[Customer]:
    """Retrieve all customers."""
    result = await db.execute(select(Customer).order_by(Customer.created_at.desc()))
    return result.scalars().all()


async def get_customer(db: AsyncSession, customer_id: int) -> Customer:
    """Retrieve a customer by ID."""
    result = await db.execute(select(Customer).where(Customer.id == customer_id))
    customer = result.scalar_one_or_none()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID {customer_id} not found."
        )
    return customer


async def delete_customer(db: AsyncSession, customer_id: int) -> dict:
    """Delete a customer."""
    customer = await get_customer(db, customer_id)
    await db.delete(customer)
    await db.flush()
    return {"message": f"Customer '{customer.full_name}' deleted successfully."}
