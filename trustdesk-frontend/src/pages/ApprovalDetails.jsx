
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle,
  XCircle,
  Edit,
  History,
} from "lucide-react";

import api from "../api/axios";
import { reviewDraft, editDraft } from "../api/tickets";
import { useAuth } from "../context/AuthContext";

import "./ApprovalDetails.css";

function ApprovalDetails() {
  const { draftId } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();
  const role = user?.role;

  const isAgent = role === "support_agent";
  const isManager = role === "support_manager";

  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [reason, setReason] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editedBody, setEditedBody] = useState("");

  // Approval history states
  const [approvalHistory, setApprovalHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Fetch draft details
  const fetchDraft = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/drafts", {
        params: {
          status: "pending",
        },
      });

      let selectedDraft = response.data.drafts?.find(
        (item) => item.draft_id === draftId
      );

      // Also look in approved and rejected drafts.
      if (!selectedDraft) {
        const [approvedResponse, rejectedResponse] =
          await Promise.all([
            api.get("/drafts", {
              params: { status: "approved" },
            }),
            api.get("/drafts", {
              params: { status: "rejected" },
            }),
          ]);

        const otherDrafts = [
          ...(approvedResponse.data.drafts || []),
          ...(rejectedResponse.data.drafts || []),
        ];

        selectedDraft = otherDrafts.find(
          (item) => item.draft_id === draftId
        );
      }

      if (!selectedDraft) {
        setDraft(null);
        setError("Draft not found.");
        return;
      }

      setDraft(selectedDraft);
      setEditedBody(selectedDraft.body || "");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load draft."
      );
    } finally {
      setLoading(false);
    }
  }, [draftId]);

  // Fetch approval history
  const fetchApprovalHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await api.get(
        `/drafts/${draftId}/history`
      );

      setApprovalHistory(response.data || []);
    } catch (err) {
      setHistoryError(
        err.response?.data?.detail ||
          "Failed to load approval history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [draftId]);

  useEffect(() => {
    fetchDraft();
    fetchApprovalHistory();
  }, [fetchDraft, fetchApprovalHistory]);

  // Review draft
  const handleReview = async (decision) => {
    try {
      setSaving(true);
      setError("");

      await reviewDraft(draftId, {
        decision,
        reason: reason.trim() || null,
      });

      alert(`Draft ${decision} successfully.`);

      await fetchDraft();
      await fetchApprovalHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Review failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit draft
  const handleEdit = async () => {
    if (!editedBody.trim()) {
      setError("Draft response cannot be empty.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await editDraft(draftId, {
        body: editedBody,
        reason: reason.trim() || null,
      });

      alert("Draft updated successfully.");

      setEditMode(false);

      await fetchDraft();
      await fetchApprovalHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update draft."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="approval-details-page">
        Loading draft...
      </div>
    );
  }

  if (error && !draft) {
    return (
      <div className="approval-details-page">
        <p className="approval-error">{error}</p>

        <button onClick={() => navigate("/approvals")}>
          Back to Approvals
        </button>
      </div>
    );
  }

  if (!draft) return null;

  const canEdit =
    isAgent &&
    ["generated", "edited"].includes(
      String(draft.status).toLowerCase()
    );

  const canReview =
    isManager &&
    ["generated", "edited"].includes(
      String(draft.status).toLowerCase()
    );

  return (
    <div className="approval-details-page">

      {/* Header */}
      <div className="approval-details-header">
        <div>
          <button
            className="approval-back-button"
            onClick={() => navigate("/approvals")}
          >
            <ArrowLeft size={17} />
            Back to Approvals
          </button>

          <h1>Draft Details</h1>

          <p>
            View the AI-generated customer response and its review status.
          </p>
        </div>

        <button
          className="approval-refresh-button"
          onClick={() => {
            fetchDraft();
            fetchApprovalHistory();
          }}
          disabled={loading || historyLoading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="approval-error">{error}</p>
      )}

      {/* Draft Information */}
      <div className="approval-meta-grid">
        <div className="approval-meta-card">
          <span>Draft ID</span>
          <strong>{draft.draft_id}</strong>
        </div>

        <div className="approval-meta-card">
          <span>Ticket ID</span>
          <strong>{draft.ticket_id}</strong>
        </div>

        <div className="approval-meta-card">
          <span>Status</span>
          <strong>{draft.status}</strong>
        </div>

        <div className="approval-meta-card">
          <span>Created At</span>
          <strong>
            {draft.created_at
              ? new Date(draft.created_at).toLocaleString()
              : "-"}
          </strong>
        </div>
      </div>

      {/* Generated Response */}
      <section className="approval-content-card">
        <div className="approval-section-heading">
          <h2>Generated Customer Response</h2>

          {canEdit && (
            <button
              className="approval-edit-button"
              onClick={() => {
                setEditMode(!editMode);
                setEditedBody(draft.body || "");
              }}
              disabled={saving}
            >
              <Edit size={15} />
              {editMode ? "Cancel Edit" : "Edit Draft"}
            </button>
          )}
        </div>

        {editMode ? (
          <>
            <textarea
              className="approval-edit-textarea"
              value={editedBody}
              onChange={(e) =>
                setEditedBody(e.target.value)
              }
              rows={10}
            />

            <button
              className="approval-save-button"
              onClick={handleEdit}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </>
        ) : (
          <div className="approval-draft-body">
            {draft.body}
          </div>
        )}
      </section>

      {/* Knowledge Base Citations */}
      <section className="approval-content-card">
        <h2>Knowledge Base Citations</h2>

        {draft.citations?.length > 0 ? (
          <ul className="approval-citation-list">
            {draft.citations.map((citation, index) => (
              <li key={index}>
                {typeof citation === "string"
                  ? citation
                  : citation.title ||
                    citation.doc_id ||
                    JSON.stringify(citation)}
              </li>
            ))}
          </ul>
        ) : (
          <p>No citations available for this draft.</p>
        )}
      </section>

      {/* Approval History */}
      <section className="approval-content-card">
        <div className="approval-section-heading">
          <h2>
            <History
              size={19}
              style={{
                verticalAlign: "middle",
                marginRight: "8px",
              }}
            />
            Approval History
          </h2>
        </div>

        {historyLoading ? (
          <p>Loading approval history...</p>
        ) : historyError ? (
          <p className="approval-error">
            {historyError}
          </p>
        ) : approvalHistory.length === 0 ? (
          <p>No approval history available yet.</p>
        ) : (
          <div className="approval-history-list">
            {approvalHistory.map((item) => (
              <div
                className="approval-history-item"
                key={item.approval_id}
              >
                <div className="approval-history-header">
                  <strong>
                    {String(item.decision).replaceAll("_", " ")}
                  </strong>

                  <span>
                    {item.created_at
                      ? new Date(
                          item.created_at
                        ).toLocaleString()
                      : "-"}
                  </span>
                </div>

                <p>
                <strong>Reviewed By:</strong>{" "}
                {item.reviewer_name || item.reviewer_id}
                </p>

                <p>
                  <strong>Comments:</strong>{" "}
                  {item.reason || "No comments provided"}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Manager Review Comments */}
      {canReview && (
        <section className="approval-content-card">
          <h2>Review Comments</h2>

          <textarea
            className="approval-reason-textarea"
            placeholder="Enter your review comments (optional)..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
          />
        </section>
      )}

      {/* Approve / Reject */}
      {canReview && !editMode && (
        <div className="approval-actions">
          <button
            className="approval-approve-button"
            onClick={() => handleReview("approved")}
            disabled={saving}
          >
            <CheckCircle size={17} />
            {saving ? "Processing..." : "Approve Draft"}
          </button>

          <button
            className="approval-reject-button"
            onClick={() => handleReview("rejected")}
            disabled={saving}
          >
            <XCircle size={17} />
            Reject Draft
          </button>
        </div>
      )}

      {/* View-only message */}
      {!canEdit && !canReview && (
        <p className="approval-readonly-message">
          You have view-only access to this draft.
        </p>
      )}

    </div>
  );
}

export default ApprovalDetails;
