
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  RefreshCw,
  Brain,
  LoaderCircle,
  FileText,
  Sparkles,
  AlertTriangle,
  BookOpen,
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  User,
  Mail,
  ShieldCheck,
  ShieldAlert,
  MapPin,
  Package,
  CreditCard,
  Truck,
  CalendarDays,
  Tag,
  X,
} from "lucide-react";

import {
  getTicketById,
  getTicketContext,
  generateTriage,
  generateDraft,
} from "../api/tickets";

import {
  getAgentRuns,
  getAgentRunById,
} from "../api/agentRuns";

import "./AgentTicketDetails.css";

function AgentTicketDetails() {
  const { ticketId } = useParams();
  const navigate = useNavigate();

  // Ticket states
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Customer and order context states
  const [ticketContext, setTicketContext] = useState(null);
  const [contextLoading, setContextLoading] = useState(false);
  const [contextError, setContextError] = useState("");
  const [showContextModal, setShowContextModal] = useState(false);

  // Triage states
  const [triage, setTriage] = useState(null);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageError, setTriageError] = useState("");

  // Draft states
  const [draft, setDraft] = useState(null);
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftError, setDraftError] = useState("");

  // Agent run trace states
  const [agentRuns, setAgentRuns] = useState([]);
  const [agentRunsLoading, setAgentRunsLoading] = useState(false);
  const [agentRunsError, setAgentRunsError] = useState("");

  const [expandedRunId, setExpandedRunId] = useState(null);
  const [runDetails, setRunDetails] = useState({});
  const [runDetailLoading, setRunDetailLoading] = useState(false);
  const [runDetailError, setRunDetailError] = useState("");

  // Fetch ticket details
  const fetchTicket = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTicketById(ticketId);
      setTicket(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load ticket details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch customer and order context
  const fetchTicketContext = async () => {
    try {
      setContextLoading(true);
      setContextError("");

      const data = await getTicketContext(ticketId);
      setTicketContext(data);
    } catch (err) {
      setTicketContext(null);

      setContextError(
        err.response?.data?.detail ||
          "Failed to load customer and order context."
      );
    } finally {
      setContextLoading(false);
    }
  };

  // Fetch agent runs for this ticket
  const fetchAgentRuns = async () => {
    try {
      setAgentRunsLoading(true);
      setAgentRunsError("");

      const data = await getAgentRuns({
        ticket_id: ticketId,
        skip: 0,
        limit: 100,
      });

      setAgentRuns(data.runs || []);
    } catch (err) {
      setAgentRunsError(
        err.response?.data?.detail ||
          "Failed to load agent run traces."
      );
    } finally {
      setAgentRunsLoading(false);
    }
  };

  // Load all ticket information when ticket ID changes
  useEffect(() => {
    setTicket(null);
    setTicketContext(null);
    setContextError("");
    setShowContextModal(false);

    setAgentRuns([]);
    setRunDetails({});
    setExpandedRunId(null);

    setTriage(null);
    setDraft(null);

    fetchTicket();
    fetchTicketContext();
    fetchAgentRuns();
  }, [ticketId]);

  // Close modal with Escape key
  useEffect(() => {
    if (!showContextModal) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowContextModal(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showContextModal]);

  // Generate AI Triage
  const handleGenerateTriage = async () => {
    try {
      setTriageLoading(true);
      setTriageError("");
      setTriage(null);
      setDraft(null);

      const result = await generateTriage(ticketId);

      setTriage(result);

      await fetchAgentRuns();
    } catch (err) {
      setTriageError(
        err.response?.data?.detail ||
          "Failed to generate triage."
      );
    } finally {
      setTriageLoading(false);
    }
  };

  // Generate AI Draft
  const handleGenerateDraft = async () => {
    try {
      setDraftLoading(true);
      setDraftError("");
      setDraft(null);

      const result = await generateDraft(ticketId);

      setDraft(result);

      await fetchAgentRuns();
    } catch (err) {
      setDraftError(
        err.response?.data?.detail ||
          "Failed to generate draft."
      );
    } finally {
      setDraftLoading(false);
    }
  };

  // View individual agent run details
  const handleViewRunDetails = async (runId) => {
    if (expandedRunId === runId) {
      setExpandedRunId(null);
      setRunDetailError("");
      return;
    }

    setExpandedRunId(runId);
    setRunDetailError("");

    if (runDetails[runId]) {
      return;
    }

    try {
      setRunDetailLoading(true);

      const data = await getAgentRunById(runId);

      setRunDetails((previous) => ({
        ...previous,
        [runId]: data,
      }));
    } catch (err) {
      setRunDetailError(
        err.response?.data?.detail ||
          "Failed to load run details."
      );
    } finally {
      setRunDetailLoading(false);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString();
  };

  // Format currency
  const formatCurrency = (amount, currency = "INR") => {
    if (amount === null || amount === undefined) {
      return "—";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount / 100);
  };

  // Format enum values
  const formatLabel = (value) => {
    if (!value) return "—";

    return String(value)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatRunType = (runType) => {
    if (!runType) return "Unknown";

    return runType.replaceAll("_", " ");
  };

  const formatJson = (value) => {
    if (value === null || value === undefined) {
      return "No data available.";
    }

    return JSON.stringify(value, null, 2);
  };

  // Loading state
  if (loading) {
    return (
      <div className="agent-ticket-loading">
        Loading ticket...
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="agent-ticket-error">
        <p>{error}</p>

        <button onClick={() => navigate("/tickets")}>
          Back to Tickets
        </button>
      </div>
    );
  }

  if (!ticket) return null;

  const customer = ticketContext?.customer;
  const orders = ticketContext?.orders || [];

  return (
    <div className="agent-ticket-details">

      {/* Back Button */}
      <button
        className="agent-back-button"
        onClick={() => navigate("/tickets")}
      >
        <ArrowLeft size={16} />
        Back to Tickets
      </button>

      {/* Ticket Header */}
      <div className="agent-ticket-header">
        <div>
          <p className="agent-ticket-id">
            {ticket.ticket_id}
          </p>

          <h1>{ticket.subject}</h1>

          <p className="agent-ticket-subtitle">
            Customer: {ticket.customer_id}
          </p>
        </div>

        <div className="agent-ticket-header-actions">

          <button
            className="agent-context-open-button"
            onClick={() => setShowContextModal(true)}
          >
            <User size={16} />
            View Customer & Orders
          </button>

          <button
            className="agent-refresh-button"
            onClick={() => {
              fetchTicket();
              fetchTicketContext();
              fetchAgentRuns();
            }}
          >
            <RefreshCw size={15} />
            Refresh
          </button>

        </div>
      </div>

      {/* CUSTOMER AND ORDER CONTEXT MODAL */}
      {showContextModal && (
        <div
          className="agent-context-modal-overlay"
          onClick={() => setShowContextModal(false)}
        >
          <div
            className="agent-context-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="agent-context-modal-title"
            onClick={(event) => event.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="agent-context-modal-header">
              <div>
                <h2 id="agent-context-modal-title">
                  <User size={21} />
                  Customer & Order Context
                </h2>

                <p>
                  Customer profile and associated order information.
                </p>
              </div>

              <div className="agent-context-modal-actions">

                <button
                  className="agent-context-modal-refresh"
                  onClick={fetchTicketContext}
                  disabled={contextLoading}
                  title="Refresh customer context"
                >
                  <RefreshCw
                    size={16}
                    className={
                      contextLoading ? "agent-spinning" : ""
                    }
                  />
                </button>

                <button
                  className="agent-context-modal-close"
                  onClick={() => setShowContextModal(false)}
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>

              </div>
            </div>

            {/* Modal Body */}
            <div className="agent-context-modal-body">

              {contextLoading ? (
                <div className="agent-context-message">
                  <LoaderCircle
                    size={22}
                    className="agent-spinning"
                  />
                  Loading customer and order information...
                </div>
              ) : contextError ? (
                <div className="agent-context-error">
                  <AlertTriangle size={18} />
                  {contextError}

                  <button
                    className="agent-context-retry-button"
                    onClick={fetchTicketContext}
                  >
                    Try Again
                  </button>
                </div>
              ) : customer ? (
                <>

                  {/* Customer Profile */}
                  <div className="agent-customer-profile">

                    <div className="agent-customer-profile-header">
                      <div className="agent-customer-avatar">
                        <User size={24} />
                      </div>

                      <div className="agent-customer-name">
                        <h4>{customer.name}</h4>
                        <span>{customer.customer_id}</span>
                      </div>

                      <div className="agent-customer-badges">
                        <span
                          className={`agent-customer-tier ${String(
                            customer.tier
                          ).toLowerCase()}`}
                        >
                          {formatLabel(customer.tier)}
                        </span>

                        <span
                          className={`agent-verification-badge ${
                            customer.verified
                              ? "verified"
                              : "unverified"
                          }`}
                        >
                          {customer.verified ? (
                            <ShieldCheck size={14} />
                          ) : (
                            <ShieldAlert size={14} />
                          )}

                          {customer.verified
                            ? "Verified"
                            : "Not Verified"}
                        </span>

                        <span
                          className={`agent-account-status ${
                            customer.is_active
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          {customer.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </div>
                    </div>

                    <div className="agent-customer-info-grid">

                      <div className="agent-context-info">
                        <span>
                          <Mail size={15} />
                          Email
                        </span>
                        <strong>{customer.email || "—"}</strong>
                      </div>

                      <div className="agent-context-info">
                        <span>
                          <MapPin size={15} />
                          Country
                        </span>
                        <strong>{customer.country || "—"}</strong>
                      </div>

                      <div className="agent-context-info">
                        <span>
                          <CalendarDays size={15} />
                          Customer Since
                        </span>
                        <strong>
                          {formatDate(customer.created_at)}
                        </strong>
                      </div>

                      <div className="agent-context-info">
                        <span>
                          <Tag size={15} />
                          Customer Tier
                        </span>
                        <strong>
                          {formatLabel(customer.tier)}
                        </strong>
                      </div>

                    </div>

                    {/* Customer Tags */}
                    {customer.tags?.length > 0 && (
                      <div className="agent-customer-tags">
                        <span>Customer Tags</span>

                        <div>
                          {customer.tags.map((tag) => (
                            <span
                              key={tag}
                              className="agent-customer-tag"
                            >
                              {formatLabel(tag)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Customer Orders */}
                  <div className="agent-orders-section">

                    <div className="agent-orders-heading">
                      <div>
                        <h4>
                          <Package size={18} />
                          Customer Orders
                        </h4>

                        <p>
                          {orders.length} order
                          {orders.length !== 1 ? "s" : ""} found
                        </p>
                      </div>
                    </div>

                    {orders.length === 0 ? (
                      <div className="agent-context-empty">
                        <Package size={28} />
                        <strong>No orders found</strong>
                        <p>
                          This customer has no associated orders.
                        </p>
                      </div>
                    ) : (
                      <div className="agent-orders-list">

                        {orders.map((order) => {
                          const isTicketOrder =
                            order.order_id === ticket.order_id;

                          return (
                            <div
                              className={`agent-order-card ${
                                isTicketOrder
                                  ? "agent-order-linked"
                                  : ""
                              }`}
                              key={order.order_id}
                            >

                              {/* Order Header */}
                              <div className="agent-order-header">

                                <div className="agent-order-title">
                                  <div className="agent-order-icon">
                                    <Package size={20} />
                                  </div>

                                  <div>
                                    <strong>{order.order_id}</strong>

                                    <span>
                                      Placed {formatDate(order.placed_at)}
                                    </span>
                                  </div>
                                </div>

                                <div className="agent-order-badges">

                                  {isTicketOrder && (
                                    <span className="agent-linked-order-badge">
                                      Linked to Ticket
                                    </span>
                                  )}

                                  <span
                                    className={`agent-order-status ${String(
                                      order.status
                                    ).toLowerCase()}`}
                                  >
                                    {formatLabel(order.status)}
                                  </span>

                                </div>
                              </div>

                              {/* Order Information */}
                              <div className="agent-order-info-grid">

                                <div className="agent-context-info">
                                  <span>
                                    <CreditCard size={15} />
                                    Payment
                                  </span>

                                  <strong>
                                    {formatLabel(order.payment_status)}
                                  </strong>
                                </div>

                                <div className="agent-context-info">
                                  <span>
                                    <CalendarDays size={15} />
                                    Delivered At
                                  </span>

                                  <strong>
                                    {formatDate(order.delivered_at)}
                                  </strong>
                                </div>

                                <div className="agent-context-info">
                                  <span>
                                    <Truck size={15} />
                                    Tracking Number
                                  </span>

                                  <strong>
                                    {order.tracking_number || "—"}
                                  </strong>
                                </div>

                                <div className="agent-context-info">
                                  <span>
                                    <Package size={15} />
                                    Order Total
                                  </span>

                                  <strong>
                                    {formatCurrency(
                                      order.total,
                                      order.currency
                                    )}
                                  </strong>
                                </div>

                              </div>

                              {/* Order Items */}
                              <div className="agent-order-items">

                                <h5>Order Items</h5>

                                {order.items?.length > 0 ? (
                                  <div className="agent-order-items-list">

                                    {order.items.map((item, index) => (
                                      <div
                                        className="agent-order-product"
                                        key={`${item.sku}-${index}`}
                                      >

                                        <div className="agent-product-icon">
                                          <Package size={18} />
                                        </div>

                                        <div className="agent-product-details">
                                          <strong>{item.name}</strong>

                                          <span>
                                            SKU: {item.sku}
                                          </span>

                                          <span>
                                            Category: {formatLabel(item.category)}
                                          </span>
                                        </div>

                                        <div className="agent-product-meta">
                                          <strong>
                                            Qty: {item.quantity}
                                          </strong>

                                          <span
                                            className={
                                              item.final_sale
                                                ? "agent-final-sale"
                                                : "agent-returnable"
                                            }
                                          >
                                            {item.final_sale
                                              ? "Final Sale"
                                              : "Returnable Item"}
                                          </span>
                                        </div>

                                      </div>
                                    ))}

                                  </div>
                                ) : (
                                  <p>No item details available.</p>
                                )}

                              </div>

                              {/* Return Eligibility */}
                              <div className="agent-order-return">

                                <div>
                                  <CalendarDays size={17} />

                                  <div>
                                    <span>Return Eligible Until</span>

                                    <strong>
                                      {formatDate(
                                        order.eligible_return_until
                                      )}
                                    </strong>
                                  </div>
                                </div>

                                <span
                                  className={
                                    order.eligible_return_until &&
                                    new Date(order.eligible_return_until) >=
                                      new Date()
                                      ? "agent-return-date-active"
                                      : "agent-return-date-expired"
                                  }
                                >
                                  {order.eligible_return_until &&
                                  new Date(order.eligible_return_until) >=
                                    new Date()
                                    ? "Within Return Date"
                                    : "Return Date Passed"}
                                </span>

                              </div>

                            </div>
                          );
                        })}

                      </div>
                    )}

                  </div>
                </>
              ) : (
                <div className="agent-context-empty">
                  <User size={28} />
                  <strong>Customer information unavailable</strong>
                  <p>
                    No customer context was returned for this ticket.
                  </p>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="agent-context-modal-footer">
              <span>
                Ticket: <strong>{ticket.ticket_id}</strong>
              </span>

              <button
                onClick={() => setShowContextModal(false)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* AI TRIAGE */}
      <section className="agent-triage-card">

        <div className="agent-triage-header">
          <div>
            <h3>
              <Brain size={20} />
              AI Ticket Triage
            </h3>

            <p>
              Analyze this ticket using the AI assistant.
            </p>
          </div>

          <button
            onClick={handleGenerateTriage}
            disabled={triageLoading}
            className="agent-triage-button"
          >
            {triageLoading ? (
              <>
                <LoaderCircle size={16} />
                Analyzing...
              </>
            ) : (
              <>
                <Brain size={16} />
                Generate Triage
              </>
            )}
          </button>
        </div>

        {triageError && (
          <p className="agent-triage-error">
            {triageError}
          </p>
        )}

        {triage && (
          <div className="agent-triage-results">

            <div className="agent-triage-result">
              <span>Category</span>
              <strong>{triage.category}</strong>
            </div>

            <div className="agent-triage-result">
              <span>Priority</span>
              <strong>{triage.priority}</strong>
            </div>

            <div className="agent-triage-result">
              <span>Sentiment</span>
              <strong>{triage.sentiment}</strong>
            </div>

            <div className="agent-triage-result">
              <span>Escalation</span>
              <strong>
                {triage.escalation_decision
                  ? "Required"
                  : "Not Required"}
              </strong>
            </div>

            <div className="agent-triage-reason">
              <span>Reason Summary</span>
              <p>{triage.reason_summary}</p>
            </div>

            <div className="agent-triage-reason">
              <span>Triage Run ID</span>
              <p>{triage.run_id}</p>
            </div>

          </div>
        )}
      </section>

      {/* AI DRAFT GENERATION */}
      <section className="agent-draft-card">

        <div className="agent-draft-header">
          <div>
            <h3>
              <FileText size={20} />
              AI Draft Reply
            </h3>

            <p>
              Generate a customer response using the knowledge base.
            </p>
          </div>

          <button
            className="agent-draft-button"
            onClick={handleGenerateDraft}
            disabled={draftLoading || triageLoading}
          >
            {draftLoading ? (
              <>
                <LoaderCircle size={16} />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Draft
              </>
            )}
          </button>
        </div>

        {!triage && (
          <p className="agent-draft-hint">
            <AlertTriangle size={16} />
            Complete AI triage before generating a draft.
          </p>
        )}

        {draftError && (
          <p className="agent-draft-error">
            {draftError}
          </p>
        )}

        {draft && (
          <div className="agent-draft-results">

            <div className="agent-draft-meta">
              <span>
                Draft ID: <strong>{draft.draft_id}</strong>
              </span>

              <span>
                Status: <strong>{draft.status}</strong>
              </span>

              <span>
                Created: <strong>{formatDate(draft.created_at)}</strong>
              </span>
            </div>

            <div className="agent-draft-body">
              <h4>Generated Customer Reply</h4>
              <p>{draft.body}</p>
            </div>

            <div className="agent-draft-section">
              <h4>
                <BookOpen size={17} />
                Knowledge Base Citations
              </h4>

              {draft.citations?.length > 0 ? (
                <ul>
                  {draft.citations.map((citation) => (
                    <li key={citation.doc_id}>
                      <strong>{citation.title}</strong>
                      <span> ({citation.doc_id})</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No knowledge-base citations available.</p>
              )}
            </div>

            <div className="agent-draft-section">
              <h4>
                <Brain size={17} />
                Recommended Actions
              </h4>

              {draft.recommended_actions?.length > 0 ? (
                <div className="agent-recommended-actions">
                  {draft.recommended_actions.map((action) => (
                    <div
                      className="agent-recommended-action"
                      key={action.action_id}
                    >
                      <strong>{action.tool_name}</strong>

                      <p>{action.reason}</p>

                      <span>
                        Status: {action.status}
                      </span>

                      <span>
                        {action.requires_human_approval
                          ? "Human approval required"
                          : "No human approval required"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No actions recommended.</p>
              )}
            </div>

            {draft.escalation_required && (
              <div className="agent-draft-escalation">
                <AlertTriangle size={18} />

                <div>
                  <strong>Human Escalation Required</strong>

                  <p>
                    {draft.escalation_reason ||
                      "This ticket requires human review."}
                  </p>
                </div>
              </div>
            )}

            <div className="agent-draft-run">
              <span>Agent Run ID:</span>
              <strong>{draft.run_id}</strong>
            </div>

            <p className="agent-draft-approval-note">
              This draft has not been sent to the customer.
              It must be reviewed and approved before sending.
            </p>

          </div>
        )}
      </section>

      {/* AGENT RUN TRACE */}
      <section className="agent-runs-card">

        <div className="agent-runs-header">
          <div>
            <h3>
              <Activity size={20} />
              Agent Run Trace
            </h3>

            <p>
              View AI execution history for this ticket.
            </p>
          </div>

          <button
            className="agent-refresh-button"
            onClick={fetchAgentRuns}
            disabled={agentRunsLoading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {agentRunsLoading ? (
          <p className="agent-runs-message">
            Loading agent runs...
          </p>
        ) : agentRunsError ? (
          <p className="agent-runs-error">
            {agentRunsError}
          </p>
        ) : agentRuns.length === 0 ? (
          <div className="agent-runs-empty">
            <Activity size={30} />

            <strong>No agent runs yet</strong>

            <p>
              Generate AI triage or a draft to see execution
              traces here.
            </p>
          </div>
        ) : (
          <>
            <div className="agent-runs-summary">
              <span>
                Total AI runs:{" "}
                <strong>{agentRuns.length}</strong>
              </span>

              <span>
                Ticket: <strong>{ticketId}</strong>
              </span>
            </div>

            <div className="agent-runs-list">
              {agentRuns.map((run) => {
                const isExpanded =
                  expandedRunId === run.run_id;

                const details = runDetails[run.run_id];

                return (
                  <div
                    className="agent-run-item"
                    key={run.run_id}
                  >
                    <div className="agent-run-main">

                      <div className="agent-run-icon">
                        <Activity size={18} />
                      </div>

                      <div className="agent-run-info">
                        <strong>
                          {formatRunType(run.run_type)}
                        </strong>

                        <span>
                          Run ID: {run.run_id}
                        </span>

                        <span>
                          <Clock size={13} />
                          {formatDate(run.created_at)}
                        </span>
                      </div>

                      <div className="agent-run-meta">
                        <span
                          className={`agent-run-status ${String(
                            run.status
                          ).toLowerCase()}`}
                        >
                          {run.status}
                        </span>

                        <span>
                          {run.latency_ms != null
                            ? `${run.latency_ms} ms`
                            : "Latency unavailable"}
                        </span>
                      </div>

                      <button
                        className="agent-run-view-button"
                        onClick={() =>
                          handleViewRunDetails(run.run_id)
                        }
                        disabled={
                          runDetailLoading &&
                          isExpanded &&
                          !details
                        }
                      >
                        {isExpanded ? (
                          <>
                            Hide Details
                            <ChevronUp size={16} />
                          </>
                        ) : (
                          <>
                            View Details
                            <ChevronDown size={16} />
                          </>
                        )}
                      </button>

                    </div>

                    {isExpanded && (
                      <div className="agent-run-details">

                        {runDetailLoading && !details ? (
                          <p>Loading run details...</p>
                        ) : runDetailError && !details ? (
                          <p className="agent-runs-error">
                            {runDetailError}
                          </p>
                        ) : details ? (
                          <>
                            <div className="agent-run-detail-grid">

                              <div>
                                <span>Model Provider</span>
                                <strong>
                                  {details.model_provider || "—"}
                                </strong>
                              </div>

                              <div>
                                <span>Model Name</span>
                                <strong>
                                  {details.model_name || "—"}
                                </strong>
                              </div>

                              <div>
                                <span>Prompt Version</span>
                                <strong>
                                  {details.prompt_version || "—"}
                                </strong>
                              </div>

                              <div>
                                <span>Latency</span>
                                <strong>
                                  {details.latency_ms != null
                                    ? `${details.latency_ms} ms`
                                    : "—"}
                                </strong>
                              </div>

                              <div>
                                <span>Cost Estimate</span>
                                <strong>
                                  {details.cost_estimate ?? "—"}
                                </strong>
                              </div>

                              <div>
                                <span>Run Status</span>
                                <strong>
                                  {details.status || "—"}
                                </strong>
                              </div>

                            </div>

                            <div className="agent-run-json-section">
                              <h4>Retrieved Documents</h4>
                              <pre>
                                {formatJson(details.retrieved_doc_ids)}
                              </pre>
                            </div>

                            <div className="agent-run-json-section">
                              <h4>Tool Calls</h4>
                              <pre>
                                {formatJson(details.tool_calls)}
                              </pre>
                            </div>

                            <div className="agent-run-json-section">
                              <h4>Guardrail Results</h4>
                              <pre>
                                {formatJson(details.guardrail_results)}
                              </pre>
                            </div>

                            <div className="agent-run-json-section">
                              <h4>Token Usage</h4>
                              <pre>
                                {formatJson(details.token_usage)}
                              </pre>
                            </div>

                          </>
                        ) : null}

                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* TICKET DETAILS */}
      <div className="agent-ticket-grid">

        <section className="agent-ticket-main-card">
          <h3>Ticket Description</h3>

          <p className="agent-ticket-body">
            {ticket.body ||
              ticket.description ||
              "No description available."}
          </p>
        </section>

        <section className="agent-ticket-info-card">
          <h3>Ticket Information</h3>

          <div className="agent-info-row">
            <span>Status</span>
            <strong>{ticket.status || "—"}</strong>
          </div>

          <div className="agent-info-row">
            <span>Priority</span>
            <strong>{ticket.priority || "—"}</strong>
          </div>

          <div className="agent-info-row">
            <span>Category</span>
            <strong>{ticket.category || "—"}</strong>
          </div>

          <div className="agent-info-row">
            <span>Channel</span>
            <strong>{ticket.channel || "—"}</strong>
          </div>

          <div className="agent-info-row">
            <span>Order ID</span>
            <strong>{ticket.order_id || "—"}</strong>
          </div>

          <div className="agent-info-row">
            <span>Created At</span>
            <strong>{formatDate(ticket.created_at)}</strong>
          </div>

          <div className="agent-info-row">
            <span>Updated At</span>
            <strong>{formatDate(ticket.updated_at)}</strong>
          </div>
        </section>

      </div>
    </div>
  );
}

export default AgentTicketDetails;
