
import { useEffect, useState } from "react";

import {
  Search,
  Ticket,
  RefreshCw,
  Filter,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { getTickets } from "../api/tickets";
import "./MyTickets.css";

function MyTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTickets({
        skip: 0,
        limit: 100,
      });

      setTickets(response.tickets || []);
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

  const normalizeStatus = (status) =>
    String(status || "")
      .toLowerCase()
      .replaceAll("_", " ");

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.ticket_id?.toLowerCase().includes(search.toLowerCase()) ||
      ticket.subject?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      normalizeStatus(ticket.status) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="my-tickets-page">

      {/* Page Header */}
      <div className="my-tickets-header">
        <div>
          <h1>My Tickets</h1>
          <p>
            View and track all your support requests.
          </p>
        </div>

        <button
          className="refresh-tickets-button"
          onClick={fetchTickets}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Ticket Summary */}
      <div className="my-tickets-summary">

        <div>
          <span>Total Tickets</span>
          <h2>{tickets.length}</h2>
        </div>

        <div>
          <span>Active</span>
          <h2>
            {
              tickets.filter(
                (ticket) =>
                  !["resolved", "closed"].includes(
                    normalizeStatus(ticket.status)
                  )
              ).length
            }
          </h2>
        </div>

        <div>
          <span>Resolved</span>
          <h2>
            {
              tickets.filter(
                (ticket) =>
                  ["resolved", "closed"].includes(
                    normalizeStatus(ticket.status)
                  )
              ).length
            }
          </h2>
        </div>

      </div>

      {/* Search and Filter */}
      <div className="my-tickets-toolbar">

        <div className="my-tickets-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by ticket ID or subject..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="my-tickets-filter">
          <Filter size={17} />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

      </div>

      {/* Ticket Listing */}
      <div className="my-tickets-table-card">

        <div className="my-tickets-table-heading">
          <div>
            <h2>Support Requests</h2>
            <p>
              {filteredTickets.length} ticket(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="my-tickets-message">
            Loading your tickets...
          </div>
        ) : error ? (
          <div className="my-tickets-error">
            {error}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="my-tickets-empty">
            <Ticket size={38} />

            <h3>No tickets found</h3>

            <p>
              {tickets.length === 0
                ? "You haven't created any support tickets yet."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="tickets-table">

              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Created Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.ticket_id}>

                    {/* Clickable Ticket ID */}
                    <td>
                      <button
                        type="button"
                        className="ticket-id-link"
                        onClick={() =>
                          navigate(`/tickets/${ticket.ticket_id}`)
                        }
                      >
                        {ticket.ticket_id}
                      </button>
                    </td>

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
                        className={`status-badge ${normalizeStatus(
                          ticket.status
                        ).replaceAll(" ", "-")}`}
                      >
                        {normalizeStatus(ticket.status)}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </div>

    </div>
  );
}

export default MyTickets;
