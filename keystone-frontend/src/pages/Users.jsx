
import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import {
  getAllUsers,
  createUser,
} from "../services/userService";

import { getCustomers } from "../services/customerService";
import { backendUrl } from "../config/backendUrl";

import "../styles/Users.css";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("TECHNICIAN");

  // CUSTOMER ACCOUNT
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [customerError, setCustomerError] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [refreshUsers, setRefreshUsers] = useState(0);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);

  // LOAD USERS AND PAGINATION
  useEffect(() => {
    let cancelled = false;

    async function fetchUsers() {
      try {
        setLoading(true);
        setError("");
        setAccessDenied(false);

        const data = await getAllUsers(page, 10);
        const responseData = data?.data ?? data;

        if (cancelled) return;

        if (Array.isArray(responseData?.content)) {
          setUsers(responseData.content);
          setTotalPages(responseData.totalPages ?? 0);
          setTotalUsers(responseData.totalElements ?? 0);
        } else if (Array.isArray(responseData)) {
          setUsers(responseData);
          setTotalPages(1);
          setTotalUsers(responseData.length);
        } else {
          setUsers([]);
          setTotalPages(0);
          setTotalUsers(0);
          setError("Unexpected response while loading users.");
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load users:", err);

          setUsers([]);
          setTotalPages(0);
          setTotalUsers(0);

          if (err?.response?.status === 403) {
            setAccessDenied(true);
            setError(
              "Access denied. Only administrators can manage users."
            );
          } else if (err?.response?.status === 401) {
            setError(
              "Your session has expired. Please log in again."
            );
          } else {
            setError(
              err?.response?.data?.message ||
                "Failed to load users. Please try again."
            );
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchUsers();

    return () => {
      cancelled = true;
    };
  }, [page, refreshUsers]);

  // LOAD CUSTOMERS ONLY WHEN CUSTOMER FORM IS OPEN
  useEffect(() => {
    if (!showForm || role !== "CUSTOMER") {
      return;
    }

    let cancelled = false;

    async function fetchCustomers() {
      try {
        setLoadingCustomers(true);
        setCustomerError("");

        const data = await getCustomers();

        if (cancelled) return;

        const responseData = data?.data ?? data;

        let customerList = [];

        if (Array.isArray(responseData)) {
          customerList = responseData;
        } else if (Array.isArray(responseData?.content)) {
          customerList = responseData.content;
        } else if (Array.isArray(responseData?.customers)) {
          customerList = responseData.customers;
        }

        setCustomers(customerList);

        if (customerList.length === 0) {
          setCustomerError(
            "No customers found. Create a customer record first."
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load customers:", err);

          setCustomerError(
            err?.response?.data?.message ||
              "Failed to load customers. Check your customer API and permissions."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingCustomers(false);
        }
      }
    }

    fetchCustomers();

    return () => {
      cancelled = true;
    };
  }, [showForm, role]);

  // PROFILE IMAGE
  const getProfileImage = (profilePic) => {
    if (!profilePic) {
      return "https://i.pravatar.cc/150?img=12";
    }

    return backendUrl(profilePic);
  };

  // CREATE USER
  const handleCreateUser = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    if (!password.trim()) {
      setError("Password is required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (role === "CUSTOMER" && !customerId) {
      setError("Please select a customer.");
      return;
    }

    try {
      setSaving(true);

      const userData = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      };

      // Link CUSTOMER login to an existing customer record.
      if (role === "CUSTOMER") {
        userData.customerId = Number(customerId);
      }

      await createUser(userData);

      setSuccess("User created successfully.");

      setName("");
      setEmail("");
      setPassword("");
      setRole("TECHNICIAN");
      setCustomerId("");
      setShowForm(false);

      setPage(0);
      setRefreshUsers((previous) => previous + 1);
    } catch (err) {
      console.error("Create user error:", err);

      const message =
        err?.response?.data?.message ||
        err?.response?.data;

      setError(
        typeof message === "string"
          ? message
          : "Failed to create user."
      );
    } finally {
      setSaving(false);
    }
  };

  // ACCESS DENIED: SHOW NO USER MANAGEMENT CONTROLS
  if (accessDenied) {
    return (
      <>
        <Navbar />
        <Sidebar />

        <div className="users-container">
          <div className="users-card">
            <h1>Users Management</h1>

            <p className="error-message" role="alert">
              Access denied. Only administrators can manage users.
            </p>
          </div>
        </div>
      </>
    );
  }

  // NORMAL USERS MANAGEMENT PAGE
  return (
    <>
      <Navbar />
      <Sidebar />

      <div className="users-container">
        <div className="users-card">
          <div className="users-header">
            <div>
              <h1>Users Management</h1>
              <p>Manage system users and roles.</p>
            </div>

            <button
              type="button"
              className="add-user-button"
              onClick={() => {
                setShowForm((previous) => !previous);
                setError("");
                setSuccess("");
              }}
            >
              {showForm ? "Cancel" : "+ Add User"}
            </button>
          </div>

          {/* CREATE USER FORM */}
          {showForm && (
            <form
              className="user-form"
              onSubmit={handleCreateUser}
            >
              <h2>Create User</h2>

              <div className="form-group">
                <label htmlFor="user-name">Name</label>
                <input
                  id="user-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-email">Email</label>
                <input
                  id="user-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-password">Password</label>
                <input
                  id="user-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  minLength={6}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="user-role">Role</label>
                <select
                  id="user-role"
                  value={role}
                  onChange={(e) => {
                    const selectedRole = e.target.value;

                    setRole(selectedRole);
                    setCustomerId("");
                    setError("");
                    setCustomerError("");
                  }}
                >
                  <option value="TECHNICIAN">TECHNICIAN</option>
                  <option value="DISPATCHER">DISPATCHER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="CUSTOMER">CUSTOMER</option>
                  <option value="USER">USER</option>
                </select>
              </div>

              {/* CUSTOMER DROPDOWN */}
              {role === "CUSTOMER" && (
                <div className="form-group">
                  <label htmlFor="customer-id">
                    Link to Customer
                  </label>

                  <select
                    id="customer-id"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    disabled={
                      loadingCustomers || customers.length === 0
                    }
                    required
                  >
                    <option value="">
                      {loadingCustomers
                        ? "Loading customers..."
                        : "Select a customer"}
                    </option>

                    {customers.map((customer) => (
                      <option
                        key={customer.id}
                        value={customer.id}
                      >
                        {customer.name} (ID: {customer.id})
                      </option>
                    ))}
                  </select>

                  {customerError && (
                    <p className="error-message">
                      {customerError}
                    </p>
                  )}
                </div>
              )}

              {error && (
                <p className="error-message">{error}</p>
              )}

              <button
                type="submit"
                className="save-user-button"
                disabled={
                  saving ||
                  (role === "CUSTOMER" &&
                    (loadingCustomers ||
                      !customerId ||
                      customers.length === 0))
                }
              >
                {saving ? "Creating..." : "Create User"}
              </button>
            </form>
          )}

          {success && (
            <p className="success-message">{success}</p>
          )}

          {!showForm && error && (
            <p className="error-message">{error}</p>
          )}

          {/* USERS TABLE */}
          {loading ? (
            <h3>Loading users...</h3>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Profile</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <img
                            src={getProfileImage(user.profilePic)}
                            alt={`${user.name}'s profile`}
                            className="user-avatar"
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src =
                                "https://i.pravatar.cc/150?img=12";
                            }}
                          />
                        </td>

                        <td>{user.name}</td>
                        <td>{user.email}</td>

                        <td>
                          <span
                            className={
                              user.role === "ADMIN"
                                ? "admin-badge"
                                : "user-badge"
                            }
                          >
                            {user.role}
                          </span>
                        </td>

                        <td>
                          <span className="active-status">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5}>No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* PAGINATION */}
              <div className="pagination">
                <p>Total users: {totalUsers}</p>

                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() =>
                    setPage((previous) => previous - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {totalPages === 0 ? 0 : page + 1} of{" "}
                  {totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    totalPages === 0 ||
                    page + 1 >= totalPages
                  }
                  onClick={() =>
                    setPage((previous) => previous + 1)
                  }
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default Users;
