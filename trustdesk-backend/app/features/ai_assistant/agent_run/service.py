from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.features.ai_assistant.agent_run import repository


def get_agent_run_trace(db: Session, run_id: str):
    agent_run = repository.get_agent_run_by_id(db, run_id)

    if agent_run is None:
        raise HTTPException(
            status_code=404,
            detail="Agent run trace not found",
        )

    return agent_run