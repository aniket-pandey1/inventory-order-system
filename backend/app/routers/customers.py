from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.customer import CustomerCreate, CustomerResponse
from app.crud import customer as customer_crud

router = APIRouter(prefix="/customers", tags=["Customers"])


@router.post("/", response_model=CustomerResponse, status_code=201)
async def create_customer(customer: CustomerCreate, db: AsyncSession = Depends(get_db)):
    """Create a new customer."""
    return await customer_crud.create_customer(db, customer)


@router.get("/", response_model=list[CustomerResponse])
async def get_customers(db: AsyncSession = Depends(get_db)):
    """Retrieve all customers."""
    return await customer_crud.get_customers(db)


@router.get("/{customer_id}", response_model=CustomerResponse)
async def get_customer(customer_id: int, db: AsyncSession = Depends(get_db)):
    """Retrieve customer details by ID."""
    return await customer_crud.get_customer(db, customer_id)


@router.delete("/{customer_id}")
async def delete_customer(customer_id: int, db: AsyncSession = Depends(get_db)):
    """Delete a customer."""
    return await customer_crud.delete_customer(db, customer_id)
