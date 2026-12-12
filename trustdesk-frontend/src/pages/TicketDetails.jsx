
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  Ticket,
  Calendar,
  Package,
  Clock,
  Tag,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getTicketById } from "../api/tickets";

import "./TicketDetails.css";

function TicketDetails() {
  const { ticketId } = useParams();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTicket = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTicketById(ticketId);
      setTicket(response);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to load ticket details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [ticketId]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const normalize = (value) =>
    String(value || "-")
      .toLowerCase()
      .replaceAll("_", " ");

  if (loading) {
    return (
      <div className="ticket-details-message">
        Loading ticket details...
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-details-message">
        <AlertCircle size={35} />

        <h3>Unable to load ticket</h3>

        <p>{error || "Ticket not found."}</p>

        <button
          type="button"
          className="refresh-tickets-button"
          onClick={fetchTicket}
        >
          <RefreshCw size={15} />
          Try Again
        </button>

        <Link to="/tickets" className="ticket-back-link">
          Back to My Tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="ticket-details-page">

      {/* Header */}
      <div className="ticket-details-header">
        <div>
          <Link to="/tickets" className="ticket-back-link">
            <ArrowLeft size={17} />
            Back to My Tickets
          </Link>

          <h1>Ticket Details</h1>

          <p>
            View information about your support request.
          </p>
        </div>

        <button
          type="button"
          className="refresh-tickets-button"
          onClick={fetchTicket}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Ticket Information */}
      <div className="ticket-details-card">

        <div className="ticket-details-title">
          <div>
            <span className="ticket-details-id">
              {ticket.ticket_id}
            </span>

            <h2>{ticket.subject}</h2>
          </div>

          <span
            className={`status-badge ${normalize(
              ticket.status
            ).replaceAll(" ", "-")}`}
          >
            {normalize(ticket.status)}
          </span>
        </div>

        {/* Description */}
        <div className="ticket-details-description">
          <h3>Description</h3>

          <p>
            {ticket.body ||
              ticket.description ||
              "No description available."}
          </p>
        </div>

        {/* Ticket Metadata */}
        <div className="ticket-details-grid">

          <div className="ticket-detail-item">
            <Tag size={18} />

            <div>
              <span>Category</span>
              <strong>{normalize(ticket.category)}</strong>
            </div>
          </div>

          <div className="ticket-detail-item">
            <AlertCircle size={18} />

            <div>
              <span>Priority</span>
              <strong>{normalize(ticket.priority)}</strong>
            </div>
          </div>

          <div className="ticket-detail-item">
            <Calendar size={18} />

            <div>
              <span>Created At</span>
              <strong>{formatDate(ticket.created_at)}</strong>
            </div>
          </div>

          <div className="ticket-detail-item">
            <Clock size={18} />

            <div>
              <span>Last Updated</span>
              <strong>{formatDate(ticket.updated_at)}</strong>
            </div>
          </div>

          <div className="ticket-detail-item">
            <Package size={18} />

            <div>
              <span>Order ID</span>
              <strong>{ticket.order_id || "Not provided"}</strong>
            </div>
          </div>

          <div className="ticket-detail-item">
            <Ticket size={18} />

            <div>
              <span>Channel</span>
              <strong>{normalize(ticket.channel)}</strong>
            </div>
          </div>

        </div>
      </div>

      {/* Help Message */}
      <div className="ticket-details-note">
        <AlertCircle size={19} />

        <div>
          <strong>Need additional assistance?</strong>

          <p>
            Your support team is handling your request.
            Please check back for updates.
          </p>
        </div>
      </div>

    </div>
  );
}

export default TicketDetails;
