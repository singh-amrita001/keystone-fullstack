import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  getPartUsages,
  createPartUsage,
  updatePartUsage,
  deletePartUsage,
} from "../services/partUsageService";

import { getParts } from "../services/partService";
import { getWorkOrders } from "../services/workOrderService";

import "../styles/PartUsages.css";

const PartUsages = () => {
  const navigate = useNavigate();

  const [partUsages, setPartUsages] = useState([]);
  const [parts, setParts] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);

  const [partId, setPartId] = useState("");
  const [workOrderId, setWorkOrderId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitCost, setUnitCost] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // PAGINATION
  // =====================================================

  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 5;

  const totalPages = Math.max(
    1,
    Math.ceil(partUsages.length / pageSize)
  );

  // Keep the displayed page valid if records are deleted.
  // This does not call setState inside an effect.
  const safePage = Math.min(currentPage, totalPages - 1);

  const visiblePartUsages = partUsages.slice(
    safePage * pageSize,
    (safePage + 1) * pageSize
  );

  // =====================================================
  // CURRENT USER ROLE
  // =====================================================

  const userRole = String(
    localStorage.getItem("role") || ""
  ).toUpperCase();

  const isAdminOrDispatcher = [
    "ADMIN",
    "DISPATCHER",
  ].includes(userRole);

  const isTechnician = userRole === "TECHNICIAN";

  // =====================================================
  // GET WORK ORDER ID FROM URL
  // =====================================================

  const queryParams = new URLSearchParams(
    window.location.search
  );

  const workOrderIdFromUrl =
    queryParams.get("workOrderId");

  // =====================================================
  // FINAL WORK ORDER STATUSES
  // =====================================================

  const finalStatuses = [
    "COMPLETED",
    "CLOSED",
    "CANCELLED",
  ];

  // =====================================================
  // LOAD PART USAGES
  // =====================================================

  const loadPartUsages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPartUsages();
      const payload = response?.data ?? response;

      let data = [];

      if (Array.isArray(payload)) {
        data = payload;
      } else if (Array.isArray(payload?.content)) {
        data = payload.content;
      } else if (Array.isArray(payload?.data)) {
        data = payload.data;
      } else if (Array.isArray(payload?.data?.content)) {
        data = payload.data.content;
      } else if (Array.isArray(payload?.partUsages)) {
        data = payload.partUsages;
      }

      setPartUsages(data);
    } catch (err) {
      console.error("Load part usages error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load part usages."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOAD PARTS
  // =====================================================

  const loadParts = async () => {
    try {
      const response = await getParts();
      const payload = response?.data ?? response;

      let data = [];

      if (Array.isArray(payload)) {
        data = payload;
      } else if (Array.isArray(payload?.content)) {
        data = payload.content;
      } else if (Array.isArray(payload?.data)) {
        data = payload.data;
      } else if (Array.isArray(payload?.data?.content)) {
        data = payload.data.content;
      } else if (Array.isArray(payload?.parts)) {
        data = payload.parts;
      }

      setParts(data);
    } catch (err) {
      console.error("Load parts error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load parts."
      );
    }
  };

  // =====================================================
  // LOAD WORK ORDERS
  // =====================================================

  const loadWorkOrders = async () => {
    try {
      const response = await getWorkOrders(0, "ALL", "id");

      console.log("API BASE URL:", response.config?.baseURL);
      console.log("API REQUEST:", response.config?.url);
      console.log("API STATUS:", response.status);
      console.log("API RESPONSE:", response.data);

      const payload = response?.data ?? response;

      let data = [];

      if (Array.isArray(payload)) {
        data = payload;
      } else if (Array.isArray(payload?.content)) {
        data = payload.content;
      } else if (Array.isArray(payload?.data)) {
        data = payload.data;
      } else if (Array.isArray(payload?.data?.content)) {
        data = payload.data.content;
      } else if (Array.isArray(payload?.workOrders)) {
        data = payload.workOrders;
      }

      console.log("LOGGED-IN ROLE:", userRole);

      console.table(
        data.map((workOrder) => ({
          id: workOrder.id,
          code: workOrder.workOrderCode,
          technicianId: workOrder.technicianId,
          status: workOrder.status,
        }))
      );

      console.log("WORK ORDER COUNT:", data.length);

      setWorkOrders(data);

      // Preserve URL-selected work order if it is valid.
      if (workOrderIdFromUrl) {
        const selectedWorkOrder = data.find(
          (workOrder) =>
            String(workOrder.id) === String(workOrderIdFromUrl)
        );

        if (
          selectedWorkOrder &&
          !finalStatuses.includes(
            String(selectedWorkOrder.status || "").toUpperCase()
          )
        ) {
          setWorkOrderId(String(workOrderIdFromUrl));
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

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([
        loadPartUsages(),
        loadParts(),
        loadWorkOrders(),
      ]);
    };

    loadInitialData();
  }, []);

  // =====================================================
  // GET WORK ORDER BY ID
  // =====================================================

  const getWorkOrderById = (id) => {
    return workOrders.find(
      (workOrder) => String(workOrder.id) === String(id)
    );
  };

  // =====================================================
  // CHECK WHETHER WORK ORDER IS FINAL
  // =====================================================

  const isFinalWorkOrder = (workOrder) => {
    const status = String(
      workOrder?.status || ""
    ).toUpperCase();

    return finalStatuses.includes(status);
  };

  // =====================================================
  // GET WORK ORDER FROM PART USAGE
  // =====================================================

  const getPartUsageWorkOrder = (partUsage) => {
    const id =
      partUsage.workOrderId ||
      partUsage.workOrder?.id;

    const listedWorkOrder = getWorkOrderById(id);

    return {
      ...(listedWorkOrder || {}),
      ...(partUsage.workOrder || {}),
    };
  };

  // =====================================================
  // CHECK WHETHER PART USAGE CAN BE MANAGED
  // =====================================================

  const canManagePartUsage = (partUsage) => {
    const workOrder = getPartUsageWorkOrder(partUsage);

    if (!workOrder.id) {
      return false;
    }

    return !isFinalWorkOrder(workOrder);
  };

  // =====================================================
  // AVAILABLE WORK ORDERS FOR FORM
  // =====================================================

  const availableWorkOrders = workOrders.filter(
    (workOrder) => !isFinalWorkOrder(workOrder)
  );

  // =====================================================
  // CHECK SELECTED WORK ORDER
  // =====================================================

  const selectedWorkOrder = getWorkOrderById(workOrderId);

  const selectedWorkOrderIsFinal =
    isFinalWorkOrder(selectedWorkOrder);

  // =====================================================
  // CLEAR FORM
  // =====================================================

  const clearForm = () => {
    setPartId("");
    setWorkOrderId(workOrderIdFromUrl || "");
    setQuantity("");
    setUnitCost("");
    setEditingId(null);
  };

  // =====================================================
  // SUBMIT - CREATE / UPDATE PART USAGE
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!partId) {
      setError("Please select a part.");
      return;
    }

    if (!workOrderId) {
      setError("Please select a work order.");
      return;
    }

    if (selectedWorkOrderIsFinal) {
      setError(
        "Part usage cannot be changed for a completed, closed or cancelled work order."
      );
      return;
    }

    const quantityValue = Number(quantity);
    const unitCostValue = Number(unitCost);

    if (!quantity || quantityValue <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    if (unitCost === "" || unitCostValue < 0) {
      setError("Unit cost cannot be negative.");
      return;
    }

    const totalCost = quantityValue * unitCostValue;

    const partUsage = {
      partId: Number(partId),
      workOrderId: Number(workOrderId),
      quantity: quantityValue,
      unitCost: unitCostValue,
      totalCost,
    };

    try {
      setLoading(true);

      if (editingId) {
        await updatePartUsage(editingId, partUsage);

        setSuccess("Part usage updated successfully.");
      } else {
        await createPartUsage(partUsage);

        setSuccess("Part usage added successfully.");
      }

      clearForm();

      // Return to the first page after saving.
      setCurrentPage(0);

      await loadPartUsages();
    } catch (err) {
      console.error("Save part usage error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save part usage."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // EDIT
  // =====================================================

  const handleEdit = (partUsage) => {
    if (!canManagePartUsage(partUsage)) {
      setError(
        "This part usage belongs to a finalised work order and is read-only."
      );
      return;
    }

    setEditingId(partUsage.id);

    setPartId(
      String(partUsage.partId || partUsage.part?.id || "")
    );

    setWorkOrderId(
      String(partUsage.workOrderId || partUsage.workOrder?.id || "")
    );

    setQuantity(
      partUsage.quantity !== undefined &&
        partUsage.quantity !== null
        ? String(partUsage.quantity)
        : ""
    );

    setUnitCost(
      partUsage.unitCost !== undefined &&
        partUsage.unitCost !== null
        ? String(partUsage.unitCost)
        : ""
    );

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =====================================================
  // DELETE
  // =====================================================

  const handleDelete = async (partUsage) => {
    if (!canManagePartUsage(partUsage)) {
      setError(
        "This part usage belongs to a finalised work order and cannot be deleted."
      );
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this part usage?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      await deletePartUsage(partUsage.id);

      setSuccess("Part usage deleted successfully.");

      await loadPartUsages();
    } catch (err) {
      console.error("Delete part usage error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to delete part usage."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // GET PART NAME
  // =====================================================

  const getPartName = (partUsage) => {
    if (partUsage.part?.name) {
      return partUsage.part.name;
    }

    if (partUsage.part?.partName) {
      return partUsage.part.partName;
    }

    const id = partUsage.partId || partUsage.part?.id;

    const part = parts.find(
      (item) => String(item.id) === String(id)
    );

    if (part) {
      return part.name || part.partName || `Part #${id}`;
    }

    return id ? `Part #${id}` : "-";
  };

  // =====================================================
  // GET WORK ORDER DISPLAY
  // =====================================================

  const getWorkOrderDisplay = (partUsage) => {
    if (partUsage.workOrder?.workOrderCode) {
      return partUsage.workOrder.workOrderCode;
    }

    if (partUsage.workOrder?.workOrderNumber) {
      return partUsage.workOrder.workOrderNumber;
    }

    const id = partUsage.workOrderId || partUsage.workOrder?.id;

    const workOrder = getWorkOrderById(id);

    if (workOrder) {
      return (
        workOrder.workOrderCode ||
        workOrder.workOrderNumber ||
        `WO-${workOrder.id}`
      );
    }

    return id ? `WO-${id}` : "-";
  };

  // =====================================================
  // LIVE TOTAL COST
  // =====================================================

  const calculatedTotal =
    Number(quantity || 0) * Number(unitCost || 0);

  // =====================================================
  // BACK TO WORK ORDER
  // =====================================================

  const handleBackToWorkOrder = () => {
    if (workOrderId) {
      navigate(`/workorders/${workOrderId}`);
    } else {
      navigate("/workorders");
    }
  };

  // =====================================================
  // JSX
  // =====================================================

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-content">
        <Navbar />

        <div className="page-content">
          {/* HEADER */}
          <div className="page-header">
            <div>
              <h1>Part Usages</h1>
              <p>Track parts used for work orders.</p>
            </div>

            <button
              type="button"
              onClick={handleBackToWorkOrder}
              className="back-button"
            >
              ← Back to Work Order
            </button>
          </div>

          {/* SUCCESS / ERROR */}
          {error && (
            <div className="error-message">{error}</div>
          )}

          {success && (
            <div className="success-message">{success}</div>
          )}

          {/* FORM */}
          {(isAdminOrDispatcher || isTechnician) && (
            <div className="form-card">
              <h2>
                {editingId ? "Edit Part Usage" : "Add Part Usage"}
              </h2>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="part">Part</label>

                  <select
                    id="part"
                    value={partId}
                    onChange={(e) => setPartId(e.target.value)}
                    required
                  >
                    <option value="">Select Part</option>

                    {parts.map((part) => (
                      <option key={part.id} value={part.id}>
                        {part.name ||
                          part.partName ||
                          `Part #${part.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="workOrder">Work Order</label>

                  <select
                    id="workOrder"
                    value={workOrderId}
                    onChange={(e) => setWorkOrderId(e.target.value)}
                    required
                  >
                    <option value="">Select Work Order</option>

                    {availableWorkOrders.map((workOrder) => (
                      <option
                        key={workOrder.id}
                        value={workOrder.id}
                      >
                        {workOrder.workOrderCode ||
                          workOrder.workOrderNumber ||
                          `WO-${workOrder.id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="quantity">Quantity</label>

                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="unitCost">Unit Cost</label>

                  <input
                    id="unitCost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    placeholder="Enter unit cost"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="totalCost">Total Cost</label>

                  <input
                    id="totalCost"
                    type="text"
                    value={`₹${calculatedTotal.toFixed(2)}`}
                    readOnly
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="submit"
                    disabled={
                      loading || selectedWorkOrderIsFinal
                    }
                  >
                    {loading
                      ? "Saving..."
                      : editingId
                      ? "Update Part Usage"
                      : "Add Part Usage"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      onClick={clearForm}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* TABLE */}
          <div className="table-card">
            <div className="table-header">
              <h2>Part Usage Records</h2>

              <button
                type="button"
                onClick={() => {
                  setCurrentPage(0);
                  loadPartUsages();
                }}
                disabled={loading}
              >
                Refresh
              </button>
            </div>

            {loading && partUsages.length === 0 ? (
              <p>Loading part usages...</p>
            ) : partUsages.length === 0 ? (
              <p>No part usage records found.</p>
            ) : (
              <>
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Part</th>
                        <th>Work Order</th>
                        <th>Quantity</th>
                        <th>Unit Cost</th>
                        <th>Total Cost</th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visiblePartUsages.map((partUsage) => {
                        const canManage =
                          canManagePartUsage(partUsage);

                        return (
                          <tr key={partUsage.id}>
                            <td>{partUsage.id}</td>

                            <td>{getPartName(partUsage)}</td>

                            <td>{getWorkOrderDisplay(partUsage)}</td>

                            <td>{partUsage.quantity ?? 0}</td>

                            <td>
                              ₹
                              {Number(
                                partUsage.unitCost ?? 0
                              ).toFixed(2)}
                            </td>

                            <td>
                              ₹
                              {Number(
                                partUsage.totalCost ?? 0
                              ).toFixed(2)}
                            </td>

                            <td>
                              {canManage ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleEdit(partUsage)
                                    }
                                  >
                                    Edit
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDelete(partUsage)
                                    }
                                  >
                                    Delete
                                  </button>
                                </>
                              ) : (
                                <span className="text-muted">
                                  Read Only
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION CONTROLS */}
                <div className="pagination-controls">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.max(0, page - 1)
                      )
                    }
                    disabled={safePage === 0 || loading}
                  >
                    Previous
                  </button>

                  <span>
                    Page {safePage + 1} of {totalPages}
                    {" "}({partUsages.length} records)
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) =>
                        Math.min(totalPages - 1, page + 1)
                      )
                    }
                    disabled={
                      safePage >= totalPages - 1 || loading
                    }
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PartUsages;
