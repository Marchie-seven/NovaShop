from datetime import datetime
from decimal import Decimal

from sqlalchemy import CheckConstraint, ForeignKey, Index, UniqueConstraint, text
from sqlalchemy.dialects.mysql import DATETIME, DECIMAL, INTEGER, VARCHAR
from sqlalchemy.orm import Mapped, mapped_column

from .base import MYSQL_TABLE_OPTIONS, Base


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("users.id", name="fk_orders_user", ondelete="RESTRICT"),
        nullable=False,
    )
    order_no: Mapped[str] = mapped_column(VARCHAR(64), nullable=False)
    status: Mapped[str] = mapped_column(
        VARCHAR(9, charset="ascii", collation="ascii_bin"),
        nullable=False,
        server_default=text("'pending'"),
    )
    total_amount: Mapped[Decimal] = mapped_column(DECIMAL(14, 2), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DATETIME(fsp=6), nullable=False, server_default=text("CURRENT_TIMESTAMP(6)")
    )

    __table_args__ = (
        UniqueConstraint("order_no", name="uq_orders_order_no"),
        Index("ix_orders_user_created_id", user_id, created_at.desc(), id.desc()),
        CheckConstraint(
            "CAST(status AS BINARY) IN ('pending', 'cancelled')",
            name="ck_orders_status",
        ),
        CheckConstraint("total_amount >= 0", name="ck_orders_total_amount"),
        MYSQL_TABLE_OPTIONS,
    )
