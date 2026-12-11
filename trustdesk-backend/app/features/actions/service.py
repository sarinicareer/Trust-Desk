
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.enums import ToolActionStatus
from app.features.actions.model import ToolActionRequest
from app.features.actions import repository


def request_tool_action(
    db: Session,
    request_data,
    commit: bool = True,
):
    # 1. Check whether the ticket exists
    ticket = repository.get_ticket_by_id(
        db,
        request_data.ticket_id,
    )

    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # 2. Check whether the tool exists in the catalog
    tool = repository.get_tool_by_name(
        db,
        request_data.tool_name,
    )

    if tool is None:
        raise HTTPException(
            status_code=404,
            detail="Tool action not found in catalog",
        )

    # 3. Check for an existing idempotency key
    existing_action = repository.get_action_by_idempotency_key(
        db,
        request_data.idempotency_key,
    )

    if existing_action:
        raise HTTPException(
            status_code=409,
            detail="An action with this idempotency key already exists",
        )

    # 4. Fetch the latest triage result
    triage = repository.get_latest_triage(
        db,
        request_data.ticket_id,
    )

    if triage is None:
        raise HTTPException(
            status_code=400,
            detail="Ticket must be triaged before requesting a tool action",
        )

    # 5. Validate tool against the ticket category
    ticket_category = triage.category.value

    if ticket_category not in tool.allowed_categories:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Tool '{tool.tool_name}' is not allowed "
                f"for ticket category '{ticket_category}'"
            ),
        )

    # 6. Validate required payload fields
    required_fields = [
        field
        for field in tool.required_fields
        if field != "idempotency_key"
    ]

    missing_fields = [
        field
        for field in required_fields
        if (
            field not in request_data.payload
            or request_data.payload[field] is None
            or (
                isinstance(request_data.payload[field], str)
                and not request_data.payload[field].strip()
            )
        )
    ]

    if missing_fields:
        raise HTTPException(
            status_code=422,
            detail={
                "message": "Missing required payload fields",
                "missing_fields": missing_fields,
            },
        )

    # 7. Determine initial action status
    action_status = (
        ToolActionStatus.APPROVAL_REQUIRED
        if tool.requires_human_approval
        else ToolActionStatus.REQUESTED
    )

    # 8. Create tool action request
    action = ToolActionRequest(
        action_id=f"action_{uuid4().hex}",
        ticket_id=request_data.ticket_id,
        tool_id=tool.tool_id,
        payload=request_data.payload,
        requires_human_approval=tool.requires_human_approval,
        risk_level=tool.risk_level,
        status=action_status,
        idempotency_key=request_data.idempotency_key,
    )

    try:
        repository.create_tool_action_request(db, action)

        if commit:
            db.commit()
        else:
            db.flush()

        db.refresh(action)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="An action with this idempotency key already exists",
        )

    except Exception:
        db.rollback()
        raise

    # 9. Return action details
    return {
        "action_id": action.action_id,
        "ticket_id": action.ticket_id,
        "tool_id": action.tool_id,
        "tool_name": tool.tool_name,
        "payload": action.payload,
        "requires_human_approval": action.requires_human_approval,
        "risk_level": action.risk_level,
        "status": action.status,
        "idempotency_key": action.idempotency_key,
        "created_at": action.created_at,
    }
