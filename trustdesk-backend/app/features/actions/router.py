
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.actions.schemas import (
    ToolActionRequestCreate,
    ToolActionRequestResponse,
)
from app.features.actions import service

router = APIRouter(
    prefix="/actions",
    tags=["Tool Actions"],
)


@router.post("/request", response_model=ToolActionRequestResponse)
def request_tool_action(
    request_data: ToolActionRequestCreate,
    db: Session = Depends(get_db),
):
    return service.request_tool_action(
        db,
        request_data,
    )

@router.post("/{action_id}/execute")
def execute_tool_action_endpoint(
    action_id: str,
    db: Session = Depends(get_db),
):
    return service.execute_tool_action(db, action_id)