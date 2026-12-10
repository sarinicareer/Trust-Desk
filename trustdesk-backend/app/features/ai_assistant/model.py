from datetime import datetime
from typing import Any

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SqlEnum,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column
from app.core.enums import DraftReplyStatus
from app.core.enums import TicketCategory, TicketPriority, TicketSentiment, RunType, AgentRunStatus
from app.database.base import Base
from datetime import datetime
from app.core.enums import RunType


class DraftReply(Base):
    __tablename__ = "draft_replies"

    draft_id: Mapped[str] = mapped_column(String(100), primary_key=True)
    ticket_id: Mapped[str] = mapped_column(
        ForeignKey("tickets.ticket_id"), nullable=False, index=True
    )
    status: Mapped[DraftReplyStatus] = mapped_column(
        SqlEnum(
            DraftReplyStatus,
            name="draft_reply_status",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
    )

    body: Mapped[str] = mapped_column(Text, nullable=False)
    citations: Mapped[list[dict[str, Any]]] = mapped_column(
        JSON, nullable=False, default=list
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )


class TriageResult(Base):
    __tablename__ = "triage_results"

    triage_id: Mapped[str] = mapped_column(
        String(100),
        primary_key=True,
    )

    ticket_id: Mapped[str] = mapped_column(
        ForeignKey("tickets.ticket_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    category: Mapped[TicketCategory] = mapped_column(
        SqlEnum(
            TicketCategory,
            name="triage_category",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
    )

    priority: Mapped[TicketPriority] = mapped_column(
        SqlEnum(
            TicketPriority,
            name="triage_priority",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
    )

    sentiment: Mapped[TicketSentiment] = mapped_column(
        SqlEnum(
            TicketSentiment,
            name="triage_sentiment",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
    )

    escalation_decision: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
    )

    reason_summary: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
    )


class AgentRunTrace(Base):
    __tablename__ = "agent_runs"

    run_id: Mapped[str] = mapped_column(String(100), primary_key=True)
    ticket_id: Mapped[str | None] = mapped_column(
        ForeignKey("tickets.ticket_id"), nullable=True, index=True
    )
    run_type: Mapped[RunType] = mapped_column(
        SqlEnum(
            RunType,
            name="run_type",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False
    )
    status: Mapped[AgentRunStatus] = mapped_column(
        SqlEnum(
            AgentRunStatus,
            name="agent_run_status",
            native_enum=False,
            create_constraint=True,
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False
    )

    retrieved_doc_ids: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    tool_calls: Mapped[list] = mapped_column(JSON, nullable=False, default=list)
    guardrail_results: Mapped[dict[str, Any]] = mapped_column(
        JSON, nullable=False, default=dict
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    model_provider: Mapped[str | None] = mapped_column(String(100))
    model_name: Mapped[str | None] = mapped_column(String(200))
    prompt_version: Mapped[str | None] = mapped_column(String(100))
    latency_ms: Mapped[int | None] = mapped_column(Integer)
    token_usage: Mapped[dict[str, Any] | None] = mapped_column(JSON)
    cost_estimate: Mapped[float | None] = mapped_column()


class Feedback(Base):
    __tablename__ = "feedback"

    feedback_id: Mapped[str] = mapped_column(String(100), primary_key=True)
    ticket_id: Mapped[str | None] = mapped_column(
        ForeignKey("tickets.ticket_id"), nullable=True, index=True
    )
    draft_id: Mapped[str | None] = mapped_column(
        ForeignKey("draft_replies.draft_id"), nullable=True
    )
    rating: Mapped[int] = mapped_column(Integer, nullable=False)
    reason: Mapped[str | None] = mapped_column(Text)
    corrected_response: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
