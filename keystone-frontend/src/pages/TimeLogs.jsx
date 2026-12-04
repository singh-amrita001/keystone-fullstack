import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import {
  getTimeLogs,
  createTimeLog,
} from "../services/timeLogService";
import { getWorkOrders } from "../services/workOrderService";
import "../styles/TimeLog.css";

const TimeLog = () => {
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(window.location.search);
  const workOrderIdFromUrl = queryParams.get("workOrderId");

  const [timeLogs, setTimeLogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const pageSize = 10;

  const [workOrders, setWorkOrders] = useState([]);

  const [currentUserName, setCurrentUserName] = useState(
    localStorage.getItem("name") ||
      localStorage.getItem("username") ||
      localStorage.getItem("email") ||
      "Current User"
  );

  const [currentUserRole, setCurrentUserRole] = useState(
    (localStorage.getItem("role") || "").toUpperCase()
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    technicianId: "current",
    workOrderId: workOrderIdFromUrl
      ? String(workOrderIdFromUrl)
      : "",
    minutes: "",
    note: "",
  });

  const extractData = (response, possibleKeys = []) => {
    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response?.content)) {
      return response.content;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    if (Array.isArray(response?.data?.content)) {
      return response.data.content;
    }

    for (const key of possibleKeys) {
      if (Array.isArray(response?.[key])) {
        return response[key];
      }

      if (Array.isArray(response?.data?.[key])) {
        return response.data[key];
      }
    }

    return [];
  };

const loadTimeLogs = async (page = currentPage) => {
  setLoading(true);

  try {
    setError("");

    const response = await getTimeLogs(page, pageSize);

    const pageData =
      Array.isArray(response?.content)
        ? response
        : Array.isArray(response?.data?.content)
          ? response.data
          : Array.isArray(response?.data?.data?.content)
            ? response.data.data
            : response;

    const data = extractData(pageData, ["timeLogs", "logs"]);

    setTimeLogs(data);
    setCurrentPage(pageData?.number ?? page);
    setTotalPages(pageData?.totalPages ?? 1);
    setTotalRecords(pageData?.totalElements ?? data.length);
  } catch (err) {
    console.error("Load time logs error:", err);

    setError(
      err?.response?.data?.message ||
        err?.message ||
        "Failed to load time logs."
    );
  } finally {
    setLoading(false);
  }
};



  const loadWorkOrders = async () => {
    try {
      const response = await getWorkOrders(0, "", "id");

      console.log("TIME LOG WORK ORDER API RESPONSE:", response);

      const data = extractData(response, ["workOrders"]);

      console.log("TIME LOG WORK ORDER DATA:", data);

      setWorkOrders(data);

      if (workOrderIdFromUrl) {
        const exists = data.some(
          (workOrder) =>
            String(workOrder.id) === String(workOrderIdFromUrl)
        );

        if (exists) {
          setFormData((previous) => ({
            ...previous,
            workOrderId: String(workOrderIdFromUrl),
          }));
        }
      }
    } catch (err) {
      console.error("Load work orders error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load work orders."
      );
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const name =
          localStorage.getItem("name") ||
          localStorage.getItem("username") ||
          localStorage.getItem("email") ||
          "Current User";

        const role = (localStorage.getItem("role") || "").toUpperCase();

        setCurrentUserName(name);
        setCurrentUserRole(role);

        await Promise.all([loadTimeLogs(), loadWorkOrders()]);
      } catch (err) {
        console.error("Initial TimeLog load error:", err);

        setError(err?.message || "Failed to load time logs.");
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccessMessage("");

      await Promise.all([loadTimeLogs(), loadWorkOrders()]);

      setSuccessMessage("Time logs refreshed successfully.");
    } catch (err) {
      console.error("Refresh error:", err);

      setError(err?.message || "Failed to refresh time logs.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = async () => {
    if (currentUserRole !== "TECHNICIAN") {
      setError("Only technicians can add time logs.");
      return;
    }

    setError("");
    setSuccessMessage("");

    await loadWorkOrders();

    setFormData({
      technicianId: "current",
      workOrderId: workOrderIdFromUrl
        ? String(workOrderIdFromUrl)
        : "",
      minutes: "",
      note: "",
    });

    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);

    setFormData({
      technicianId: "current",
      workOrderId: workOrderIdFromUrl
        ? String(workOrderIdFromUrl)
        : "",
      minutes: "",
      note: "",
    });

    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateTimeLog = async (e) => {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    if (currentUserRole !== "TECHNICIAN") {
      setError("Only technicians can add time logs.");
      return;
    }

    if (!formData.workOrderId) {
      setError("Please select a work order.");
      return;
    }

    const minutes = Number(formData.minutes);

    if (!Number.isInteger(minutes) || minutes <= 0) {
      setError("Minutes must be a positive whole number.");
      return;
    }

    const payload = {
      workOrderId: Number(formData.workOrderId),
      minutes,
      note: formData.note.trim(),
    };

    console.log("CREATE TIME LOG PAYLOAD:", payload);

    try {
      setSaving(true);

      await createTimeLog(payload);
      await loadTimeLogs();

      setSuccessMessage("Time log added successfully.");

      setFormData({
        technicianId: "current",
        workOrderId: workOrderIdFromUrl
          ? String(workOrderIdFromUrl)
          : "",
        minutes: "",
        note: "",
      });
    } catch (err) {
      console.error("Create time log error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create time log."
      );
    } finally {
      setSaving(false);
    }
  };

  const getTechnicianName = (timeLog) => {
    if (timeLog.technician?.name) {
      return timeLog.technician.name;
    }

    if (timeLog.technicianName) {
      return timeLog.technicianName;
    }

    if (timeLog.technician?.email) {
      return timeLog.technician.email;
    }

    if (timeLog.technicianEmail) {
      return timeLog.technicianEmail;
    }

    return "Unknown";
  };

  const getWorkOrderCode = (timeLog) => {
    if (timeLog.workOrder?.workOrderCode) {
      return timeLog.workOrder.workOrderCode;
    }

    if (timeLog.workOrder?.workOrderNumber) {
      return timeLog.workOrder.workOrderNumber;
    }

    if (timeLog.workOrderCode) {
      return timeLog.workOrderCode;
    }

    const id = timeLog.workOrderId || timeLog.workOrder?.id;

    const workOrder = workOrders.find(
      (item) => String(item.id) === String(id)
    );

    if (workOrder) {
      return (
        workOrder.workOrderCode ||
        workOrder.workOrderNumber ||
        `WO-${workOrder.id}`
      );
    }

    return id ? `WO-${id}` : "-";
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "-";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleString();
  };

  const formatHours = (minutes) => {
    const value = Number(minutes || 0);
    return (value / 60).toFixed(2);
  };

  const handleBackToWorkOrder = () => {
    const selectedWorkOrderId =
      formData.workOrderId || workOrderIdFromUrl;

    if (selectedWorkOrderId) {
      navigate(`/workorders/${selectedWorkOrderId}`);
    } else {
      navigate("/workorders");
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <Navbar />

        <div className="page-content">
          <div className="page-header">
            <div>
              <h1>Time Logs</h1>
              <p>Track technician labour time against work orders.</p>
            </div>

            <div className="page-header-actions">
              <button
                type="button"
                onClick={handleBackToWorkOrder}
                className="back-button"
              >
                ← Back to Work Order
              </button>

              {currentUserRole === "TECHNICIAN" && (
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                >
                  + Add Time Log
                </button>
              )}

              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
              >
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="error-message">{error}</div>
          )}

          {successMessage && (
            <div className="success-message">
              {successMessage}
            </div>
          )}

          <div className="info-card">
            <strong>Current User:</strong>{" "}
            {currentUserName}
            <span>
              {" "} | Role: {currentUserRole || "Not Available"}
            </span>
          </div>

          <div className="table-card">
            <div className="table-header">
              <h2>Time Log Records</h2>
              <span>Total Records: {totalRecords}</span>
            </div>

            {loading && timeLogs.length === 0 ? (
              <p>Loading time logs...</p>
            ) : timeLogs.length === 0 ? (
              <p>No time log records found.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Technician</th>
                      <th>Work Order</th>
                      <th>Date</th>
                      <th>Minutes</th>
                      <th>Hours</th>
                      <th>Description</th>
                    </tr>
                  </thead>

                  <tbody>
                    {timeLogs.map((timeLog) => (
                      <tr key={timeLog.id}>
                        <td>{timeLog.id}</td>
                        <td>{getTechnicianName(timeLog)}</td>
                        <td>{getWorkOrderCode(timeLog)}</td>
                        <td>
                          {formatDate(
                            timeLog.createdAt ||
                              timeLog.date ||
                              timeLog.loggedAt
                          )}
                        </td>
                        <td>{timeLog.minutes ?? 0}</td>
                        <td>{formatHours(timeLog.minutes)}</td>
                        <td>
                          {timeLog.note ||
                            timeLog.description ||
                            "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {totalPages > 1 && (
             
<div className="pagination-controls">
  <button
    type="button"
    onClick={() => loadTimeLogs(currentPage - 1)}
    disabled={loading || currentPage <= 0}
  >
    Previous
  </button>

  <span>
    Page {currentPage + 1} of {totalPages}
  </span>

  <button
    type="button"
    onClick={() => loadTimeLogs(currentPage + 1)}
    disabled={loading || currentPage >= totalPages - 1}
  >
    Next
  </button>
</div>

            )}
          </div>

          {showAddModal && (
            <div className="modal-overlay">
              <div className="modal">
                <div className="modal-header">
                  <h2>Add Time Log</h2>

                  <button
                    type="button"
                    onClick={handleCloseAddModal}
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleCreateTimeLog}>
                  <div className="form-group">
                    <label>Technician</label>
                    <input
                      type="text"
                      value={currentUserName}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="workOrderId">
                      Work Order
                    </label>

                    <select
                      id="workOrderId"
                      name="workOrderId"
                      value={formData.workOrderId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Work Order</option>

                      {workOrders.length === 0 ? (
                        <option value="" disabled>
                          No work orders available
                        </option>
                      ) : (
                        workOrders.map((workOrder) => (
                          <option
                            key={workOrder.id}
                            value={workOrder.id}
                          >
                            {workOrder.workOrderCode ||
                              workOrder.workOrderNumber ||
                              `WO-${workOrder.id}`}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="minutes">Minutes</label>
                    <input
                      id="minutes"
                      name="minutes"
                      type="number"
                      min="1"
                      step="1"
                      value={formData.minutes}
                      onChange={handleChange}
                      placeholder="Enter minutes"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="note">Description</label>
                    <textarea
                      id="note"
                      name="note"
                      value={formData.note}
                      onChange={handleChange}
                      placeholder="Enter description"
                      rows="4"
                    />
                  </div>

                  <div className="modal-actions">
                    <button
                      type="button"
                      onClick={handleCloseAddModal}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={
                        saving || !formData.workOrderId
                      }
                    >
                      {saving ? "Saving..." : "Add Time Log"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimeLog;