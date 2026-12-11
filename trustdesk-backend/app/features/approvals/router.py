
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db

from app.features.approvals.schemas import (
    ActionApprovalRequest,
    DraftApprovalRequest,
    DraftEditRequest,
    ApprovalResponse,
)

from app.features.approvals.service import (
    review_draft,
    edit_draft,
    get_draft_approval_history,
    review_tool_action,
)

from app.features.customers.model import User
from app.auth.dependencies import require_access


router = APIRouter(
    prefix="/drafts",
    tags=["Draft Approvals"],
)


# Review draft - Support manager or admin
@router.post(
    "/{draft_id}/review",
    response_model=ApprovalResponse,
)
def review_draft_endpoint(
    draft_id: str,
    request: DraftApprovalRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_access("support_manager", "admin")
    ),
):
    return review_draft(db, draft_id, request)


# Edit draft - Support manager or admin
@router.put("/{draft_id}/edit")
def edit_draft_endpoint(
    draft_id: str,
    request: DraftEditRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_access("support_manager", "admin")
    ),
):
    return edit_draft(db, draft_id, request)


# View approval history - All employees
@router.get(
    "/{draft_id}/history",
    response_model=list[ApprovalResponse],
)
def get_draft_history_endpoint(
    draft_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_access(
            "support_agent",
            "support_manager",
            "admin",
        )
    ),
):
    return get_draft_approval_history(db, draft_id)


# Review tool action - Support manager or admin
@router.post(
    "/actions/{action_id}/review",
    response_model=ApprovalResponse,
)
def review_tool_action_endpoint(
    action_id: str,
    request: ActionApprovalRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_access("support_manager", "admin")
    ),
):
    return review_tool_action(db, action_id, request)
