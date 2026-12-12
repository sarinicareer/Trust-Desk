
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Sidebar from "./components/layout/Sidebar";
import Topbar from "./components/layout/Topbar";

import Dashboard from "./pages/Dashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import CreateTicket from "./pages/CreateTicket";
import MyTickets from "./pages/MyTickets";
import TicketDetails from "./pages/TicketDetails";
import Login from "./pages/Login";
import AgentTickets from "./pages/AgentTickets";
import AgentTicketDetails from "./pages/AgentTicketDetails";
import Approvals from "./pages/Approvals";
import ApprovalDetails from "./pages/ApprovalDetails";
import KnowledgeBase from "./pages/KnowledgeBase";
import Users from "./pages/Users";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppLayout() {
  const { user } = useAuth();

  const isCustomer = user?.user_type === "customer";

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-layout">
        <Topbar />

        <main className="main-content">
          <Routes>
            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={
                isCustomer
                  ? <CustomerDashboard />
                  : <Dashboard />
              }
            />

            {/* Tickets */}
            <Route
              path="/tickets"
              element={
                isCustomer
                  ? <MyTickets />
                  : <AgentTickets />
              }
            />

            {/* Ticket Details */}
            <Route
              path="/tickets/:ticketId"
              element={
                isCustomer
                  ? <TicketDetails />
                  : <AgentTicketDetails />
              }
            />

            {/* Customer Create Ticket */}
            <Route
              path="/tickets/create"
              element={
                isCustomer
                  ? <CreateTicket />
                  : <Navigate to="/dashboard" replace />
              }
            />

            {/* Approvals - Employees Only */}
            <Route
              path="/approvals"
              element={
                !isCustomer
                  ? <Approvals />
                  : <Navigate to="/dashboard" replace />
              }
            />

            {/* Individual Draft Review */}
            <Route
              path="/approvals/:draftId"
              element={
                !isCustomer
                  ? <ApprovalDetails />
                  : <Navigate to="/dashboard" replace />
              }
            />

            {/* Knowledge Base - Employees Only */}
            <Route
              path="/knowledge-base"
              element={
                !isCustomer
                  ? <KnowledgeBase />
                  : <Navigate to="/dashboard" replace />
              }
            />

            {/* Admin-only Customers & Employees */}
            <Route
              path="/users"
              element={
                user?.role === "admin"
                  ? <Users />
                  : <Navigate to="/dashboard" replace />
              }
            />

            {/* Default Route */}
            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            isAuthenticated
              ? <Navigate to="/dashboard" replace />
              : <Login />
          }
        />

        {/* Protected Application */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
