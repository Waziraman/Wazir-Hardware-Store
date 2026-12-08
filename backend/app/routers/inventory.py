from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.models import Product
from app.routers.resources import commit_or_raise, serialize

router = APIRouter(prefix="/api/inventory", tags=["inventory"])


class StockAdjustment(BaseModel):
    change: int


@router.get("")
def list_inventory(db: Session = Depends(get_db)) -> list[dict]:
    return [serialize(product) for product in db.query(Product).order_by(Product.name).all()]


@router.post("/{product_id}/adjust")
def adjust_inventory(product_id: int, payload: StockAdjustment, db: Session = Depends(get_db)) -> dict:
    if payload.change == 0:
        raise HTTPException(status_code=422, detail="Stock adjustment must not be zero.")
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found.")
    updated_stock = product.stock + payload.change
    if updated_stock < 0:
        raise HTTPException(status_code=422, detail="Stock cannot be adjusted below zero.")
    product.stock = updated_stock
    commit_or_raise(db)
    db.refresh(product)
    return serialize(product)
