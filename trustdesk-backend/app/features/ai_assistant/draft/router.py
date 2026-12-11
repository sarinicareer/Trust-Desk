
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db

from app.features.ai_assistant.draft.schemas import (
    DraftGenerateResponse,
    DraftSendResponse,
)

from app.features.ai_assistant.draft.service import (
    generate_draft,
    send_draft,
)


router = APIRouter(
    prefix="/tickets",
    tags=["Draft Replies"],
)


@router.post(
    "/{ticket_id}/draft",
    response_model=DraftGenerateResponse,
)
def generate_ticket_draft(
    ticket_id: str,
    db: Session = Depends(get_db),
):
    return generate_draft(
        db=db,
        ticket_id=ticket_id,
    )


@router.post(
    "/drafts/{draft_id}/send",
    response_model=DraftSendResponse,
)
def send_approved_draft(
    draft_id: str,
    db: Session = Depends(get_db),
):
    return send_draft(
        db=db,
        draft_id=draft_id,
    )
