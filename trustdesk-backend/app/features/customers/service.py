
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy.orm import Session

from app.features.customers.repository import CustomerRepository
from app.features.customers.schemas import CustomerCreate
from app.features.customers.model import Customer
from app.core.enums import CustomerTier


class CustomerService:

    @staticmethod
    def create_customer(
        db: Session,
        data: CustomerCreate
    ) -> Customer:

        email = str(data.email).lower()

        # Check whether customer already exists
        existing_customer = CustomerRepository.get_by_email(
            db, email
        )

        if existing_customer:
            raise ValueError("Customer with this email already exists")

        customer = Customer(
            customer_id=f"cus_{uuid4().hex[:12]}",
            name=data.name,
            email=email,
            tier=data.tier,
            country=data.country,
            created_at=datetime.now(timezone.utc),
            verified=data.verified,
            tags=data.tags,
        )

        return CustomerRepository.create(db, customer)

    @staticmethod
    def get_customer(
        db: Session,
        customer_id: str
    ) -> Customer:

        customer = CustomerRepository.get_by_id(
            db, customer_id
        )

        if not customer:
            raise LookupError("Customer not found")

        return customer

    @staticmethod
    def get_customers(
        db: Session,
        skip: int = 0,
        limit: int = 20,
        tier: CustomerTier | None = None,
    ):
        return CustomerRepository.get_all(
            db=db,
            skip=skip,
            limit=limit,
            tier=tier,
        )