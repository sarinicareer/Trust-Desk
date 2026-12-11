
import uuid

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.enums import ApprovalDecision, DraftReplyStatus
from app.features.approvals.model import Approval
from app.features.approvals.repository import (
    create_approval,
    get_approvals_by_draft,
)
from app.features.ai_assistant.draft.model import DraftReply
from app.features.approvals.schemas import (
    DraftApprovalRequest,
    DraftEditRequest,
)

from app.features.actions.model import ToolActionRequest
from app.core.enums import ToolActionStatus
from app.features.approvals.schemas import ActionApprovalRequest

def review_draft(
    db: Session,
    draft_id: str,
    request: DraftApprovalRequest,
):
    try:
        draft = db.get(DraftReply, draft_id)

        if not draft:
            raise HTTPException(
                status_code=404,
                detail="Draft not found",
            )

        if draft.status == DraftReplyStatus.SENT:
            raise HTTPException(
                status_code=400,
                detail="A sent draft cannot be reviewed",
            )

        if draft.status not in (
            DraftReplyStatus.GENERATED,
            DraftReplyStatus.EDITED,
        ):
            raise HTTPException(
                status_code=400,
                detail="Draft cannot be reviewed in its current status",
            )

        approval = Approval(
            approval_id=f"approval_{uuid.uuid4().hex}",
            draft_id=draft_id,
            action_id=None,
            reviewer_id=request.reviewer_id,
            decision=request.decision,
            reason=request.reason,
        )

        create_approval(db, approval)

        if request.decision == ApprovalDecision.APPROVED:
            draft.status = DraftReplyStatus.APPROVED

        elif request.decision == ApprovalDecision.REJECTED:
            draft.status = DraftReplyStatus.REJECTED

        elif request.decision == ApprovalDecision.NEEDS_CHANGES:
            draft.status = DraftReplyStatus.EDITED

        db.commit()
        db.refresh(approval)

        return approval

    except Exception:
        db.rollback()
        raise



def review_tool_action(
    db: Session,
    action_id: str,
    request: ActionApprovalRequest,
):
    try:
        action = db.get(ToolActionRequest, action_id)

        if not action:
            raise HTTPException(
                status_code=404,
                detail="Tool action not found",
            )

        if action.status != ToolActionStatus.APPROVAL_REQUIRED:
            raise HTTPException(
                status_code=400,
                detail="Tool action is not waiting for approval",
            )

        if not action.requires_human_approval:
            raise HTTPException(
                status_code=400,
                detail="This action does not require human approval",
            )

        if request.decision not in (
            ApprovalDecision.APPROVED,
            ApprovalDecision.REJECTED,
        ):
            raise HTTPException(
                status_code=400,
                detail="Only approved or rejected decisions are allowed for tool actions",
            )

        approval = Approval(
            approval_id=f"approval_{uuid.uuid4().hex}",
            draft_id=None,
            action_id=action_id,
            reviewer_id=request.reviewer_id,
            decision=request.decision,
            reason=request.reason,
        )

        create_approval(db, approval)

        if request.decision == ApprovalDecision.APPROVED:
            action.status = ToolActionStatus.APPROVED
        else:
            action.status = ToolActionStatus.REJECTED

        db.commit()
        db.refresh(approval)

        return approval

    except Exception:
        db.rollback()
        raise

def edit_draft(
    db: Session,
    draft_id: str,
    request: DraftEditRequest,
):
    try:
        draft = db.get(DraftReply, draft_id)

        if not draft:
            raise HTTPException(
                status_code=404,
                detail="Draft not found",
            )

        if draft.status == DraftReplyStatus.SENT:
            raise HTTPException(
                status_code=400,
                detail="A sent draft cannot be edited",
            )

        draft.body = request.body
        draft.status = DraftReplyStatus.EDITED

        approval = Approval(
            approval_id=f"approval_{uuid.uuid4().hex}",
            draft_id=draft_id,
            action_id=None,
            reviewer_id=request.reviewer_id,
            decision=ApprovalDecision.NEEDS_CHANGES,
            reason=request.reason or "Draft edited by reviewer.",
        )

        create_approval(db, approval)

        db.commit()
        db.refresh(draft)
        db.refresh(approval)

        return {
            "draft": draft,
            "approval": approval,
        }

    except Exception:
        db.rollback()
        raise


def get_draft_approval_history(
    db: Session,
    draft_id: str,
):
    draft = db.get(DraftReply, draft_id)

    if not draft:
        raise HTTPException(
            status_code=404,
            detail="Draft not found",
        )

    return get_approvals_by_draft(db, draft_id)
