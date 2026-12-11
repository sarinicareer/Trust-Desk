
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.features.customers.model import Customer
from app.core.enums import CustomerTier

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
        limit: int = 20,
        tier: CustomerTier | None = None,
    ):
        statement = select(Customer)

        count_statement = select(func.count()).select_from(Customer)

        if tier is not None:
            statement = statement.where(Customer.tier == tier)
            count_statement = count_statement.where(Customer.tier == tier)

        statement = (
            statement
            .order_by(Customer.created_at.desc())
            .offset(skip)
            .limit(limit)
        )

        customers = list(db.scalars(statement).all())
        total = db.scalar(count_statement) or 0

        return customers, total
