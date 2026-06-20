from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


async def create_product(db: AsyncSession, product_data: ProductCreate) -> Product:
    """Create a new product with unique SKU validation."""
    product = Product(**product_data.model_dump())
    db.add(product)
    try:
        await db.flush()
        await db.refresh(product)
        return product
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A product with SKU '{product_data.sku}' already exists."
        )


async def get_products(db: AsyncSession) -> list[Product]:
    """Retrieve all products."""
    result = await db.execute(select(Product).order_by(Product.created_at.desc()))
    return result.scalars().all()


async def get_product(db: AsyncSession, product_id: int) -> Product:
    """Retrieve a product by ID."""
    result = await db.execute(select(Product).where(Product.id == product_id))
    product = result.scalar_one_or_none()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product with ID {product_id} not found."
        )
    return product


async def update_product(db: AsyncSession, product_id: int, product_data: ProductUpdate) -> Product:
    """Update a product's details."""
    product = await get_product(db, product_id)
    update_data = product_data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields to update."
        )

    for field, value in update_data.items():
        setattr(product, field, value)

    try:
        await db.flush()
        await db.refresh(product)
        return product
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A product with SKU '{product_data.sku}' already exists."
        )


async def delete_product(db: AsyncSession, product_id: int) -> dict:
    """Delete a product."""
    product = await get_product(db, product_id)
    await db.delete(product)
    await db.flush()
    return {"message": f"Product '{product.name}' deleted successfully."}


async def get_low_stock_products(db: AsyncSession, threshold: int = 10) -> list[Product]:
    """Get products with stock below a threshold."""
    result = await db.execute(
        select(Product)
        .where(Product.quantity_in_stock < threshold)
        .order_by(Product.quantity_in_stock.asc())
    )
    return result.scalars().all()
