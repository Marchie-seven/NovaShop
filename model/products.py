from decimal import Decimal

from sqlalchemy import CheckConstraint, ForeignKey, Index, text
from sqlalchemy.dialects.mysql import DECIMAL, INTEGER, TEXT, VARCHAR
from sqlalchemy.orm import Mapped, mapped_column

from .base import MYSQL_TABLE_OPTIONS, Base


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (
        Index("ix_products_category_id", "category_id"),
        CheckConstraint("price >= 0", name="ck_products_price"),
        CheckConstraint("stock >= 0", name="ck_products_stock"),
        MYSQL_TABLE_OPTIONS,
    )

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(VARCHAR(200), nullable=False)
    price: Mapped[Decimal] = mapped_column(DECIMAL(10, 2), nullable=False)
    stock: Mapped[int] = mapped_column(INTEGER, nullable=False, server_default=text("0"))
    category_id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("categories.id", name="fk_products_category", ondelete="RESTRICT"),
        nullable=False,
    )
    image: Mapped[str] = mapped_column(VARCHAR(1024), nullable=False)
    description: Mapped[str] = mapped_column(TEXT, nullable=False)
