
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowUpRight,
  MoreHorizontal,
  MessageSquare,
} from "lucide-react";

const stats = [
  {
    title: "Total Tickets",
    value: "248",
    change: "+12.5%",
    description: "vs last month",
    icon: Ticket,
    color: "blue",
  },
  {
    title: "Open Tickets",
    value: "42",
    change: "+8.2%",
    description: "currently active",
    icon: Clock,
    color: "orange",
  },
  {
    title: "Resolved Tickets",
    value: "186",
    change: "+18.4%",
    description: "vs last month",
    icon: CheckCircle,
    color: "green",
  },
  {
    title: "Escalated Tickets",
    value: "20",
    change: "-4.3%",
    description: "vs last month",
    icon: AlertTriangle,
    color: "red",
  },
];

const recentTickets = [
  {
    id: "TKT-9001",
    customer: "Aisha Rahman",
    subject: "Damaged product received",
    category: "Product Issue",
    priority: "High",
    status: "Open",
  },
  {
    id: "TKT-9002",
    customer: "Rahul Kumar",
    subject: "Order delivery delay",
    category: "Shipping",
    priority: "Medium",
    status: "In Progress",
  },
  {
    id: "TKT-9003",
    customer: "Priya Sharma",
    subject: "Refund request",
    category: "Refund",
    priority: "High",
    status: "Pending",
  },
  {
    id: "TKT-9004",
    customer: "Arun Kumar",
    subject: "Unable to access account",
    category: "Account",
    priority: "Low",
    status: "Resolved",
  },
];

const pendingApprovals = [
  {
    id: "APR-001",
    title: "Refund approval",
    customer: "Aisha Rahman",
    type: "Refund",
    time: "10 min ago",
  },
  {
    id: "APR-002",
    title: "Replacement order",
    customer: "Rahul Kumar",
    type: "Replacement",
    time: "25 min ago",
  },
  {
    id: "APR-003",
    title: "Draft reply review",
    customer: "Priya Sharma",
    type: "Draft",
    time: "1 hour ago",
  },
];

function Dashboard() {
  return (
    <div className="dashboard">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="page-description">
            Welcome back! Here's what's happening with your support operations.
          </p>
        </div>

        <button className="primary-button">
          <Ticket size={17} />
          Create Ticket
        </button>
      </div>

      {/* Statistics */}

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className="stat-top">
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={21} />
                </div>

                <button className="icon-button" aria-label="More options">
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="stat-title">{stat.title}</p>
              <h2>{stat.value}</h2>

              <div className="stat-footer">
                <span className={stat.color === "red" ? "negative" : "positive"}>
                  {stat.change}
                </span>
                <span>{stat.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Tickets */}

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Recent Tickets</h2>
            <p>Latest customer support requests</p>
          </div>

          <button className="text-button">
            View all <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Customer</th>
                <th>Subject</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="ticket-id">{ticket.id}</td>
                  <td>{ticket.customer}</td>
                  <td>{ticket.subject}</td>
                  <td>{ticket.category}</td>
                  <td>
                    <span className={`priority ${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`status ${ticket.status.toLowerCase().replace(" ", "-")}`}>
                      {ticket.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Section */}

      <div className="dashboard-bottom">
        <section className="content-card approvals-card">
          <div className="section-heading">
            <div>
              <h2>Pending Approvals</h2>
              <p>Actions waiting for review</p>
            </div>

            <span className="approval-count">3 Pending</span>
          </div>

          <div className="approval-list">
            {pendingApprovals.map((approval) => (
              <div className="approval-item" key={approval.id}>
                <div className="approval-icon">
                  <ClipboardIcon />
                </div>

                <div className="approval-info">
                  <strong>{approval.title}</strong>
                  <span>{approval.customer} · {approval.type}</span>
                </div>

                <span className="approval-time">{approval.time}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="content-card activity-card">
          <div className="section-heading">
            <div>
              <h2>AI Assistant</h2>
              <p>Support automation overview</p>
            </div>

            <div className="ai-status">
              <span></span> Active
            </div>
          </div>

          <div className="ai-overview">
            <div className="ai-icon">
              <MessageSquare size={25} />
            </div>

            <h3>AI-powered support</h3>
            <p>
              TrustDesk AI assists agents with ticket triage,
              knowledge retrieval, and response drafting.
            </p>

            <div className="ai-metric">
              <span>AI-assisted tickets</span>
              <strong>156</strong>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function ClipboardIcon() {
  return <CheckCircle size={20} />;
}

export default Dashboard;
