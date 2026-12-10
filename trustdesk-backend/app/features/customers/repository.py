
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.features.customers.model import Customer


class CustomerRepository:

    @staticmethod
    def create(db: Session, customer: Customer) -> Customer:
        db.add(customer)
        db.commit()
        db.refresh(customer)
        return customer

    @staticmethod
    def get_by_id(db: Session, customer_id: str) -> Customer | None:
        statement = select(Customer).where(
            Customer.customer_id == customer_id
        )
        return db.scalar(statement)

    @staticmethod
    def get_by_email(db: Session, email: str) -> Customer | None:
        statement = select(Customer).where(
            Customer.email == email
        )
        return db.scalar(statement)

    @staticmethod
    def get_all(
        db: Session,
        skip: int = 0,
        limit: int = 20
    ) -> tuple[list[Customer], int]:

        statement = (
            select(Customer)
            .order_by(Customer.created_at.desc())
            .offset(skip)
            .limit(limit)
        )

        customers = list(db.scalars(statement).all())

        count_statement = select(func.count()).select_from(Customer)
        total = db.scalar(count_statement) or 0

        return customers, total
