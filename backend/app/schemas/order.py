from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class OrderItemCreate(BaseModel):
    """Schema for creating an order item."""
    product_id: int = Field(..., description="Product ID")
    quantity: int = Field(..., gt=0, description="Quantity to order (must be positive)")


class OrderItemResponse(BaseModel):
    """Schema for order item response."""
    id: int
    product_id: int
    product_name: Optional[str] = None
    product_sku: Optional[str] = None
    quantity: int
    unit_price: float
    subtotal: float

    model_config = {"from_attributes": True}


class OrderCreate(BaseModel):
    """Schema for creating a new order."""
    customer_id: int = Field(..., description="Customer ID")
    items: list[OrderItemCreate] = Field(..., min_length=1, description="Order items (at least one)")


class OrderResponse(BaseModel):
    """Schema for order list response."""
    id: int
    customer_id: int
    customer_name: Optional[str] = None
    total_amount: float
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class OrderDetailResponse(BaseModel):
    """Schema for detailed order response with items."""
    id: int
    customer_id: int
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    total_amount: float
    status: str
    items: list[OrderItemResponse] = []
    created_at: datetime

    model_config = {"from_attributes": True}
