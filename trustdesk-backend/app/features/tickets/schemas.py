
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.core.enums import TicketChannel, TicketStatus


class TicketCreate(BaseModel):
    customer_id: str
    order_id: str | None = None
    channel: TicketChannel
    subject: str = Field(min_length=3, max_length=500)
    body: str = Field(min_length=1)


class TicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ticket_id: str
    customer_id: str
    order_id: str | None
    channel: TicketChannel
    subject: str
    body: str
    created_at: datetime
    status: TicketStatus


class TicketListResponse(BaseModel):
    tickets: list[TicketResponse]
    total: int
