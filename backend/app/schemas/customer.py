from pydantic import BaseModel, Field, EmailStr
from datetime import datetime


class CustomerCreate(BaseModel):
    """Schema for creating a new customer."""
    full_name: str = Field(..., min_length=1, max_length=255, description="Customer full name")
    email: EmailStr = Field(..., description="Customer email address (must be unique)")
    phone: str = Field(..., min_length=1, max_length=50, description="Customer phone number")


class CustomerResponse(BaseModel):
    """Schema for customer response."""
    id: int
    full_name: str
    email: str
    phone: str
    created_at: datetime

    model_config = {"from_attributes": True}
