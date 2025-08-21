from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime


class UserBase(BaseModel):
    email: EmailStr
    name: str


class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(UserBase):
    id: int
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ProductBase(BaseModel):
    name: str
    price: float
    image: Optional[str] = None
    category: Optional[str] = None
    sizes: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    featured: bool = False
    stock: int = 0
    description: Optional[str] = ""


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductOut(ProductBase):
    id: int

    class Config:
        from_attributes = True


class OrderItemIn(BaseModel):
    product_id: Optional[int] = None
    id: Optional[int] = None  # compatibility with frontend items
    name: str
    price: float
    image: Optional[str] = None
    size: str
    color: str
    quantity: int


class ShippingInfo(BaseModel):
    firstName: str
    lastName: str
    email: EmailStr
    phone: str
    address: str
    city: str
    state: str
    zipCode: str
    country: str


class PaymentInfo(BaseModel):
    cardNumber: str
    expiryDate: str
    cvv: str
    cardholderName: str


class OrderCreate(BaseModel):
    items: List[OrderItemIn]
    shippingInfo: ShippingInfo
    paymentInfo: PaymentInfo
    subtotal: float
    shipping: float
    tax: float
    total: float


class OrderItemOut(BaseModel):
    id: int
    name: str
    price: float
    image: Optional[str] = None
    size: str
    color: str
    quantity: int
    product_id: Optional[int] = None

    class Config:
        from_attributes = True


class OrderOut(BaseModel):
    id: int
    items: List[OrderItemOut]
    shippingInfo: ShippingInfo
    subtotal: float
    shipping: float
    tax: float
    total: float
    status: str
    createdAt: datetime


