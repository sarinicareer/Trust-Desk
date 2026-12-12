
import { useEffect, useState } from "react";

import {
  Ticket,
  Clock,
  CheckCircle,
  Plus,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { getTickets } from "../api/tickets";

function CustomerDashboard() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTickets({
        skip: 0,
        limit: 100,
      });

      setTickets(response.tickets || []);
      setTotal(response.total || 0);

    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to load your tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const normalizedStatus = (status) =>
    String(status || "").toLowerCase().replaceAll("_", " ");

  const resolvedTickets = tickets.filter((ticket) =>
    ["resolved", "closed"].includes(
      normalizedStatus(ticket.status)
    )
  ).length;

  const activeTickets = tickets.filter((ticket) =>
    !["resolved", "closed"].includes(
      normalizedStatus(ticket.status)
    )
  ).length;

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard">

      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h1>My Dashboard</h1>
          <p>
            Track your support requests and get help.
          </p>
        </div>

        <button
          className="create-ticket-button"
          onClick={() => navigate("/tickets/create")}
        >
          <Plus size={17} />
          Create Ticket
        </button>
      </div>

      {/* Statistics */}
      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon blue">
            <Ticket size={21} />
          </div>

          <div>
            <p>Total Tickets</p>
            <h2>{loading ? "..." : total}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <p>Active Tickets</p>
            <h2>{loading ? "..." : activeTickets}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">
            <CheckCircle size={21} />
          </div>

          <div>
            <p>Resolved Tickets</p>
            <h2>{loading ? "..." : resolvedTickets}</h2>
          </div>
        </div>

      </div>

      {/* Recent Tickets */}
      <div className="dashboard-section customer-tickets-section">

        <div className="section-header">
          <div>
            <h2>My Recent Tickets</h2>
            <p>
              Track the status of your support requests.
            </p>
          </div>

          <button
            type="button"
            className="refresh-tickets-button"
            onClick={fetchTickets}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="ticket-form-error">
            {error}
          </div>
        )}

        {loading ? (
          <p className="ticket-loading">
            Loading your tickets...
          </p>
        ) : tickets.length === 0 && !error ? (
          <div className="empty-tickets">
            <Ticket size={35} />

            <h3>No tickets yet</h3>

            <p>
              You haven't created any support tickets.
            </p>

            <button
              className="create-ticket-button"
              onClick={() => navigate("/tickets/create")}
            >
              <Plus size={16} />
              Create Your First Ticket
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table className="tickets-table">

              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Created</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.ticket_id}>
                    <td>{ticket.ticket_id}</td>

                    <td>{ticket.subject}</td>

                    <td>{formatDate(ticket.created_at)}</td>

                    <td>
                      <span
                        className={`priority-badge ${String(
                          ticket.priority || "low"
                        ).toLowerCase()}`}
                      >
                        {ticket.priority || "-"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${normalizedStatus(
                          ticket.status
                        ).replaceAll(" ", "-")}`}
                      >
                        {normalizedStatus(ticket.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

      {/* Help Card */}
      <div
        className="customer-help-card"
        onClick={() => navigate("/tickets/create")}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            navigate("/tickets/create");
          }
        }}
      >
        <div>
          <h2>Need help with something?</h2>

          <p>
            Create a support ticket and our team will help you
            resolve your issue.
          </p>
        </div>

        <ArrowRight size={24} />
      </div>

    </div>
  );
}

export default CustomerDashboard;
