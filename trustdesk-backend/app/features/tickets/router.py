
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.tickets.schemas import (
    TicketCreate,
    TicketResponse,
    TicketListResponse,
)
from app.features.tickets.service import TicketService


router = APIRouter(prefix="/tickets", tags=["Tickets"])


@router.post("", response_model=TicketResponse, status_code=201)
def create_ticket(
    data: TicketCreate,
    db: Session = Depends(get_db),
):
    try:
        return TicketService.create_ticket(db, data)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("", response_model=TicketListResponse)
def get_tickets(
    customer_id: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    try:
        tickets, total = TicketService.get_tickets(
            db, customer_id, skip, limit
        )
        return {"tickets": tickets, "total": total}
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{ticket_id}", response_model=TicketResponse)
def get_ticket(
    ticket_id: str,
    db: Session = Depends(get_db),
):
    try:
        return TicketService.get_ticket(db, ticket_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
