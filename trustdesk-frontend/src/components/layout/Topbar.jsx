
import { Search, Bell, LogOut, UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const getRoleLabel = () => {
    if (user?.user_type === "customer") {
      return "Customer";
    }

    return user?.role
      ?.replaceAll("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase()) || "Employee";
  };

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search anything..."
        />
      </div>

      <div className="topbar-actions">
        <button
          className="notification-button"
          type="button"
          title="Notifications"
        >
          <Bell size={19} />
        </button>

        <div className="topbar-user">
          <div className="topbar-avatar">
            <UserCircle size={23} />
          </div>

          <div className="topbar-user-info">
            <span className="topbar-user-name">
              {user?.name || "User"}
            </span>

            <span className="topbar-user-role">
              {getRoleLabel()}
            </span>
          </div>
        </div>

        <button
          className="logout-button"
          type="button"
          onClick={handleLogout}
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
