from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Index, UniqueConstraint, text
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column

from .base import MYSQL_TABLE_OPTIONS, Base


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (
        UniqueConstraint("user_id", "product_id", name="uq_cart_items_user_product"),
        Index("ix_cart_items_product_id", "product_id"),
        CheckConstraint("quantity > 0", name="ck_cart_items_quantity"),
        CheckConstraint("selected IN (0, 1)", name="ck_cart_items_selected"),
        MYSQL_TABLE_OPTIONS,
    )

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("users.id", name="fk_cart_items_user", ondelete="CASCADE"),
        nullable=False,
    )
    product_id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("products.id", name="fk_cart_items_product", ondelete="CASCADE"),
        nullable=False,
    )
    quantity: Mapped[int] = mapped_column(INTEGER, nullable=False)
    selected: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default=text("TRUE"))
