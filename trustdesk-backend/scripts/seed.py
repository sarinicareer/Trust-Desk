import json
from pathlib import Path

from sqlalchemy import select

from app.database import SessionLocal
from app.models.customer import Customer
from app.models.order import Order
from app.models.ticket import Ticket


DATA_DIR = Path(__file__).resolve().parent.parent / "data"


def load_json(filename: str):
    file_path = DATA_DIR / filename

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


def seed_customers(session):
    customers = load_json("customers.json")

    for customer_data in customers:
        customer_id = customer_data["customer_id"]

        existing_customer = session.get(Customer, customer_id)

        if existing_customer:
            continue

        customer = Customer(**customer_data)

        session.add(customer)

    session.flush()


def seed_orders(session):
    orders = load_json("orders.json")

    for order_data in orders:
        order_id = order_data["order_id"]

        existing_order = session.get(Order, order_id)

        if existing_order:
            continue

        order = Order(**order_data)

        session.add(order)

    session.flush()


def seed_tickets(session):
    tickets = load_json("tickets.json")

    for ticket_data in tickets:
        ticket_id = ticket_data["ticket_id"]

        existing_ticket = session.get(Ticket, ticket_id)

        if existing_ticket:
            continue

        ticket = Ticket(**ticket_data)

        session.add(ticket)

    session.flush()


def seed_database():
    with SessionLocal() as session:
        try:
            seed_customers(session)
            seed_orders(session)
            seed_tickets(session)

            session.commit()

            print("Sample data seeded successfully!")

        except Exception:
            session.rollback()
            raise


if __name__ == "__main__":
    seed_database()