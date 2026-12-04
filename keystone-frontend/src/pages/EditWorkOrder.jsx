
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  getWorkOrderById,
  updateWorkOrder,
  updateWorkOrderStatus,
} from "../services/workOrderService";

import "../styles/EditWorkOrder.css";

function EditWorkOrder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const role = (
    localStorage.getItem("role") || ""
  ).toUpperCase();

  const isTechnician = role === "TECHNICIAN";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentStatus, setCurrentStatus] = useState("NEW");

  const [formData, setFormData] = useState({
    workOrderCode: "",
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "NEW",
    slaDueDate: "",
  });

  // =====================================================
  // LOAD WORK ORDER
  // =====================================================

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);

        const response = await getWorkOrderById(id);
        const data = response.data;

        if (!isMounted) return;

        const status = data.status || "NEW";

        setCurrentStatus(status);

        setFormData({
          workOrderCode: data.workOrderCode || "",
          title: data.title || "",
          description: data.description || "",
          priority: data.priority || "MEDIUM",
          status,
          slaDueDate: data.slaDueDate
            ? data.slaDueDate.substring(0, 16)
            : "",
        });
      } catch (error) {
        console.error("Failed to load work order:", error);

        if (isMounted) {
          alert(
            error.response?.data?.message ||
              "Failed to load work order."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // =====================================================
  // ERROR MESSAGE
  // =====================================================

  const getErrorMessage = (error) => {
    const data = error.response?.data;

    if (typeof data === "string") {
      return data;
    }

    return (
      data?.message ||
      data?.error ||
      error.message ||
      "Failed to update work order."
    );
  };

  // =====================================================
  // UPDATE WORK ORDER
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      // Fetch the latest work order status.
      const currentResponse = await getWorkOrderById(id);
      const currentData = currentResponse.data;

      const backendStatus = currentData.status;
      const selectedStatus = formData.status;

      console.log("Backend status:", backendStatus);
      console.log("Selected status:", selectedStatus);
      console.log("Logged-in role:", role);

      if (isTechnician) {
        // Technicians can update status only.
        if (backendStatus === selectedStatus) {
          alert("Please select a different status.");
          return;
        }

        // The backend must validate technician assignment
        // and whether this status transition is permitted.
console.log("STATUS UPDATE REQUEST:", {
  workOrderId: id,
  selectedStatus,
  backendStatus,
});





        await updateWorkOrderStatus(id, selectedStatus);
      } else {
        // Internal staff can update work order details.
        const updateData = {
          workOrderCode: formData.workOrderCode,
          title: formData.title,
          description: formData.description,
          priority: formData.priority,
          slaDueDate: formData.slaDueDate || null,
        };

        await updateWorkOrder(id, updateData);

        // Update status separately so history is recorded.
        if (backendStatus !== selectedStatus) {
          await updateWorkOrderStatus(id, selectedStatus);
        }
      }

      alert("Work order updated successfully.");

      navigate(`/workorders/${id}`);
    } catch (error) {
      console.error("Update failed:", error);
      alert(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING STATE
  // =====================================================

  if (loading) {
    return (
      <>
        <Navbar />
        <Sidebar />

        <div className="edit-workorder-layout">
          <main className="edit-workorder-page">
            <div className="edit-workorder-header">
              <span className="edit-workorder-eyebrow">
                WORK ORDER MANAGEMENT
              </span>

              <h1>Loading Work Order...</h1>

              <p>
                Please wait while the work order information
                is being loaded.
              </p>
            </div>

            <div className="edit-workorder-form-card">
              <div className="edit-workorder-empty-state">
                <div className="edit-workorder-spinner"></div>

                <h3>Loading Work Order...</h3>
                <p>Please wait.</p>
              </div>
            </div>
          </main>
        </div>
      </>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <>
      <Navbar />
      <Sidebar />

      <div className="edit-workorder-layout">
        {/* BACKGROUND */}

        <div className="edit-workorder-bg-grid"></div>
        <div className="edit-workorder-orb edit-workorder-orb-one"></div>
        <div className="edit-workorder-orb edit-workorder-orb-two"></div>
        <div className="edit-workorder-orb edit-workorder-orb-three"></div>

        {/* MAIN CONTENT */}

        <main className="edit-workorder-page">
          {/* HEADER */}

          <div className="edit-workorder-header">
            <span className="edit-workorder-eyebrow">
              WORK ORDER MANAGEMENT
            </span>

            <h1>
              {isTechnician
                ? "Update Work Order Status"
                : "Edit Work Order"}
            </h1>

            <p>
              {isTechnician
                ? "Manage the status of your assigned work order."
                : "Update work order details, priority, status and SLA information."}
            </p>
          </div>

          {/* FORM CARD */}

          <div className="edit-workorder-form-card">
            <div className="edit-workorder-section-title">
              <div className="edit-workorder-section-icon">
                ✏️
              </div>

              <div>
                {isTechnician
                  ? "Work Order Status"
                  : "Edit Work Order Details"}
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="edit-workorder-form-grid">
                {/* WORK ORDER CODE */}

                <div className="edit-workorder-form-group">
                  <label>Work Order Code</label>

                  <input
                    type="text"
                    name="workOrderCode"
                    value={formData.workOrderCode}
                    onChange={handleChange}
                    disabled={isTechnician || saving}
                    required
                  />
                </div>

                {/* TITLE */}

                <div className="edit-workorder-form-group">
                  <label>Title</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    disabled={isTechnician || saving}
                    required
                  />
                </div>

                {/* DESCRIPTION: INTERNAL STAFF ONLY */}

                {!isTechnician && (
                  <div className="edit-workorder-form-group edit-workorder-full-width">
                    <label>Description</label>

                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="5"
                      disabled={saving}
                    />
                  </div>
                )}

                {/* PRIORITY: INTERNAL STAFF ONLY */}

                {!isTechnician && (
                  <div className="edit-workorder-form-group">
                    <label>Priority</label>

                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleChange}
                      disabled={saving}
                      required
                    >
                      <option value="LOW">LOW</option>
                      <option value="MEDIUM">MEDIUM</option>
                      <option value="HIGH">HIGH</option>
                    </select>
                  </div>
                )}

                {/* STATUS */}

                <div className="edit-workorder-form-group">
                  <label>
                    {isTechnician
                      ? "Change Status To"
                      : "Status"}
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  >
                    {isTechnician ? (
                      <>
                        {currentStatus === "ASSIGNED" && (
                          <option value="IN_PROGRESS">
                            IN PROGRESS — Start Work
                          </option>
                        )}

                        {currentStatus === "IN_PROGRESS" && (
                          <>
                            <option value="ON_HOLD">
                              ON HOLD — Pause Work
                            </option>

                            <option value="COMPLETED">
                              COMPLETED — Finish Work
                            </option>
                          </>
                        )}

                        {currentStatus === "ON_HOLD" && (
                          <option value="IN_PROGRESS">
                            IN PROGRESS — Resume Work
                          </option>
                        )}

                        {formData.status === currentStatus && (
                          <option value={currentStatus}>
                            {currentStatus.replaceAll("_", " ")}
                            {" — Current Status"}
                          </option>
                        )}
                      </>
                    ) : (
                      <>
                        <option value="NEW">NEW</option>
                        <option value="ASSIGNED">ASSIGNED</option>
                        <option value="IN_PROGRESS">IN PROGRESS</option>
                        <option value="ON_HOLD">ON HOLD</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CLOSED">CLOSED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </>
                    )}
                  </select>

                  {isTechnician && (
                    <small>
                      Only permitted status transitions are shown.
                    </small>
                  )}
                </div>

                {/* SLA DUE DATE: INTERNAL STAFF ONLY */}

                {!isTechnician && (
                  <div className="edit-workorder-form-group">
                    <label>SLA Due Date</label>

                    <input
                      type="datetime-local"
                      name="slaDueDate"
                      value={formData.slaDueDate}
                      onChange={handleChange}
                      disabled={saving}
                    />
                  </div>
                )}
              </div>

              {/* BUTTONS */}

              <div className="edit-workorder-form-actions">
                <button
                  type="button"
                  className="edit-workorder-cancel-button"
                  onClick={() => navigate(`/workorders/${id}`)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="edit-workorder-submit-button"
                  disabled={saving}
                >
                  {saving
                    ? "Updating..."
                    : isTechnician
                      ? "Update Status"
                      : "Update Work Order"}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </>
  );
}

export default EditWorkOrder;
