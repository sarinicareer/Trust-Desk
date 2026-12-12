
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  RefreshCw,
  FileText,
  Send,
  Clock,
  CheckCircle,
  XCircle,
  List,
  Workflow,
  Play,
} from "lucide-react";

import api from "../api/axios";
import {
  getActions,
  reviewAction,
  executeAction,
} from "../api/actions";
import { sendApprovedDraft } from "../api/tickets";
import { useAuth } from "../context/AuthContext";

import "./Approvals.css";

function Approvals() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const role = user?.role;

  const [approvalType, setApprovalType] = useState("drafts");
  const [activeStatus, setActiveStatus] = useState("pending");

  const [drafts, setDrafts] = useState([]);
  const [actions, setActions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const canReview = role === "support_manager";

  const canExecute = [
    "support_agent",
    "support_manager",
    "admin",
  ].includes(role);

  const fetchApprovals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (approvalType === "drafts") {
        const response = await api.get("/drafts", {
          params: {
            status: activeStatus,
          },
        });

        setDrafts(response.data.drafts || []);
      } else {
        const response = await getActions();
        setActions(response.actions || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load approval requests."
      );
    } finally {
      setLoading(false);
    }
  }, [approvalType, activeStatus]);

  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleString();
  };

  const normalizeStatus = (status) =>
    String(status || "").toLowerCase();

  const getFilteredActions = () => {
    if (activeStatus === "all") return actions;

    return actions.filter((action) => {
      const status = normalizeStatus(action.status);

      if (activeStatus === "pending") {
        return status === "approval_required";
      }

      return status === activeStatus;
    });
  };

  const handleSendDraft = async (draftId) => {
    const confirmed = window.confirm(
      "Are you sure you want to send this approved draft?"
    );

    if (!confirmed) return;

    try {
      setProcessingId(draftId);
      setError("");

      await sendApprovedDraft(draftId);

      alert("Draft marked as sent successfully.");

      await fetchApprovals();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to send draft."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReviewAction = async (action, decision) => {
    const reason = window.prompt(
      `Enter reason for ${
        decision === "approved" ? "approval" : "rejection"
      }:`
    );

    if (reason === null) return;

    if (!reason.trim()) {
      alert("Please provide a reason.");
      return;
    }

    try {
      setProcessingId(action.action_id);
      setError("");

      await reviewAction(action.action_id, {
        decision,
        reason: reason.trim(),
      });

      alert(`Tool action ${decision} successfully.`);

      await fetchApprovals();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to review tool action."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleExecuteAction = async (action) => {
    const confirmed = window.confirm(
      `Are you sure you want to execute ${action.tool_name}?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(action.action_id);
      setError("");

      await executeAction(action.action_id);

      alert("Tool action executed successfully.");

      await fetchApprovals();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to execute tool action."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const statusTabs = [
    { id: "pending", label: "Pending", icon: Clock },
    { id: "approved", label: "Approved", icon: CheckCircle },
    { id: "rejected", label: "Rejected", icon: XCircle },
    { id: "all", label: "All", icon: List },
  ];

  const mainTabs = [
    {
      id: "drafts",
      label: "Draft Approvals",
      icon: FileText,
    },
    {
      id: "actions",
      label: "Tool Action Approvals",
      icon: Workflow,
    },
  ];

  const filteredActions = getFilteredActions();

  const getStatusLabel = (status) =>
    String(status || "").replaceAll("_", " ");

  const getPageTitle = () => {
    if (approvalType === "drafts") {
      return "Draft Requests";
    }

    return "Tool Action Requests";
  };

  const currentCount =
    approvalType === "drafts"
      ? drafts.length
      : filteredActions.length;

  return (
    <div className="approvals-page">
      {/* Header */}
      <div className="approvals-header">
        <div>
          <h1>Approvals</h1>
          <p>
            Review AI-generated responses and recommended
            support actions.
          </p>
        </div>

        <button
          className="approvals-refresh-btn"
          onClick={fetchApprovals}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Approval Type Cards */}
      <div className="approvals-overview">
        <button
          className={`approvals-overview-card ${
            approvalType === "drafts" ? "selected" : ""
          }`}
          onClick={() => {
            setApprovalType("drafts");
            setActiveStatus("pending");
          }}
        >
          <div className="overview-icon draft-icon">
            <FileText size={23} />
          </div>

          <div>
            <h3>Draft Approvals</h3>
            <p>Review customer responses</p>
          </div>
        </button>

        <button
          className={`approvals-overview-card ${
            approvalType === "actions" ? "selected" : ""
          }`}
          onClick={() => {
            setApprovalType("actions");
            setActiveStatus("pending");
          }}
        >
          <div className="overview-icon action-icon">
            <Workflow size={23} />
          </div>

          <div>
            <h3>Tool Action Approvals</h3>
            <p>Review AI-recommended actions</p>
          </div>
        </button>
      </div>

      {/* Main Tabs */}
      <div className="approval-type-tabs">
        {mainTabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              className={`approval-type-tab ${
                approvalType === tab.id ? "active" : ""
              }`}
              onClick={() => {
                setApprovalType(tab.id);
                setActiveStatus("pending");
              }}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Status Filters */}
      <div className="approval-status-tabs">
        {statusTabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              className={`approval-status-tab ${
                activeStatus === tab.id ? "active" : ""
              }`}
              onClick={() => setActiveStatus(tab.id)}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="approvals-table-card">
        <div className="approvals-table-header">
          <div>
            <h2>{getPageTitle()}</h2>
            <p>
              {approvalType === "drafts"
                ? "Customer response approval workflow"
                : "AI-recommended action approval workflow"}
            </p>
          </div>

          <span>{currentCount} requests</span>
        </div>

        {loading ? (
          <div className="approvals-message">
            Loading approval requests...
          </div>
        ) : error ? (
          <div className="approvals-error">{error}</div>
        ) : approvalType === "drafts" ? (
          drafts.length === 0 ? (
            <div className="approvals-empty">
              No {activeStatus} drafts found.
            </div>
          ) : (
            <div className="approvals-table-wrapper">
              <table className="approvals-table">
                <thead>
                  <tr>
                    <th>Draft ID</th>
                    <th>Ticket ID</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {drafts.map((draft) => (
                    <tr key={draft.draft_id}>
                      <td className="approval-draft-id">
                        {draft.draft_id}
                      </td>

                      <td>{draft.ticket_id}</td>

                      <td>
                        <span
                          className={`approval-status ${
                            normalizeStatus(draft.status)
                          }`}
                        >
                          {getStatusLabel(draft.status)}
                        </span>
                      </td>

                      <td>{formatDate(draft.created_at)}</td>

                      <td>
                        <div className="approval-actions">
                          <button
                            className="approval-view-btn"
                            onClick={() =>
                              navigate(
                                `/approvals/${draft.draft_id}`
                              )
                            }
                          >
                            <Eye size={15} />
                            View
                          </button>

                          {activeStatus === "approved" &&
                            role === "support_agent" && (
                              <button
                                className="approval-send-btn"
                                onClick={() =>
                                  handleSendDraft(draft.draft_id)
                                }
                                disabled={
                                  processingId === draft.draft_id
                                }
                              >
                                <Send size={15} />
                                {processingId === draft.draft_id
                                  ? "Sending..."
                                  : "Send"}
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : filteredActions.length === 0 ? (
          <div className="approvals-empty">
            No {activeStatus} tool actions found.
          </div>
        ) : (
          <div className="approvals-table-wrapper">
            <table className="approvals-table">
              <thead>
                <tr>
                  <th>Action ID</th>
                  <th>Ticket ID</th>
                  <th>Tool</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredActions.map((action) => {
                  const status = normalizeStatus(action.status);
                  const isProcessing =
                    processingId === action.action_id;

                  return (
                    <tr key={action.action_id}>
                      <td className="approval-draft-id">
                        {action.action_id}
                      </td>

                      <td>{action.ticket_id}</td>

                      <td>{action.tool_name || "-"}</td>

                      <td>
                        <span
                          className={`approval-risk ${
                            normalizeStatus(action.risk_level)
                          }`}
                        >
                          {action.risk_level}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`approval-status ${status}`}
                        >
                          {getStatusLabel(action.status)}
                        </span>
                      </td>

                      <td>{formatDate(action.created_at)}</td>

                      <td>
                        <div className="approval-actions">
                          {status === "approval_required" &&
                            canReview && (
                              <>
                                <button
                                  className="approval-approve-btn"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleReviewAction(
                                      action,
                                      "approved"
                                    )
                                  }
                                >
                                  <CheckCircle size={14} />
                                  Approve
                                </button>

                                <button
                                  className="approval-reject-btn"
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleReviewAction(
                                      action,
                                      "rejected"
                                    )
                                  }
                                >
                                  <XCircle size={14} />
                                  Reject
                                </button>
                              </>
                            )}

                          {canExecute &&
                            (status === "approved" ||
                              status === "requested") && (
                              <button
                                className="approval-execute-btn"
                                disabled={isProcessing}
                                onClick={() =>
                                  handleExecuteAction(action)
                                }
                              >
                                <Play size={14} />
                                Execute
                              </button>
                            )}

                          {isProcessing && (
                            <span className="approval-processing">
                              Processing...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Approvals;
