from decimal import Decimal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.models import Category, Product

router = APIRouter(prefix="/api/store")


class StoreProduct(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    sku: str | None
    description: str | None
    price: Decimal
    unit: str
    category_name: str | None


@router.get("/products", response_model=list[StoreProduct])
def list_store_products(db: Session = Depends(get_db)) -> list[StoreProduct]:
    records = (
        db.query(Product, Category.name)
        .outerjoin(Category, Product.category_id == Category.id)
        .filter(Product.price > 0)
        .order_by(Product.name)
        .all()
    )
    return [
        StoreProduct(
            id=product.id,
            name=product.name,
            sku=product.sku,
            description=product.description,
            price=product.price,
            unit=product.unit,
            category_name=category_name,
        )
        for product, category_name in records
    ]
