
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
