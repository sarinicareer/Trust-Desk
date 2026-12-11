
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db

from app.features.ai_assistant.agent_run.schemas import (
    AgentRunTraceResponse,
)

from app.features.ai_assistant.agent_run import service

from app.features.customers.model import User
from app.auth.dependencies import require_access


router = APIRouter(
    prefix="/agent-runs",
    tags=["Agent Run Traces"],
)


# View agent run trace - All employees
@router.get(
    "/{run_id}",
    response_model=AgentRunTraceResponse,
)
def get_agent_run_trace(
    run_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_access(
            "support_agent",
            "support_manager",
            "admin",
        )
    ),
):
    return service.get_agent_run_trace(db, run_id)
