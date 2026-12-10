
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.features.orders.model import Order


class OrderRepository:

    @staticmethod
    def get_by_id(db: Session, order_id: str) -> Order | None:
        statement = select(Order).where(
            Order.order_id == order_id
        )

        return db.scalar(statement)

    @staticmethod
    def get_by_customer(
        db: Session,
        customer_id: str,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[list[Order], int]:

        statement = (
            select(Order)
            .where(Order.customer_id == customer_id)
            .order_by(Order.placed_at.desc())
            .offset(skip)
            .limit(limit)
        )

        orders = list(db.scalars(statement).all())

        count_statement = (
            select(func.count())
            .select_from(Order)
            .where(Order.customer_id == customer_id)
        )

        total = db.scalar(count_statement) or 0

        return orders, total
