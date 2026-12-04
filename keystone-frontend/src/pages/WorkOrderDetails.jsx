
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/CreateWorkOrder.css";

function WorkOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workOrder, setWorkOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [statusHistory, setStatusHistory] = useState([]);

  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") || "").toUpperCase();

  const isCustomer = role === "CUSTOMER";
  const isTechnician = role === "TECHNICIAN";

  // =====================================================
  // LOAD WORK ORDER
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const fetchWorkOrder = async () => {
      try {
        const response = await fetch(
          `https://keystone-backend-afjc.onrender.com/api/workorders/${id}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || data.error || "Failed to load work order"
          );
        }

        if (!cancelled) {
          setWorkOrder(data);
          setError("");
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load work order.");
          setLoading(false);
        }
      }
    };

    fetchWorkOrder();

    const intervalId = setInterval(fetchWorkOrder, 3000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [id, token]);

  // =====================================================
  // LOAD STATUS HISTORY
  // =====================================================

  useEffect(() => {
    if (!id || !token) return;

    let cancelled = false;

    const loadStatusHistory = async () => {
      try {
        const response = await fetch(
          `https://keystone-backend-afjc.onrender.com/api/workorders/${id}/history`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || data.error || "Failed to load status history"
          );
        }

        if (!cancelled) {
          setStatusHistory(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Load status history error:", err);
      }
    };

    loadStatusHistory();

    const intervalId = setInterval(loadStatusHistory, 3000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [id, token]);

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDateTime = (value) => {
    if (!value) return "-";

    try {
      return new Date(value).toLocaleString("en-IN", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return value;
    }
  };

  // =====================================================
  // FORMAT STATUS
  // =====================================================

  const formatStatus = (value) => {
    if (!value) return "-";

    return value
      .toString()
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // =====================================================
  // FORMAT PRIORITY
  // =====================================================

  const formatPriority = (value) => {
    if (!value) return "-";

    return value
      .toString()
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  // =====================================================
  // UPDATE STATUS - DEBUGGING ENABLED
  // =====================================================

  const updateStatus = async (newStatus) => {
    if (!workOrder || updating) {
      console.warn("[FIELD ACTION] Update skipped", {
        workOrderId: workOrder?.id,
        requestedStatus: newStatus,
        updating,
      });
      return;
    }

    console.log("[FIELD ACTION] Update requested", {
      workOrderId: workOrder.id,
      currentStatus: workOrder.status,
      requestedStatus: newStatus,
      time: new Date().toISOString(),
    });

    console.trace("[FIELD ACTION] updateStatus call stack");

    try {
      setUpdating(true);
      setActionMessage("");

      const response = await fetch(
        `https://keystone-backend-afjc.onrender.com/api/workorders/${workOrder.id}/status?status=${encodeURIComponent(newStatus)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      const data = await response.json();

      console.log("[FIELD ACTION] Backend response", {
        workOrderId: workOrder.id,
        requestedStatus: newStatus,
        httpStatus: response.status,
        returnedStatus: data.status,
        time: new Date().toISOString(),
      });

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to update work order status"
        );
      }

      setWorkOrder(data);

      setActionMessage(
        `Work order status updated to ${formatStatus(newStatus)}.`
      );
    } catch (err) {
      console.error("[FIELD ACTION] Status update error:", err);

      setActionMessage(
        err.message || "Failed to update work order status."
      );
    } finally {
      setUpdating(false);
    }
  };

  // =====================================================
  // ROLE-BASED TECHNICIAN ACTIONS
  // =====================================================

  const canStart =
    isTechnician && workOrder?.status === "ASSIGNED";

  const canHold =
    isTechnician && workOrder?.status === "IN_PROGRESS";

  const canResume =
    isTechnician && workOrder?.status === "ON_HOLD";

  const canComplete =
    isTechnician && workOrder?.status === "IN_PROGRESS";

  const canClose =
    (role === "ADMIN" || role === "MANAGER") &&
    workOrder?.status === "COMPLETED";

  // =====================================================
  // DELETE WORK ORDER
  // =====================================================

  const handleDelete = async () => {
    if (!workOrder || isCustomer) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete work order "${workOrder.workOrderCode}"?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `https://keystone-backend-afjc.onrender.com/api/workorders/${workOrder.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      const text = await response.text();

      if (!response.ok) {
        throw new Error(text || "Failed to delete work order");
      }

      alert("Work order deleted successfully!");
      navigate("/workorders");
    } catch (err) {
      console.error("Delete error:", err);
      alert(err.message || "Failed to delete work order");
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="workorders-details-page">
        <Navbar />
        <Sidebar />
        <h2>Loading Work Order...</h2>
      </div>
    );
  }

  // =====================================================
  // ERROR / NOT FOUND
  // =====================================================

  if (error || !workOrder) {
    return (
      <div className="workorders-details-page">
        <Navbar />
        <Sidebar />

        <h2>{error || "Work order not found."}</h2>

        <div
          className="details-actions"
          style={{ maxWidth: "950px", margin: "20px auto" }}
        >
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/workorders")}
          >
            ← Back to Work Orders
          </button>
        </div>
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="workorders-details-page">
      <Navbar />
      <Sidebar />

      <div className="details-card">
        {/* BASIC DETAILS */}

        <h1>{workOrder.title || workOrder.workOrderCode}</h1>

        <div className="details-item">
          <strong>Work Order Code</strong>
          <span>{workOrder.workOrderCode || "-"}</span>
        </div>

        <div className="details-item">
          <strong>Status</strong>
          <span>{formatStatus(workOrder.status)}</span>
        </div>

        <div className="details-item">
          <strong>Priority</strong>
          <span>{formatPriority(workOrder.priority)}</span>
        </div>

        <div className="details-item">
          <strong>Description</strong>
          <span>{workOrder.description || "-"}</span>
        </div>

        <div className="details-item">
          <strong>Customer</strong>
          <span>
            {workOrder.customerName || workOrder.customer?.name || "-"}
          </span>
        </div>

        <div className="details-item">
          <strong>Site</strong>
          <span>{workOrder.siteName || workOrder.site?.name || "-"}</span>
        </div>

        <div className="details-item">
          <strong>Technician</strong>
          <span>
            {workOrder.technicianName
              ? `${workOrder.technicianName} (${
                  workOrder.technicianEmail || "No email"
                })`
              : "Not assigned"}
          </span>
        </div>

        <div className="details-item">
          <strong>SLA Due</strong>
          <span>{formatDateTime(workOrder.slaDueDate)}</span>
        </div>

        <div className="details-item">
          <strong>SLA Status</strong>
          <span>{formatStatus(workOrder.slaStatus)}</span>
        </div>

        {/* TOTALS */}

        <div className="details-item">
          <strong>Parts Cost</strong>
          <span>₹{Number(workOrder.partsCost ?? 0).toFixed(2)}</span>
        </div>

        <div className="details-item">
          <strong>Labour Minutes</strong>
          <span>{Number(workOrder.labourMinutes ?? 0)} minutes</span>
        </div>

        <div className="details-item">
          <strong>Created</strong>
          <span>{formatDateTime(workOrder.createdAt)}</span>
        </div>

        {/* STATUS HISTORY */}

        <div className="status-history-section">
          <h2>Status History</h2>

          {statusHistory.length === 0 ? (
            <p>No status history available.</p>
          ) : (
            <div className="status-history-list">
              {statusHistory.map((item, index) => (
                <div
                  className="status-history-item"
                  key={
                    item.id ??
                    `${item.changedAt}-${item.toStatus}-${index}`
                  }
                >
                  <div className="status-history-status">
                    <strong>
                      {item.fromStatus
                        ? formatStatus(item.fromStatus)
                        : "Created"}{" "}
                      → {formatStatus(item.toStatus)}
                    </strong>
                  </div>

                  <div className="status-history-note">
                    {item.note || "Status updated"}
                  </div>

                  <div className="status-history-meta">
                    Changed by: {item.changedBy || "-"}
                    {" • "}
                    {formatDateTime(item.changedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TECHNICIAN FIELD ACTIONS */}

        {isTechnician && (
          <div className="field-actions">
            <h2>Field Work Actions</h2>

            <p className="field-status-text">
              Current status:{" "}
              <strong>{formatStatus(workOrder.status)}</strong>
            </p>

            <div className="field-action-buttons">
              {canStart && (
                <button
                  type="button"
                  className="field-btn start-btn"
                  disabled={updating}
                  onClick={() => {
                    console.log("[BUTTON] Start Work clicked", {
                      workOrderId: workOrder.id,
                    });
                    updateStatus("IN_PROGRESS");
                  }}
                >
                  ▶ Start Work
                </button>
              )}

              {canHold && (
                <button
                  type="button"
                  className="field-btn hold-btn"
                  disabled={updating}
                  onClick={() => {
                    console.log("[BUTTON] Put On Hold clicked", {
                      workOrderId: workOrder.id,
                    });
                    updateStatus("ON_HOLD");
                  }}
                >
                  ⏸ Put On Hold
                </button>
              )}

              {canResume && (
                <button
                  type="button"
                  className="field-btn resume-btn"
                  disabled={updating}
                  onClick={() => {
                    console.log("[BUTTON] Resume Work clicked", {
                      workOrderId: workOrder.id,
                    });
                    updateStatus("IN_PROGRESS");
                  }}
                >
                  ▶ Resume Work
                </button>
              )}

            {canComplete && (
  <button
    type="button"
    className="field-btn complete-btn"
    disabled={updating}
    onClick={() => {
  console.log("[BUTTON] Complete Work clicked", {
    workOrderId: workOrder.id,
    currentStatus: workOrder.status,
    time: new Date().toISOString(),
  });

  const confirmed = window.confirm(
    `Are you sure you want to complete work order ${workOrder.workOrderCode}?`
  );

  if (confirmed) {
    updateStatus("COMPLETED");
  } else {
    console.log("[FIELD ACTION] Completion cancelled", {
      workOrderId: workOrder.id,
    });
  }
}}
  >
    ✓ Complete Work
  </button>
)} 

              {workOrder.status === "COMPLETED" && (
                <div className="completed-message">
                  ✓ Work order completed
                </div>
              )}
            </div>

            {actionMessage && (
              <div className="action-message">{actionMessage}</div>
            )}
          </div>
        )}

        {/* PARTS / TIME LOG SHORTCUTS */}

        {!isCustomer && (
          <div className="field-tools">
            <h2>Field Service</h2>

            <div className="field-tool-buttons">
              <button
                type="button"
                className="tool-btn"
                onClick={() =>
                  navigate(`/part-usages?workOrderId=${workOrder.id}`)
                }
              >
                🔧 Log Parts
              </button>

              <button
                type="button"
                className="tool-btn"
                onClick={() =>
                  navigate(`/time-logs?workOrderId=${workOrder.id}`)
                }
              >
                ⏱ Log Time
              </button>
            </div>
          </div>
        )}

        {/* NORMAL ACTIONS */}

        <div className="details-actions">
          {canClose && (
            <button
              type="button"
              className="edit-btn"
              disabled={updating}
              onClick={() => {
                console.log("[BUTTON] Close Work Order clicked", {
                  workOrderId: workOrder.id,
                });

                const confirmed = window.confirm(
                  "Are you sure you want to close this completed work order?"
                );

                if (confirmed) {
                  updateStatus("CLOSED");
                }
              }}
            >
              {updating ? "Closing..." : "Close Work Order"}
            </button>
          )}

          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/workorders")}
          >
            ← Back
          </button>

          {!isCustomer &&
            !isTechnician &&
            workOrder.status !== "CLOSED" &&
            workOrder.status !== "CANCELLED" && (
              <>
                <button
                  type="button"
                  className="edit-btn"
                  onClick={() =>
                    navigate(`/workorders/edit/${workOrder.id}`)
                  }
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="delete-btn"
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </>
            )}
        </div>
      </div>
    </div>
  );
}

export default WorkOrderDetails;

