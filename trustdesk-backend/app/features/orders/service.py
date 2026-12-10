
from sqlalchemy.orm import Session

from app.features.orders.repository import OrderRepository
from app.features.customers.repository import CustomerRepository


class OrderService:

    @staticmethod
    def get_order(db: Session, order_id: str):

        order = OrderRepository.get_by_id(db, order_id)

        if not order:
            raise LookupError("Order not found")

        return order

    @staticmethod
    def get_customer_orders(
        db: Session,
        customer_id: str,
        skip: int = 0,
        limit: int = 20,
    ):

        customer = CustomerRepository.get_by_id(
            db, customer_id
        )

        if not customer:
            raise LookupError("Customer not found")

        return OrderRepository.get_by_customer(
            db=db,
            customer_id=customer_id,
            skip=skip,
            limit=limit,
        )
