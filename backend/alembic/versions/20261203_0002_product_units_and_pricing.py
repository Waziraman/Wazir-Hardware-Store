"""Require a positive price and record each product's sale unit.

Revision ID: 20261203_0002
Revises: 20261203_0001
"""
from alembic import op
import sqlalchemy as sa

revision = "20261203_0002"
down_revision = "20261203_0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "products",
        sa.Column("unit", sa.String(length=24), server_default="piece", nullable=False),
    )
    op.drop_constraint(op.f("ck_products_price_nonnegative"), "products", type_="check")
    op.create_check_constraint("price_positive", "products", "price > 0")


def downgrade() -> None:
    op.drop_constraint(op.f("ck_products_price_positive"), "products", type_="check")
    op.create_check_constraint("price_nonnegative", "products", "price >= 0")
    op.drop_column("products", "unit")
