
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Ticket,
  CheckCircle,
  Users,
  BookOpen,
  Settings,
  ShieldCheck,
  ClipboardList,
  Workflow,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Sidebar() {
  const { user } = useAuth();

  const role = user?.role;
  const isCustomer = user?.user_type === "customer";

  const navigation = isCustomer
    ? [
        {
          label: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          label: "My Tickets",
          path: "/tickets",
          icon: Ticket,
        },
      ]
    : [
        {
          label: "Dashboard",
          path: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          label: "Tickets",
          path: "/tickets",
          icon: Ticket,
        },
        {
          label: "Approvals",
          path: "/approvals",
          icon: CheckCircle,
        },
        ...(["support_agent", "support_manager", "admin"].includes(role)
          ? [
              {
                label: "Knowledge Base",
                path: "/knowledge-base",
                icon: BookOpen,
              },
            ]
          : []),
          ...(role === "admin"
          ? [
              {
                label: "Customers & Employees",
                path: "/users",
                icon: Users,
              },
            ]
          : []),
      ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h2>TrustDesk</h2>
          <span>Support Operations</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  isActive ? "nav-item active" : "nav-item"
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {!isCustomer && (
        <div className="sidebar-section">
          <p className="sidebar-label">PREFERENCES</p>

          <nav className="sidebar-nav">
            <NavLink
              to="/settings"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              <Settings size={18} />
              <span>Settings</span>
            </NavLink>
          </nav>
        </div>
      )}

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <ClipboardList size={20} />
          <div>
            <strong>TrustDesk Support</strong>
            <span>AI-powered assistance</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
