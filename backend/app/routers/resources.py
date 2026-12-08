from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, ValidationError
from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.models import Category, Customer, Order, Payment, Product, Purchase, Supplier
from app.schemas.resources import (
    CategoryInput,
    CustomerInput,
    OrderInput,
    PaymentInput,
    ProductInput,
    PurchaseInput,
    SupplierInput,
)

router = APIRouter(prefix="/api")
RESOURCE_CONFIG: dict[str, tuple[type[Any], type[BaseModel], set[str]]] = {
    "categories": (Category, CategoryInput, {"name"}),
    "products": (Product, ProductInput, {"name", "price"}),
    "customers": (Customer, CustomerInput, {"name"}),
    "suppliers": (Supplier, SupplierInput, {"name"}),
    "orders": (Order, OrderInput, {"order_number"}),
    "purchases": (Purchase, PurchaseInput, {"purchase_number"}),
    "payments": (Payment, PaymentInput, {"reference", "amount"}),
}


def serialize(record: Any) -> dict[str, Any]:
    return {column.key: getattr(record, column.key) for column in inspect(record).mapper.column_attrs}


def validate_payload(
    schema: type[BaseModel], payload: dict[str, Any], required: set[str], partial: bool
) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise HTTPException(status_code=422, detail="A JSON object is required.")
    if partial and not payload:
        raise HTTPException(status_code=422, detail="Provide at least one field to update.")
    try:
        validated = schema.model_validate(payload)
    except ValidationError as exc:
        raise HTTPException(
            status_code=422,
            detail=exc.errors(include_url=False, include_context=False),
        ) from exc
    values = validated.model_dump(exclude_unset=True)
    if not partial:
        for field in required:
            if field not in payload or payload[field] is None or payload[field] == "":
                raise HTTPException(status_code=422, detail=f"{field} is required.")
    return values


def commit_or_raise(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This record conflicts with existing data or references a record that does not exist.",
        ) from exc


def register_crud_routes(resource: str, model: type[Any], schema: type[BaseModel], required: set[str]) -> None:
    def list_records(db: Session = Depends(get_db)) -> list[dict[str, Any]]:
        return [serialize(record) for record in db.query(model).order_by(model.id.desc()).all()]

    def get_record(record_id: int, db: Session = Depends(get_db)) -> dict[str, Any]:
        record = db.get(model, record_id)
        if record is None:
            raise HTTPException(status_code=404, detail=f"{resource[:-1].capitalize()} not found.")
        return serialize(record)

    def create_record(payload: dict[str, Any], db: Session = Depends(get_db)) -> dict[str, Any]:
        values = validate_payload(schema, payload, required, partial=False)
        record = model(**values)
        db.add(record)
        commit_or_raise(db)
        db.refresh(record)
        return serialize(record)

    def update_record(record_id: int, payload: dict[str, Any], db: Session = Depends(get_db)) -> dict[str, Any]:
        record = db.get(model, record_id)
        if record is None:
            raise HTTPException(status_code=404, detail=f"{resource[:-1].capitalize()} not found.")
        current_values = {field: getattr(record, field) for field in schema.model_fields}
        values = validate_payload(schema, {**current_values, **payload}, required, partial=True)
        for key, value in values.items():
            setattr(record, key, value)
        commit_or_raise(db)
        db.refresh(record)
        return serialize(record)

    def delete_record(record_id: int, db: Session = Depends(get_db)) -> Response:
        record = db.get(model, record_id)
        if record is None:
            raise HTTPException(status_code=404, detail=f"{resource[:-1].capitalize()} not found.")
        db.delete(record)
        commit_or_raise(db)
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    router.add_api_route(f"/{resource}", list_records, methods=["GET"], name=f"list_{resource}")
    router.add_api_route(f"/{resource}/{{record_id}}", get_record, methods=["GET"], name=f"get_{resource}")
    router.add_api_route(f"/{resource}", create_record, methods=["POST"], status_code=201, name=f"create_{resource}")
    router.add_api_route(f"/{resource}/{{record_id}}", update_record, methods=["PATCH"], name=f"update_{resource}")
    router.add_api_route(f"/{resource}/{{record_id}}", delete_record, methods=["DELETE"], name=f"delete_{resource}")


for resource_name, (resource_model, input_schema, required_fields) in RESOURCE_CONFIG.items():
    register_crud_routes(resource_name, resource_model, input_schema, required_fields)
