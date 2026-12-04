import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { getCurrentUser } from "../services/authService";
import "../styles/WorkOrders.css";

const API_BASE_URL = "https://keystone-backend-afjc.onrender.com/api";

function extractList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.workOrders)) return data.workOrders;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.content)) return data.data.content;
  if (Array.isArray(data?.data?.workOrders)) return data.data.workOrders;
  return [];
}

function WorkOrderList() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const currentUser = getCurrentUser();
  const role = (currentUser?.role || "").toUpperCase();

  const isCustomer = role === "CUSTOMER";
  const canAssignTechnician = ["ADMIN", "DISPATCHER"].includes(role);

  const [workOrders, setWorkOrders] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechnicians, setSelectedTechnicians] = useState({});
  const [assigningOrderId, setAssigningOrderId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignmentMessage, setAssignmentMessage] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Load work orders.
  const loadWorkOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const response = await fetch(
        `${API_BASE_URL}/workorders?page=0&size=100&sortBy=id`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Failed to load work orders (${response.status})`
        );
      }

      const data = await response.json();
      const list = extractList(data);

      console.log("WORK ORDER API RESPONSE:", data);
      console.log("WORK ORDER COUNT:", list.length);

      setWorkOrders(list);
    } catch (err) {
      console.error("LOAD WORK ORDERS ERROR:", err);
      setError(err.message || "Failed to load work orders.");
      setWorkOrders([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Load users whose role is TECHNICIAN.
  const loadTechnicians = useCallback(async () => {
    if (!token || !canAssignTechnician) return;

    try {
      setAssignmentError("");

      const response = await fetch(
        `${API_BASE_URL}/users/technicians`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Failed to load technicians (${response.status})`
        );
      }

      const data = await response.json();
      const list = extractList(data);

      setTechnicians(list);
      console.log("TECHNICIANS API RESPONSE:", data);

      if (list.length === 0) {
        setAssignmentError("No technicians were returned by the API.");
      }
    } catch (err) {
      console.error("LOAD TECHNICIANS ERROR:", err);
      setAssignmentError(
        err.message || "Failed to load technicians."
      );
    }
  }, [token, canAssignTechnician]);

  useEffect(() => {
  const run = async () => {
    await loadWorkOrders();
  };

  queueMicrotask(run);
}, [loadWorkOrders]);

useEffect(() => {
  const run = async () => {
    await loadTechnicians();
  };

  queueMicrotask(run);
}, [loadTechnicians]);

  // Assign a technician to a work order.
  const handleAssignTechnician = async (order) => {
    if (!canAssignTechnician) return;

    const technicianId =
      selectedTechnicians[order.id] ??
      order.technician?.id ??
      order.technicianId ??
      "";

    if (!technicianId) {
      setAssignmentError("Please select a technician first.");
      setAssignmentMessage("");
      return;
    }

    try {
      setAssigningOrderId(order.id);
      setAssignmentError("");
      setAssignmentMessage("");

      const response = await fetch(
        `${API_BASE_URL}/workorders/${order.id}/technician`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            technicianId: Number(technicianId),
          }),
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Failed to assign technician (${response.status})`
        );
      }

      // Refresh the list after assignment.
      await loadWorkOrders();

      setAssignmentMessage(
        `Technician assigned successfully to work order #${order.id}.`
      );
    } catch (err) {
      console.error("ASSIGN TECHNICIAN ERROR:", err);
      setAssignmentError(
        err.message || "Failed to assign technician."
      );
    } finally {
      setAssigningOrderId(null);
    }
  };

  // Search and filter work orders.
  const filteredWorkOrders = useMemo(() => {
    return workOrders.filter((order) => {
      const searchText = search.toLowerCase().trim();

      const searchableValues = [
        order.id,
        order.workOrderCode,
        order.title,
        order.description,
        order.customer?.name,
        order.customerName,
        order.site?.name,
        order.siteName,
        order.technician?.name,
        order.technicianName,
      ];

      const matchesSearch =
        !searchText ||
        searchableValues.some((value) =>
          String(value ?? "").toLowerCase().includes(searchText)
        );

      const matchesStatus =
        statusFilter === "ALL" ||
        String(order.status ?? "").toUpperCase() === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        String(order.priority ?? "").toUpperCase() === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [workOrders, search, statusFilter, priorityFilter]);

  const handleView = (order) => {
    navigate(`/workorders/${order.id}`);
  };

  const handleEdit = (order) => {
    if (isCustomer) return;
    navigate(`/workorders/edit/${order.id}`);
  };

  const handleDelete = async (order) => {
    if (isCustomer) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete Work Order "${
        order.title || order.workOrderCode || order.id
      }"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/workorders/${order.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const message = await response.text();
        throw new Error(
          message || `Failed to delete work order (${response.status})`
        );
      }

      await loadWorkOrders();
    } catch (err) {
      console.error("DELETE WORK ORDER ERROR:", err);
      window.alert(err.message || "Failed to delete work order.");
    }
  };

  const formatText = (value) => {
    if (!value) return "—";

    return String(value)
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) =>
    `status-badge status-${String(status ?? "")
      .toLowerCase()
      .replaceAll("_", "-")}`;

  const getPriorityClass = (priority) =>
    `priority-badge priority-${String(priority ?? "").toLowerCase()}`;

  const getSlaClass = (slaStatus) =>
    `sla-badge sla-${String(slaStatus ?? "")
      .toLowerCase()
      .replaceAll("_", "-")}`;

  return (
    <>
      <Navbar />
      <Sidebar />

      <div className="workorders-layout">
        <main className="workorders-page">
          {/* Header */}
          <div className="workorders-header">
            <div className="header-content">
              <span className="workorders-eyebrow">
                {isCustomer
                  ? "CUSTOMER PORTAL"
                  : "WORK ORDER MANAGEMENT"}
              </span>

              <h1>
                {isCustomer ? "My Work Orders" : "Work Orders"}
              </h1>

              <p>
                {isCustomer
                  ? "View and track your service requests."
                  : "Manage, track and monitor all work orders."}
              </p>
            </div>

            <div className="workorder-stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-content">
                <span>
                  {isCustomer ? "My Work Orders" : "Total Work Orders"}
                </span>
                <strong>{workOrders.length}</strong>
              </div>
            </div>
          </div>

          {/* Search and filters */}
          <div className="workorder-filter-card">
            <div className="section-title">
              <div className="section-icon">🔎</div>
              <div>
                <h2>Search &amp; Filters</h2>
                <p>Find work orders quickly.</p>
              </div>
            </div>

            <div className="filters">
              <div className="filter-group">
                <label htmlFor="workorder-search">Search</label>
                <div className="input-wrapper">
                  <span className="input-icon">🔍</span>
                  <input
                    id="workorder-search"
                    type="text"
                    placeholder="Search by code, title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              <div className="filter-group">
                <label htmlFor="workorder-status">Status</label>
                <select
                  id="workorder-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="NEW">New</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CLOSED">Closed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="workorder-priority">Priority</label>
                <select
                  id="workorder-priority"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="ALL">All Priorities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>
          </div>

          {/* Work order table */}
          <div className="workorder-table-card">
            <div className="table-header">
              <div>
                <span className="table-eyebrow">WORK ORDER LIST</span>
                <h2>
                  {isCustomer ? "My Service Requests" : "All Work Orders"}
                </h2>
                <p>
                  {filteredWorkOrders.length} work order
                  {filteredWorkOrders.length !== 1 ? "s" : ""} found
                </p>
              </div>

              {!isCustomer && (
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => navigate("/workorders/create")}
                >
                  + Create Work Order
                </button>
              )}

              {isCustomer && (
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => navigate("/workorders/request")}
                >
                  + Request Service
                </button>
              )}
            </div>

            {/* Assignment feedback */}
            {(assignmentMessage || assignmentError) && (
              <div
                className="empty-state"
                role="status"
                style={{ marginBottom: "1rem" }}
              >
                {assignmentMessage && <p>{assignmentMessage}</p>}
                {assignmentError && <p>{assignmentError}</p>}

                {assignmentError && canAssignTechnician && (
                  <button
                    type="button"
                    className="empty-load-button"
                    onClick={loadTechnicians}
                  >
                    Retry Loading Technicians
                  </button>
                )}
              </div>
            )}

            {loading && (
              <div className="empty-state">
                <div className="empty-icon">⏳</div>
                <h3>Loading Work Orders...</h3>
                <p>Please wait while your work orders are loaded.</p>
              </div>
            )}

            {!loading && error && (
              <div className="empty-state">
                <div className="empty-icon">⚠️</div>
                <h3>Unable to Load Work Orders</h3>
                <p>{error}</p>

                <button
                  type="button"
                  className="empty-load-button"
                  onClick={loadWorkOrders}
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && filteredWorkOrders.length > 0 && (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Work Order</th>
                      {!isCustomer && <th>Customer</th>}
                      <th>Site</th>
                      {!isCustomer && <th>Technician</th>}
                      <th>Priority</th>
                      <th>Status</th>
                      <th>SLA</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredWorkOrders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <span className="workorder-id">
                            #{order.id}
                          </span>
                        </td>

                        <td>
                          <div className="workorder-name-cell">
                            <div className="workorder-avatar">📋</div>
                            <div>
                              <strong>
                                {order.title || "Untitled Work Order"}
                              </strong>
                              <br />
                              <small>{order.workOrderCode || "—"}</small>
                            </div>
                          </div>
                        </td>

                        {!isCustomer && (
                          <td>
                            {order.customer?.name ||
                              order.customerName ||
                              "—"}
                          </td>
                        )}

                        <td>
                          {order.site?.name || order.siteName || "—"}
                        </td>

                        {!isCustomer && (
                          <td>
                            <div>
                              {order.technician?.name ||
                                order.technicianName ||
                                "Unassigned"}
                            </div>

                            {/* Assign Technician */}
                            {canAssignTechnician && (
                              <div
                                className="technician-assignment-controls"
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "0.4rem",
                                  minWidth: "150px",
                                  marginTop: "0.5rem",
                                }}
                              >
                                <select
                                  aria-label={`Select technician for work order ${order.id}`}
                                  value={
                                    selectedTechnicians[order.id] ??
                                    order.technician?.id ??
                                    order.technicianId ??
                                    ""
                                  }
                                  onChange={(e) =>
                                    setSelectedTechnicians((previous) => ({
                                      ...previous,
                                      [order.id]: e.target.value,
                                    }))
                                  }
                                >
                                  <option value="">
                                    Select technician
                                  </option>

                                  {technicians.map((technician) => (
                                    <option
                                      key={technician.id}
                                      value={technician.id}
                                    >
                                      {technician.name ||
                                        technician.fullName ||
                                        technician.email ||
                                        `Technician #${technician.id}`}
                                    </option>
                                  ))}
                                </select>

                                <button
                                  type="button"
                                  className="edit-button"
                                  disabled={
                                    assigningOrderId === order.id ||
                                    technicians.length === 0
                                  }
                                  onClick={() =>
                                    handleAssignTechnician(order)
                                  }
                                >
                                  {assigningOrderId === order.id
                                    ? "Assigning..."
                                    : "Assign Technician"}
                                </button>
                              </div>
                            )}
                          </td>
                        )}

                        <td>
                          <span className={getPriorityClass(order.priority)}>
                            {formatText(order.priority)}
                          </span>
                        </td>

                        <td>
                          <span className={getStatusClass(order.status)}>
                            {formatText(order.status)}
                          </span>
                        </td>

                        <td>
                          <span className={getSlaClass(order.slaStatus)}>
                            {formatText(order.slaStatus)}
                          </span>
                        </td>

                        <td>{formatDate(order.createdAt)}</td>

                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="view-button"
                              onClick={() => handleView(order)}
                            >
                              View
                            </button>

                            {!isCustomer &&
                              order.status !== "CLOSED" &&
                              order.status !== "CANCELLED" && (
                                <>
                                  <button
                                    type="button"
                                    className="edit-button"
                                    onClick={() => handleEdit(order)}
                                  >
                                    Edit
                                  </button>

                                  <button
                                    type="button"
                                    className="delete-button"
                                    onClick={() => handleDelete(order)}
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading &&
              !error &&
              filteredWorkOrders.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <h3>No Work Orders Found</h3>
                  <p>
                    {workOrders.length === 0
                      ? isCustomer
                        ? "You don't have any service requests yet."
                        : "There are no work orders available yet."
                      : "No work orders match your current search or filters."}
                  </p>

                  {workOrders.length === 0 && (
                    <button
                      type="button"
                      className="empty-load-button"
                      onClick={loadWorkOrders}
                    >
                      Reload
                    </button>
                  )}
                </div>
              )}
          </div>
        </main>
      </div>
    </>
  );
}

export default WorkOrderList;
