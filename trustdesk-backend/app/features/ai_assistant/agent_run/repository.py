from sqlalchemy.orm import Session

from app.features.ai_assistant.agent_run.model import AgentRunTrace


def get_agent_run_by_id(db: Session, run_id: str):
    return db.get(AgentRunTrace, run_id)