from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.features.ai_assistant.agent_run.schemas import (
    AgentRunTraceResponse,
)
from app.features.ai_assistant.agent_run import service


router = APIRouter(
    prefix="/agent-runs",
    tags=["Agent Run Traces"],
)


@router.get(
    "/{run_id}",
    response_model=AgentRunTraceResponse,
)
def get_agent_run_trace(
    run_id: str,
    db: Session = Depends(get_db),
):
    return service.get_agent_run_trace(db, run_id)