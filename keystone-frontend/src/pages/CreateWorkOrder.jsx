import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";

import Navbar from "../components/Navbar";

import "../styles/WorkOrders.css";

import { createWorkOrder } from "../services/workOrderService";

import api from "../services/axios";

import "../styles/CreateWorkOrder.css";

function CreateWorkOrder() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [sites, setSites] = useState([]);

  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [loadingSites, setLoadingSites] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "HIGH",
    customerId: "",
    siteId: "",
  });

  const [saving, setSaving] = useState(false);

  // =====================================================
  // EXTRACT LIST FROM API RESPONSE
  // =====================================================

  const extractList = (data) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.customers)) {
      return data.customers;
    }

    if (Array.isArray(data?.sites)) {
      return data.sites;
    }

    return [];
  };

  // =====================================================
  // LOAD CUSTOMERS
  // =====================================================

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoadingCustomers(true);

        const response = await api.get("/customers");

        console.log("CREATE WORK ORDER CUSTOMERS:", response.data);

        const customerList = extractList(response.data);

        console.log("CREATE WORK ORDER CUSTOMER LIST:", customerList);

        setCustomers(customerList);
      } catch (error) {
        console.error("Failed to load customers:", error);

        alert("Failed to load customers");
      } finally {
        setLoadingCustomers(false);
      }
    };

    loadCustomers();
  }, []);

  // =====================================================
  // LOAD SITES WHEN CUSTOMER CHANGES
  // =====================================================

 
useEffect(() => {
  if (!formData.customerId) {
    return;
  }

  const loadSites = async () => {
    try {
      setLoadingSites(true);

      console.log(
        "Loading sites for customer:",
        formData.customerId
      );

      const response = await api.get("/sites");

      console.log(
        "CREATE WORK ORDER SITES:",
        response.data
      );

      const siteList = extractList(response.data);

      console.log(
        "CREATE WORK ORDER SITE LIST:",
        siteList
      );

      setSites(siteList);
    } catch (error) {
      console.error(
        "Failed to load sites:",
        error
      );

      setSites([]);
    } finally {
      setLoadingSites(false);
    }
  };

  loadSites();
}, [formData.customerId]);



  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    // When customer changes, reset selected site
    if (name === "customerId") {
      setFormData((previousData) => ({
        ...previousData,
        customerId: value,
        siteId: "",
      }));
    }
  };

  // =====================================================
  // CREATE WORK ORDER
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customerId) {
      alert("Please select a customer");
      return;
    }

    if (!formData.siteId) {
      alert("Please select a site");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        title: formData.title,
        description: formData.description,
        priority: formData.priority,
        customerId: Number(formData.customerId),
        siteId: Number(formData.siteId),
      };

      console.log(
        "CREATE WORK ORDER PAYLOAD:",
        payload
      );

      await createWorkOrder(payload);

      alert("Work order created successfully!");

      navigate("/workorders");
    } catch (error) {
      console.error(
        "Create Work Order Error:",
        error
      );

      if (error.response?.data?.message) {
        alert(error.response.data.message);
      } else {
        alert("Failed to create work order");
      }
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <>
      <Navbar />

      <Sidebar />

      <div className="workorder-layout">

        <div className="workorder-bg-grid"></div>

        <div className="workorder-orb workorder-orb-one"></div>

        <div className="workorder-orb workorder-orb-two"></div>

        <div className="workorder-orb workorder-orb-three"></div>

        <main className="workorder-page">

          {/* HEADER */}

          <div className="workorder-header">

            <span className="workorder-eyebrow">
              WORK ORDER MANAGEMENT
            </span>

            <h1>Create Work Order</h1>

            <p>
              Add a new Keystone work order.
            </p>

          </div>

          {/* FORM CARD */}

          <div className="workorder-form-card">

            <div className="workorder-section-title">

              <div className="workorder-section-icon">
                +
              </div>

              <div>

                <h2>Work Order Details</h2>

                <p>
                  Enter the information required
                  to create a new work order.
                </p>

              </div>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="workorder-form-grid">

                {/* TITLE */}

                <div className="workorder-form-group">

                  <label>
                    Work Order Name
                  </label>

                  <input
                    type="text"
                    name="title"
                    placeholder="Enter work order title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />

                </div>

                {/* CUSTOMER */}

                <div className="workorder-form-group">

                  <label>
                    Customer
                  </label>

                  <select
                    name="customerId"
                    value={formData.customerId}
                    onChange={handleChange}
                    required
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

                  <label>
                    Site
                  </label>

                  <select
                    name="siteId"
                    value={formData.siteId}
                    onChange={handleChange}
                    disabled={
                      !formData.customerId ||
                      loadingSites
                    }
                    required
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

                      <option
                        key={site.id}
                        value={site.id}
                      >
                        {site.name}
                      </option>

                    ))}

                  </select>

                </div>

                {/* PRIORITY */}

                <div className="workorder-form-group">

                  <label>
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >

                    <option value="LOW">
                      LOW
                    </option>

                    <option value="MEDIUM">
                      MEDIUM
                    </option>

                    <option value="HIGH">
                      HIGH
                    </option>

                  </select>

                </div>

                {/* DESCRIPTION */}

                <div className="workorder-form-group full-width">

                  <label>
                    Description
                  </label>

                  <textarea
                    name="description"
                    placeholder="Enter work order description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="5"
                    required
                  />

                </div>

              </div>

              {/* F6 TOTALS */}

              <div className="workorder-form-group">

                <label>
                  Parts Cost
                </label>

                <input
                  type="text"
                  value="₹0.00"
                  readOnly
                />

              </div>

              <div className="workorder-form-group">

                <label>
                  Labour Minutes
                </label>

                <input
                  type="text"
                  value="0 minutes"
                  readOnly
                />

              </div>

              {/* FORM ACTIONS */}

              <div className="workorder-form-actions">

                <button
                  type="button"
                  className="workorder-cancel-button"
                  onClick={() =>
                    navigate("/workorders")
                  }
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="workorder-submit-button"
                  disabled={saving}
                >
                  {saving
                    ? "Creating..."
                    : "Create Work Order"}
                </button>

              </div>

            </form>

          </div>

        </main>

      </div>
    </>
  );
}

export default CreateWorkOrder;

