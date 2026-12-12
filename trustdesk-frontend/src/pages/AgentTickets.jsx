
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RefreshCw,
  Ticket,
  Clock,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

import { getTickets } from "../api/tickets";
import "./AgentTickets.css";

function AgentTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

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
      setError(
        err.response?.data?.detail || "Failed to load tickets."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      active: tickets.filter(
        (ticket) =>
          ["open", "in_progress"].includes(
            ticket.status?.toLowerCase()
          )
      ).length,
      resolved: tickets.filter(
        (ticket) =>
          ticket.status?.toLowerCase() === "resolved"
      ).length,
      highPriority: tickets.filter(
        (ticket) =>
          ["high", "urgent"].includes(
            ticket.priority?.toLowerCase()
          )
      ).length,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        ticket.ticket_id?.toLowerCase().includes(searchValue) ||
        ticket.subject?.toLowerCase().includes(searchValue) ||
        ticket.customer_id?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        ticket.status?.toLowerCase() === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        ticket.priority?.toLowerCase() === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString();
  };

  const getStatusClass = (status) => {
    return `agent-status ${status?.toLowerCase().replace(/\s+/g, "-")}`;
  };

  const getPriorityClass = (priority) => {
    return `agent-priority ${priority?.toLowerCase()}`;
  };

  return (
    <div className="agent-tickets-page">
      <div className="agent-tickets-header">
        <div>
          <h1>Tickets</h1>
          <p>Manage and track customer support tickets.</p>
        </div>

        <button
          className="agent-refresh-button"
          onClick={fetchTickets}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="agent-ticket-stats">
        <div className="agent-stat-card">
          <div className="agent-stat-icon blue">
            <Ticket size={20} />
          </div>
          <div>
            <p>Total Tickets</p>
            <h2>{stats.total}</h2>
          </div>
        </div>

        <div className="agent-stat-card">
          <div className="agent-stat-icon orange">
            <Clock size={20} />
          </div>
          <div>
            <p>Active Tickets</p>
            <h2>{stats.active}</h2>
          </div>
        </div>

        <div className="agent-stat-card">
          <div className="agent-stat-icon green">
            <CheckCircle size={20} />
          </div>
          <div>
            <p>Resolved Tickets</p>
            <h2>{stats.resolved}</h2>
          </div>
        </div>

        <div className="agent-stat-card">
          <div className="agent-stat-icon red">
            <AlertTriangle size={20} />
          </div>
          <div>
            <p>High / Urgent</p>
            <h2>{stats.highPriority}</h2>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="agent-ticket-filters">
        <div className="agent-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search ticket ID, subject or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      {/* Tickets Table */}
      <div className="agent-tickets-table-container">
        {loading ? (
          <div className="agent-ticket-message">
            Loading tickets...
          </div>
        ) : error ? (
          <div className="agent-ticket-message error">
            {error}
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="agent-ticket-message">
            No tickets found.
          </div>
        ) : (
          <table className="agent-tickets-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Customer ID</th>
                <th>Subject</th>
                <th>Created Date</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.ticket_id}>
                  <td>
                    <button
                      type="button"
                      className="agent-ticket-id-link"
                      onClick={() =>
                        navigate(`/tickets/${ticket.ticket_id}`)
                      }
                    >
                      {ticket.ticket_id}
                    </button>
                  </td>

                  <td>{ticket.customer_id}</td>

                  <td className="agent-ticket-subject">
                    {ticket.subject}
                  </td>

                  <td>{formatDate(ticket.created_at)}</td>

                  <td>
                    <span className={getPriorityClass(ticket.priority)}>
                      {ticket.priority || "—"}
                    </span>
                  </td>

                  <td>
                    <span className={getStatusClass(ticket.status)}>
                      {ticket.status || "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="agent-ticket-results">
        Showing {filteredTickets.length} of {tickets.length} tickets
      </div>
    </div>
  );
}

export default AgentTickets;
