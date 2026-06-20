from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class ProductCreate(BaseModel):
    """Schema for creating a new product."""
    name: str = Field(..., min_length=1, max_length=255, description="Product name")
    sku: str = Field(..., min_length=1, max_length=100, description="Unique product SKU/code")
    price: float = Field(..., gt=0, description="Product price (must be positive)")
    quantity_in_stock: int = Field(0, ge=0, description="Quantity in stock (non-negative)")
    description: Optional[str] = Field("", max_length=500, description="Product description")


class ProductUpdate(BaseModel):
    """Schema for updating a product."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    sku: Optional[str] = Field(None, min_length=1, max_length=100)
    price: Optional[float] = Field(None, gt=0)
    quantity_in_stock: Optional[int] = Field(None, ge=0)
    description: Optional[str] = Field(None, max_length=500)


class ProductResponse(BaseModel):
    """Schema for product response."""
    id: int
    name: str
    sku: str
    price: float
    quantity_in_stock: int
    description: Optional[str] = ""
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
