
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.core.enums import ApprovalDecision


class DraftApprovalRequest(BaseModel):
    reviewer_id: str = Field(min_length=1)
    decision: ApprovalDecision
    reason: str | None = None


class DraftEditRequest(BaseModel):
    reviewer_id: str = Field(min_length=1)
    body: str = Field(min_length=1)
    reason: str | None = None


class ActionApprovalRequest(BaseModel):
    reviewer_id: str = Field(min_length=1)
    decision: ApprovalDecision
    reason: str | None = None


class ApprovalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    approval_id: str
    draft_id: str | None
    action_id: str | None
    reviewer_id: str
    decision: ApprovalDecision
    reason: str | None
    created_at: datetime
