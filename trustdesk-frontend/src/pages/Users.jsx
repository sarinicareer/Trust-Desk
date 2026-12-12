
import { useEffect, useState } from "react";
import {
  Users as UsersIcon,
  UserPlus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
} from "lucide-react";

import { getCustomers, getCustomerById, createCustomer } from "../api/customers";
import { getEmployees, createEmployee } from "../api/users";
import { useAuth } from "../context/AuthContext";

import "./Users.css";

const PAGE_SIZE = 10;

function Users() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("customers");

  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [customerTotal, setCustomerTotal] = useState(0);
  const [employeeTotal, setEmployeeTotal] = useState(0);

  const [customerPage, setCustomerPage] = useState(0);
  const [employeePage, setEmployeePage] = useState(0);

  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [customerForm, setCustomerForm] = useState({
    name: "",
    email: "",
    tier: "standard",
    country: "",
    verified: false,
    tags: "",
  });

  const [employeeForm, setEmployeeForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "support_agent",
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const isAdmin = user?.role === "admin";

  const currentPage =
    activeTab === "customers" ? customerPage : employeePage;

  const total =
    activeTab === "customers" ? customerTotal : employeeTotal;

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCustomers({
        skip: customerPage * PAGE_SIZE,
        limit: PAGE_SIZE,
        ...(tierFilter ? { tier: tierFilter } : {}),
      });

      setCustomers(response.customers || []);
      setCustomerTotal(response.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEmployees({
        skip: employeePage * PAGE_SIZE,
        limit: PAGE_SIZE,
      });

      setEmployees(response.employees || []);
      setEmployeeTotal(response.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load employees."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) return;

    if (activeTab === "customers") {
      loadCustomers();
    } else {
      loadEmployees();
    }
  }, [activeTab, customerPage, employeePage, tierFilter, isAdmin]);

  const handleCustomerSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      await createCustomer({
        name: customerForm.name.trim(),
        email: customerForm.email.trim(),
        tier: customerForm.tier,
        country: customerForm.country.trim(),
        verified: customerForm.verified,
        tags: customerForm.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });

      setShowForm(false);
      setCustomerForm({
        name: "",
        email: "",
        tier: "standard",
        country: "",
        verified: false,
        tags: "",
      });

      setCustomerPage(0);
      setSuccessMessage("Customer created successfully.");
      await loadCustomers();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to create customer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmployeeSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      await createEmployee({
        name: employeeForm.name.trim(),
        email: employeeForm.email.trim(),
        password: employeeForm.password,
        role: employeeForm.role,
      });

      setShowForm(false);
      setEmployeeForm({
        name: "",
        email: "",
        password: "",
        role: "support_agent",
      });

      setEmployeePage(0);
      setSuccessMessage("Employee created successfully.");
      await loadEmployees();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to create employee."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openCustomerDetails = async (customerId) => {
    try {
      setError("");
      const customer = await getCustomerById(customerId);
      setSelectedCustomer(customer);
      setShowDetails(true);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load customer details."
      );
    }
  };

  const displayedCustomers = customers.filter((customer) => {
    const value = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(value) ||
      customer.email?.toLowerCase().includes(value) ||
      customer.customer_id?.toLowerCase().includes(value)
    );
  });

  const displayedEmployees = employees.filter((employee) => {
    const value = search.toLowerCase();

    return (
      employee.name?.toLowerCase().includes(value) ||
      employee.email?.toLowerCase().includes(value) ||
      employee.user_id?.toLowerCase().includes(value) ||
      employee.role?.toLowerCase().includes(value)
    );
  });

  const closeForm = () => {
    setShowForm(false);
    setError("");
  };

  if (!isAdmin) {
    return <div className="users-page">Access denied.</div>;
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h1>Customers & Employees</h1>
          <p>Manage customer accounts and support team members.</p>
        </div>

        <button
          className="users-primary-btn"
          onClick={() => {
            setError("");
            setShowForm(true);
          }}
        >
          <UserPlus size={17} />
          Add {activeTab === "customers" ? "Customer" : "Employee"}
        </button>
      </div>

      <div className="users-stats">
        <div className="users-stat-card">
          <div className="users-stat-icon">
            <UsersIcon size={21} />
          </div>
          <div>
            <span>Total Customers</span>
            <strong>{customerTotal}</strong>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon employee-icon">
            <UsersIcon size={21} />
          </div>
          <div>
            <span>Total Employees</span>
            <strong>{employeeTotal}</strong>
          </div>
        </div>
      </div>

      <div className="users-content">
        <div className="users-tabs">
          <button
            className={activeTab === "customers" ? "active" : ""}
            onClick={() => {
              setActiveTab("customers");
              setSearch("");
              setError("");
              setSuccessMessage("");
              setShowForm(false);
            }}
          >
            Customers
          </button>

          <button
            className={activeTab === "employees" ? "active" : ""}
            onClick={() => {
              setActiveTab("employees");
              setSearch("");
              setError("");
              setSuccessMessage("");
              setShowForm(false);
            }}
          >
            Employees
          </button>
        </div>

        <div className="users-toolbar">
          <div className="users-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search loaded ${activeTab}...`}
            />
          </div>

          {activeTab === "customers" && (
            <select
              value={tierFilter}
              onChange={(event) => {
                setTierFilter(event.target.value);
                setCustomerPage(0);
              }}
            >
              <option value="">All tiers</option>
              <option value="standard">Standard</option>
              <option value="silver">Silver</option>
              <option value="gold">Gold</option>
              <option value="platinum">Platinum</option>
            </select>
          )}

          <button
            className="users-refresh-btn"
            onClick={
              activeTab === "customers"
                ? loadCustomers
                : loadEmployees
            }
            title="Refresh"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {error && <div className="users-error">{error}</div>}
        {successMessage && (
          <div className="users-success">{successMessage}</div>
        )}

        {loading ? (
          <div className="users-loading">Loading...</div>
        ) : activeTab === "customers" ? (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Customer ID</th>
                  <th>Tier</th>
                  <th>Country</th>
                  <th>Verification</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {displayedCustomers.map((customer) => (
                  <tr key={customer.customer_id}>
                    <td>
                      <div className="users-person">
                        <strong>{customer.name}</strong>
                        <span>{customer.email}</span>
                      </div>
                    </td>
                    <td>{customer.customer_id}</td>
                    <td>
                      <span className="users-role">
                        {customer.tier}
                      </span>
                    </td>
                    <td>{customer.country}</td>
                    <td>
                      <span
                        className={
                          customer.verified
                            ? "users-status active"
                            : "users-status inactive"
                        }
                      >
                        {customer.verified ? "Verified" : "Not verified"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={
                          customer.is_active
                            ? "users-status active"
                            : "users-status inactive"
                        }
                      >
                        {customer.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="users-icon-btn"
                        title="View customer"
                        onClick={() =>
                          openCustomerDetails(customer.customer_id)
                        }
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}

                {displayedCustomers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="users-empty">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created At</th>
                </tr>
              </thead>

              <tbody>
                {displayedEmployees.map((employee) => (
                  <tr key={employee.user_id}>
                    <td>
                      <div className="users-person">
                        <strong>{employee.name}</strong>
                        <span>{employee.email}</span>
                      </div>
                    </td>
                    <td>{employee.user_id}</td>
                    <td>
                      <span className="users-role">
                        {employee.role?.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td>
                      <span
                        className={
                          employee.is_active
                            ? "users-status active"
                            : "users-status inactive"
                        }
                      >
                        {employee.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      {employee.created_at
                        ? new Date(employee.created_at).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}

                {displayedEmployees.length === 0 && (
                  <tr>
                    <td colSpan="5" className="users-empty">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="users-pagination">
          <span>
            Page {currentPage + 1} of {totalPages} · {total} records
          </span>

          <div>
            <button
              disabled={currentPage === 0}
              onClick={() => {
                if (activeTab === "customers") {
                  setCustomerPage((page) => Math.max(0, page - 1));
                } else {
                  setEmployeePage((page) => Math.max(0, page - 1));
                }
              }}
            >
              <ChevronLeft size={17} />
            </button>

            <button
              disabled={currentPage + 1 >= totalPages}
              onClick={() => {
                if (activeTab === "customers") {
                  setCustomerPage((page) => page + 1);
                } else {
                  setEmployeePage((page) => page + 1);
                }
              }}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="users-modal-overlay">
          <div className="users-modal">
            <div className="users-modal-header">
              <div>
                <h2>
                  Add {activeTab === "customers" ? "Customer" : "Employee"}
                </h2>
                <p>
                  Enter the details to create a new account.
                </p>
              </div>

              <button onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            {activeTab === "customers" ? (
              <form onSubmit={handleCustomerSubmit}>
                <label>Full Name</label>
                <input
                  required
                  value={customerForm.name}
                  onChange={(event) =>
                    setCustomerForm({
                      ...customerForm,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter customer name"
                />

                <label>Email</label>
                <input
                  type="email"
                  required
                  value={customerForm.email}
                  onChange={(event) =>
                    setCustomerForm({
                      ...customerForm,
                      email: event.target.value,
                    })
                  }
                  placeholder="customer@example.com"
                />

                <div className="users-form-row">
                  <div>
                    <label>Customer Tier</label>
                    <select
                      value={customerForm.tier}
                      onChange={(event) =>
                        setCustomerForm({
                          ...customerForm,
                          tier: event.target.value,
                        })
                      }
                    >
                      <option value="standard">Standard</option>
                      <option value="silver">Silver</option>
                      <option value="gold">Gold</option>
                      <option value="platinum">Platinum</option>
                    </select>
                  </div>

                  <div>
                    <label>Country</label>
                    <input
                      required
                      value={customerForm.country}
                      onChange={(event) =>
                        setCustomerForm({
                          ...customerForm,
                          country: event.target.value,
                        })
                      }
                      placeholder="Country"
                    />
                  </div>
                </div>

                <label>Tags (comma separated)</label>
                <input
                  value={customerForm.tags}
                  onChange={(event) =>
                    setCustomerForm({
                      ...customerForm,
                      tags: event.target.value,
                    })
                  }
                  placeholder="premium, frequent_buyer"
                />

                <label className="users-checkbox-label">
                  <input
                    type="checkbox"
                    checked={customerForm.verified}
                    onChange={(event) =>
                      setCustomerForm({
                        ...customerForm,
                        verified: event.target.checked,
                      })
                    }
                  />
                  Customer identity is verified
                </label>

                <button
                  type="submit"
                  className="users-primary-btn users-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Customer"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmployeeSubmit}>
                <label>Full Name</label>
                <input
                  required
                  minLength={2}
                  value={employeeForm.name}
                  onChange={(event) =>
                    setEmployeeForm({
                      ...employeeForm,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter employee name"
                />

                <label>Email</label>
                <input
                  type="email"
                  required
                  value={employeeForm.email}
                  onChange={(event) =>
                    setEmployeeForm({
                      ...employeeForm,
                      email: event.target.value,
                    })
                  }
                  placeholder="employee@example.com"
                />

                <label>Initial Password</label>
                <input
                  type="password"
                  required
                  minLength={12}
                  maxLength={72}
                  value={employeeForm.password}
                  onChange={(event) =>
                    setEmployeeForm({
                      ...employeeForm,
                      password: event.target.value,
                    })
                  }
                  placeholder="Minimum 12 characters"
                />

                <label>Employee Role</label>
                <select
                  value={employeeForm.role}
                  onChange={(event) =>
                    setEmployeeForm({
                      ...employeeForm,
                      role: event.target.value,
                    })
                  }
                >
                  <option value="support_agent">Support Agent</option>
                  <option value="support_manager">Support Manager</option>
                </select>

                <button
                  type="submit"
                  className="users-primary-btn users-submit-btn"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Employee"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {showDetails && selectedCustomer && (
        <div className="users-modal-overlay">
          <div className="users-modal">
            <div className="users-modal-header">
              <div>
                <h2>Customer Details</h2>
                <p>{selectedCustomer.customer_id}</p>
              </div>

              <button onClick={() => setShowDetails(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="users-detail-list">
              <div><span>Name</span><strong>{selectedCustomer.name}</strong></div>
              <div><span>Email</span><strong>{selectedCustomer.email}</strong></div>
              <div><span>Tier</span><strong>{selectedCustomer.tier}</strong></div>
              <div><span>Country</span><strong>{selectedCustomer.country}</strong></div>
              <div><span>Verified</span><strong>{selectedCustomer.verified ? "Yes" : "No"}</strong></div>
              <div><span>Status</span><strong>{selectedCustomer.is_active ? "Active" : "Inactive"}</strong></div>
              <div>
                <span>Tags</span>
                <strong>{selectedCustomer.tags?.join(", ") || "—"}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
