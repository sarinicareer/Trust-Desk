
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy.orm import Session

from app.features.tickets.repository import TicketRepository
from app.features.tickets.schemas import TicketCreate
from app.features.customers.repository import CustomerRepository
from app.features.orders.repository import OrderRepository
from app.features.tickets.model import Ticket
from app.core.enums import TicketStatus


class TicketService:

    @staticmethod
    def create_ticket(db: Session, data: TicketCreate) -> Ticket:

        customer = CustomerRepository.get_by_id(
            db, data.customer_id
        )

        if not customer:
            raise LookupError("Customer not found")

        if data.order_id:
            order = OrderRepository.get_by_id(db, data.order_id)

            if not order:
                raise LookupError("Order not found")

            if order.customer_id != data.customer_id:
                raise ValueError(
                    "This order does not belong to the customer"
                )

        ticket = Ticket(
            ticket_id=f"tkt_{uuid4().hex[:12]}",
            customer_id=data.customer_id,
            order_id=data.order_id,
            channel=data.channel,
            subject=data.subject,
            body=data.body,
            created_at=datetime.now(timezone.utc),
            status=TicketStatus("open"),
        )

        return TicketRepository.create(db, ticket)

    @staticmethod
    def get_ticket(db: Session, ticket_id: str) -> Ticket:

        ticket = TicketRepository.get_by_id(db, ticket_id)

        if not ticket:
            raise LookupError("Ticket not found")

        return ticket

    @staticmethod
    def get_tickets(
        db: Session,
        customer_id: str | None = None,
        skip: int = 0,
        limit: int = 20,
    ):

        if customer_id:
            customer = CustomerRepository.get_by_id(
                db, customer_id
            )

            if not customer:
                raise LookupError("Customer not found")

        return TicketRepository.get_all(
            db, customer_id, skip, limit
        )
