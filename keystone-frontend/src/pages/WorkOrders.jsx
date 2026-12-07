
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { backendUrl } from "../config/backendUrl";
import "../styles/CreateWorkOrder.css";
import "../styles/WorkOrderDetails.css";

function WorkOrders() {
  // =====================================================
  // EXTRACT LIST FROM API RESPONSE
  // =====================================================

  const extractList = (data, type) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    if (type === "customers" && Array.isArray(data?.customers)) {
      return data.customers;
    }

    if (type === "sites" && Array.isArray(data?.sites)) {
      return data.sites;
    }

    if (
      type === "technicians" &&
      Array.isArray(data?.technicians)
    ) {
      return data.technicians;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  const navigate = useNavigate();

  const [technicians, setTechnicians] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [sites, setSites] = useState([]);

  const [loadingTechnicians, setLoadingTechnicians] =
    useState(true);

  const [loadingCustomers, setLoadingCustomers] =
    useState(true);

  const [loadingSites, setLoadingSites] = useState(false);

  const [formData, setFormData] = useState({
    workOrderCode: "",
    workOrderName: "",
    customerId: "",
    siteId: "",
    priority: "MEDIUM",
    status: "NEW",
    technicianId: "",
    description: "",
    startDate: "",
    dueDate: "",
    partsCost: 0,
    labourMinutes: 0,
  });
const [currentTime] = useState(() => new Date());
  // =====================================================
  // AUTOMATIC SLA DEADLINE PREVIEW
  // =====================================================

  const slaHours = {
    CRITICAL: 4,
    HIGH: 8,
    MEDIUM: 24,
    LOW: 48,
  };

  const hours = slaHours[formData.priority];

  const slaDueDateDisplay = (() => {
    if (hours === undefined) {
      return "";
    }

   const deadline = new Date(
  currentTime.getTime() + hours * 60 * 60 * 1000
);

    return new Date(
      deadline.getTime() -
        deadline.getTimezoneOffset() * 60 * 1000
    )
      .toISOString()
      .slice(0, 16);
  })();

  // =====================================================
  // LOAD TECHNICIANS
  // =====================================================

  useEffect(() => {
    const loadTechnicians = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          backendUrl("/api/users/technicians"),
          {
            headers: {
              "Content-Type": "application/json",
              ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            },
          }
        );

        console.log(
          "TECHNICIAN API STATUS:",
          response.status
        );

        if (!response.ok) {
          const errorText = await response.text();

          console.error(
            "TECHNICIAN API ERROR:",
            errorText
          );

          throw new Error(
            errorText || "Failed to load technicians"
          );
        }

        const data = await response.json();

        console.log("TECHNICIANS RESPONSE:", data);

        const technicianList = extractList(
          data,
          "technicians"
        );

        console.log("TECHNICIAN LIST:", technicianList);
        console.log("TECHNICIAN COUNT:", technicianList.length);

        setTechnicians(technicianList);
      } catch (error) {
        console.error("Error loading technicians:", error);
        setTechnicians([]);
      } finally {
        setLoadingTechnicians(false);
      }
    };

    loadTechnicians();
  }, []);

  // =====================================================
  // LOAD CUSTOMERS
  // =====================================================

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          backendUrl("/api/customers"),
          {
            headers: {
              "Content-Type": "application/json",
              ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();

          throw new Error(
            errorText || "Failed to load customers"
          );
        }

        const data = await response.json();

        const customerList = extractList(
          data,
          "customers"
        );

        console.log("CUSTOMERS RESPONSE:", data);
        console.log("CUSTOMER LIST:", customerList);

        setCustomers(customerList);
      } catch (error) {
        console.error("Error loading customers:", error);
      } finally {
        setLoadingCustomers(false);
      }
    };

    loadCustomers();
  }, []);

  // =====================================================
  // LOAD SITES BY SELECTED CUSTOMER
  // =====================================================

  useEffect(() => {
    const loadSitesByCustomer = async () => {
      if (!formData.customerId) {
        setSites([]);
        setLoadingSites(false);
        return;
      }

      try {
        setLoadingSites(true);

        const token = localStorage.getItem("token");

        const response = await fetch(
          backendUrl(`/api/sites/customer/${formData.customerId}`),
          {
            headers: {
              "Content-Type": "application/json",
              ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();

          throw new Error(
            errorText || "Failed to load sites"
          );
        }

        const data = await response.json();

        console.log(
          "SELECTED CUSTOMER ID:",
          formData.customerId
        );

        console.log("SITE API RESPONSE:", data);

        const siteList = extractList(data, "sites");

        console.log("SITE LIST:", siteList);
        console.log("SITE COUNT:", siteList.length);

        setSites(siteList);
      } catch (error) {
        console.error("Error loading sites:", error);
        setSites([]);
      } finally {
        setLoadingSites(false);
      }
    };

    loadSitesByCustomer();
  }, [formData.customerId]);

  // =====================================================
  // HANDLE FORM CHANGES
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "customerId") {
      setFormData((previous) => ({
        ...previous,
        customerId: value,
        siteId: "",
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // SUBMIT AND CREATE WORK ORDER
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      // Validate customer.
      if (!formData.customerId) {
        alert("Please select a customer.");
        return;
      }

      // Validate site.
      if (!formData.siteId) {
        alert("Please select a site.");
        return;
      }

      // =================================================
      // CREATE WORK ORDER
      // Backend calculates and saves the actual SLA date.
      // =================================================

      const createResponse = await fetch(
        backendUrl("/api/workorders"),
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            ...(token
              ? { Authorization: `Bearer ${token}` }
              : {}),
          },

          body: JSON.stringify({
            workOrderCode: formData.workOrderCode,
            title: formData.workOrderName,
            description: formData.description,
            priority: formData.priority,
            customerId: Number(formData.customerId),
            siteId: Number(formData.siteId),
          }),
        }
      );

      if (!createResponse.ok) {
        const errorText = await createResponse.text();

        throw new Error(
          errorText || "Failed to create work order"
        );
      }

      const createdWorkOrder = await createResponse.json();

      console.log(
        "CREATED WORK ORDER:",
        createdWorkOrder
      );

      // =================================================
      // ASSIGN TECHNICIAN IF SELECTED
      // =================================================

      if (formData.technicianId) {
        const assignResponse = await fetch(
          backendUrl(`/api/workorders/${createdWorkOrder.id}/technician`),
          {
            method: "PUT",

            headers: {
              "Content-Type": "application/json",
              ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            },

            body: JSON.stringify({
              technicianId: Number(formData.technicianId),
            }),
          }
        );

        if (!assignResponse.ok) {
          const errorText = await assignResponse.text();

          throw new Error(
            errorText ||
              "Work order created, but technician assignment failed."
          );
        }
      }

      // =================================================
      // SUCCESS
      // =================================================

      alert("Work order created successfully!");

      navigate(`/workorders/${createdWorkOrder.id}`);
    } catch (error) {
      console.error("Work order creation error:", error);

      alert(
        error.message || "Failed to create work order"
      );
    }
  };

  // =====================================================
  // CANCEL
  // =====================================================

  const handleCancel = () => {
    navigate("/workorders");
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="workorder-layout">
      <Navbar />

      <Sidebar />

      <div className="workorder-bg-grid"></div>
      <div className="workorder-orb workorder-orb-one"></div>
      <div className="workorder-orb workorder-orb-two"></div>
      <div className="workorder-orb workorder-orb-three"></div>

      <main className="workorder-page">
        <div className="workorder-header">
          <div>
            <span className="workorder-eyebrow">
              WORK MANAGEMENT
            </span>

            <h1>Create Work Order</h1>

            <p>
              Create and manage a new work order for your
              customers.
            </p>
          </div>
        </div>

        <div className="workorder-form-card">
          <div className="workorder-section-title">
            <div className="workorder-section-icon">
              âš™ï¸
            </div>

            <div>
              <h2>Work Order Details</h2>

              <p>
                Enter the information required to create
                the work order.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="workorder-form-grid">
              {/* WORK ORDER CODE */}
              <div className="workorder-form-group">
                <label htmlFor="workOrderCode">
                  Work Order Code
                </label>

                <input
                  id="workOrderCode"
                  type="text"
                  name="workOrderCode"
                  value={formData.workOrderCode}
                  onChange={handleChange}
                  placeholder="Example: WO-001"
                  required
                />
              </div>

              {/* WORK ORDER NAME */}
              <div className="workorder-form-group">
                <label htmlFor="workOrderName">
                  Work Order Name
                </label>

                <input
                  id="workOrderName"
                  type="text"
                  name="workOrderName"
                  value={formData.workOrderName}
                  onChange={handleChange}
                  placeholder="Enter work order name"
                  required
                />
              </div>

              {/* CUSTOMER */}
              <div className="workorder-form-group">
                <label htmlFor="customerId">
                  Customer
                </label>

                <select
                  id="customerId"
                  name="customerId"
                  value={formData.customerId}
                  onChange={handleChange}
                  required
                  disabled={loadingCustomers}
                >
                  <option value="">
                    {loadingCustomers
                      ? "Loading customers..."
                      : "Select customer"}
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* SITE */}
              <div className="workorder-form-group">
                <label htmlFor="siteId">Site</label>

                <select
                  id="siteId"
                  name="siteId"
                  value={formData.siteId}
                  onChange={handleChange}
                  required
                  disabled={
                    !formData.customerId || loadingSites
                  }
                >
                  <option value="">
                    {!formData.customerId
                      ? "Select customer first"
                      : loadingSites
                        ? "Loading sites..."
                        : sites.length === 0
                          ? "No sites available"
                          : "Select site"}
                  </option>

                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* TECHNICIAN */}
              <div className="workorder-form-group">
                <label htmlFor="technicianId">
                  Assign Technician
                </label>

                <select
                  id="technicianId"
                  name="technicianId"
                  value={formData.technicianId}
                  onChange={handleChange}
                  disabled={loadingTechnicians}
                >
                  <option value="">
                    {loadingTechnicians
                      ? "Loading technicians..."
                      : "Select technician"}
                  </option>

                  {technicians.map((technician) => (
                    <option
                      key={technician.id}
                      value={technician.id}
                    >
                      {technician.name} - {technician.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRIORITY */}
              <div className="workorder-form-group">
                <label htmlFor="priority">Priority</label>

                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  required
                >
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              {/* STATUS */}
              <div className="workorder-form-group">
                <label htmlFor="status">Status</label>

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="NEW">New</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              {/* START DATE */}
              <div className="workorder-form-group">
                <label htmlFor="startDate">
                  Start Date
                </label>

                <input
                  id="startDate"
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                />
              </div>

              {/* AUTOMATIC SLA DEADLINE */}
              <div className="workorder-form-group">
                <label htmlFor="dueDate">
                  SLA Due Date
                </label>

                <input
                  id="dueDate"
                  type="datetime-local"
                  value={slaDueDateDisplay}
                  readOnly
                />

                <small>
                  Automatically calculated based on
                  priority. The backend saves the actual
                  deadline.
                </small>
              </div>

              {/* PARTS COST */}
              <div className="workorder-form-group">
                <label htmlFor="partsCost">
                  Parts Cost
                </label>

                <input
                  id="partsCost"
                  type="text"
                  value={`â‚¹${Number(
                    formData.partsCost || 0
                  ).toFixed(2)}`}
                  readOnly
                />
              </div>

              {/* LABOUR MINUTES */}
              <div className="workorder-form-group">
                <label htmlFor="labourMinutes">
                  Labour Minutes
                </label>

                <input
                  id="labourMinutes"
                  type="text"
                  value={`${Number(
                    formData.labourMinutes || 0
                  )} minutes`}
                  readOnly
                />
              </div>

              {/* DESCRIPTION */}
              <div className="workorder-form-group full-width">
                <label htmlFor="description">
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter work order description..."
                  rows="5"
                />
              </div>
            </div>

            {/* FORM ACTIONS */}
            <div className="workorder-form-actions">
              <button
                type="button"
                className="workorder-cancel-button"
                onClick={handleCancel}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="workorder-submit-button"
              >
                Create Work Order
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default WorkOrders;


