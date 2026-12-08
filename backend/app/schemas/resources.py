from datetime import date
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class InputSchema(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class CategoryInput(InputSchema):
    name: str = Field(min_length=1, max_length=120)
    description: str | None = None


class ProductInput(InputSchema):
    name: str = Field(min_length=1, max_length=180)
    sku: str | None = Field(default=None, max_length=80)
    category_id: int | None = None
    description: str | None = None
    price: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    unit: Literal["piece", "kg", "bag", "sheet", "liter", "pack", "set", "meter", "ton"] = "piece"
    cost: Decimal = Field(default=Decimal("0"), ge=0, max_digits=12, decimal_places=2)
    stock: int = Field(default=0, ge=0)
    reorder_level: int = Field(default=5, ge=0)


class CustomerInput(InputSchema):
    name: str = Field(min_length=1, max_length=180)
    phone: str | None = Field(default=None, max_length=40)
    email: EmailStr | None = None
    address: str | None = None


class SupplierInput(InputSchema):
    name: str = Field(min_length=1, max_length=180)
    contact_person: str | None = Field(default=None, max_length=180)
    phone: str | None = Field(default=None, max_length=40)
    email: EmailStr | None = None
    address: str | None = None


class OrderInput(InputSchema):
    order_number: str = Field(min_length=1, max_length=60)
    customer_id: int | None = None
    order_date: date = Field(default_factory=date.today)
    total: Decimal = Field(default=Decimal("0"), ge=0, max_digits=12, decimal_places=2)
    status: str = Field(default="pending", min_length=1, max_length=30)
    notes: str | None = None


class PurchaseInput(InputSchema):
    purchase_number: str = Field(min_length=1, max_length=60)
    supplier_id: int | None = None
    purchase_date: date = Field(default_factory=date.today)
    total: Decimal = Field(default=Decimal("0"), ge=0, max_digits=12, decimal_places=2)
    status: str = Field(default="received", min_length=1, max_length=30)
    notes: str | None = None


class PaymentInput(InputSchema):
    reference: str = Field(min_length=1, max_length=80)
    order_id: int | None = None
    purchase_id: int | None = None
    payment_date: date = Field(default_factory=date.today)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    method: str = Field(default="cash", min_length=1, max_length=40)
    notes: str | None = None

    @model_validator(mode="after")
    def check_reference(self) -> "PaymentInput":
        if (self.order_id is None) == (self.purchase_id is None):
            raise ValueError("A payment must reference exactly one order or purchase.")
        return self
