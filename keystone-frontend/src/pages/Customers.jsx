import { useCallback, useEffect, useMemo, useState } from "react";

import "../styles/Customers.css";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "https://keystone-backend-afjc.onrender.com/api/customers";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

function Customers() {
  // =========================================================
  // STATE
  // =========================================================

  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // TOKEN
  // =========================================================

  const token = useMemo(() => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken") ||
      localStorage.getItem("accessToken") ||
      ""
    );
  }, []);

  // =========================================================
  // HEADERS
  // =========================================================

  const getHeaders = useCallback(
    (includeJson = false) => {
      const headers = {
        Accept: "application/json",
      };

      if (includeJson) {
        headers["Content-Type"] = "application/json";
      }

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      return headers;
    },
    [token],
  );

  // =========================================================
  // EXTRACT CUSTOMER LIST
  // =========================================================

  const extractCustomerList = (data) => {
    // Backend returns a direct array
    if (Array.isArray(data)) {
      return data;
    }

    // Backend returns Spring Page response
    // { content: [...] }
    if (Array.isArray(data?.content)) {
      return data.content;
    }

    // Possible custom response
    // { customers: [...] }
    if (Array.isArray(data?.customers)) {
      return data.customers;
    }

    // Possible custom response
    // { data: [...] }
    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  // =========================================================
  // LOAD CUSTOMERS
  // =========================================================

  const loadCustomers = useCallback(
    async (showMessage = false) => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(API_BASE_URL, {
          method: "GET",
          headers: getHeaders(),
        });

        const data = await response.json().catch(() => null);

        console.log(
          "GET CUSTOMERS RESPONSE:",
          response.status,
          data,
        );

        if (!response.ok) {
          throw new Error(
            data?.message ||
              data?.error ||
              `Failed to load customers (${response.status})`,
          );
        }

        const list = extractCustomerList(data);

        console.log("EXTRACTED CUSTOMER LIST:", list);
        console.log("CUSTOMER COUNT:", list.length);

        setCustomers(list);

        if (showMessage) {
          setSuccess(
            `${list.length} customer${
              list.length === 1 ? "" : "s"
            } loaded successfully.`,
          );
        }
      } catch (err) {
        console.error("GET /api/customers error:", err);

        setCustomers([]);

        setError(
          err.message ||
            "Unable to load customers. Please check your backend server.",
        );
      } finally {
        setLoading(false);
      }
    },
    [getHeaders],
  );

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    let active = true;

    const fetchInitialCustomers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_BASE_URL, {
          method: "GET",
          headers: getHeaders(),
        });

        const data = await response.json().catch(() => null);

        if (!active) {
          return;
        }

        console.log(
          "INITIAL CUSTOMERS RESPONSE:",
          response.status,
          data,
        );

        if (!response.ok) {
          throw new Error(
            data?.message ||
              data?.error ||
              `Failed to load customers (${response.status})`,
          );
        }

        const list = extractCustomerList(data);

        console.log(
          "EXTRACTED INITIAL CUSTOMER LIST:",
          list,
        );

        console.log(
          "INITIAL CUSTOMER COUNT:",
          list.length,
        );

        setCustomers(list);
        setError("");
      } catch (err) {
        if (!active) {
          return;
        }

        console.error(
          "Initial customer load error:",
          err,
        );

        setCustomers([]);

        setError(
          err.message ||
            "Failed to load customers. Please check your backend server.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchInitialCustomers();

    return () => {
      active = false;
    };
  }, [getHeaders]);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // =========================================================
  // VALIDATION
  // =========================================================

  const validateForm = () => {
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const address = formData.address.trim();

    if (!name) {
      return "Customer name is required.";
    }

    if (!email) {
      return "Customer email is required.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return "Please enter a valid email address.";
    }

    if (!phone) {
      return "Customer phone number is required.";
    }

    const phonePattern = /^[0-9+\-\s()]{7,20}$/;

    if (!phonePattern.test(phone)) {
      return "Please enter a valid phone number.";
    }

    if (!address) {
      return "Customer address is required.";
    }

    return "";
  };

  // =========================================================
  // CREATE CUSTOMER
  // =========================================================

  const createCustomer = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const requestBody = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      console.log("POST CUSTOMER:", requestBody);

      const response = await fetch(API_BASE_URL, {
        method: "POST",
        headers: getHeaders(true),
        body: JSON.stringify(requestBody),
      });

      const data = await response.json().catch(() => null);

      console.log(
        "POST CUSTOMER RESPONSE:",
        response.status,
        data,
      );

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            `Failed to create customer (${response.status})`,
        );
      }

      setFormData({ ...EMPTY_FORM });

      // Reload customer list after successful creation
      await loadCustomers(false);

      setSuccess("Customer created successfully.");
    } catch (err) {
      console.error(
        "POST /api/customers error:",
        err,
      );

      setError(
        err.message ||
          "Unable to create customer.",
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // UPDATE CUSTOMER
  // =========================================================

  const updateCustomer = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    if (editingId === null) {
      setError("No customer selected for editing.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const requestBody = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      const updateUrl = `${API_BASE_URL}/${editingId}`;

      console.log(
        "PUT CUSTOMER:",
        updateUrl,
        requestBody,
      );

      const response = await fetch(updateUrl, {
        method: "PUT",
        headers: getHeaders(true),
        body: JSON.stringify(requestBody),
      });

      const data = await response.json().catch(() => null);

      console.log(
        "PUT CUSTOMER RESPONSE:",
        response.status,
        data,
      );

      if (!response.ok) {
        throw new Error(
          data?.message ||
            data?.error ||
            `Failed to update customer (${response.status})`,
        );
      }

      setEditingId(null);
      setFormData({ ...EMPTY_FORM });

      await loadCustomers(false);

      setSuccess("Customer updated successfully.");
    } catch (err) {
      console.error(
        "PUT /api/customers/{id} error:",
        err,
      );

      setError(
        err.message ||
          "Unable to update customer.",
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // DELETE CUSTOMER
  // =========================================================

  const deleteCustomer = async (id) => {
    setDeletingId(id);
    setError("");
    setSuccess("");

    try {
      const deleteUrl = `${API_BASE_URL}/${id}`;

      console.log(
        "DELETE CUSTOMER:",
        deleteUrl,
      );

      const response = await fetch(deleteUrl, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const responseText = await response.text();

      console.log(
        "DELETE CUSTOMER STATUS:",
        response.status,
      );

      console.log(
        "DELETE CUSTOMER RAW RESPONSE:",
        responseText,
      );

      let data = null;

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          data = responseText;
        }
      }

      console.log(
        "DELETE CUSTOMER RESPONSE:",
        response.status,
        data,
      );

      if (!response.ok) {
        const message =
          typeof data === "string"
            ? data
            : data?.message ||
              data?.error ||
              `Failed to delete customer (${response.status})`;

        throw new Error(message);
      }

      // Remove customer from UI after successful deletion
      setCustomers((previousCustomers) =>
        previousCustomers.filter(
          (customer) => customer.id !== id,
        ),
      );

      setSuccess(
        "Customer deleted successfully.",
      );
    } catch (err) {
      console.error(
        "DELETE /api/customers/{id} error:",
        err,
      );

      setError(
        err.message ||
          "Unable to delete customer.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================================
  // EDIT
  // =========================================================

  const handleEdit = (customer) => {
    if (!customer) {
      return;
    }

    console.log(
      "EDIT CUSTOMER:",
      customer,
    );

    setError("");
    setSuccess("");

    setEditingId(customer.id);

    setFormData({
      name: customer.name ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? "",
      address: customer.address ?? "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================================
  // CANCEL EDIT
  // =========================================================

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setError("");
    setSuccess("");
  };

  // =========================================================
  // SUBMIT
  // =========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    if (editingId !== null) {
      await updateCustomer();
    } else {
      await createCustomer();
    }
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "—";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return dateValue;
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =========================================================
  // CUSTOMER INITIAL
  // =========================================================

  const getInitial = (name) => {
    if (!name) {
      return "?";
    }

    return name
      .trim()
      .charAt(0)
      .toUpperCase();
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="customers-app">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN AREA */}
      <div className="customers-main">

        {/* NAVBAR */}
        <Navbar />

        {/* CUSTOMERS CONTENT */}
        <div className="customers-layout">

          {/* BACKGROUND */}
          <div className="customers-bg-grid" />
          <div className="customers-orb customers-orb-one" />
          <div className="customers-orb customers-orb-two" />
          <div className="customers-orb customers-orb-three" />

          <main className="customers-page">

            {/* =================================================
                HEADER
            ================================================= */}

            <header className="customers-header">

              <div className="header-content">

                <span className="customers-eyebrow">
                  KEYSTONE • CUSTOMER MANAGEMENT
                </span>

                <h1>Customers</h1>

                <p>
                  Create, manage and monitor your
                  customer information from one place.
                </p>

              </div>

              <div className="customer-stat-card">

                <div className="stat-icon">
                  👥
                </div>

                <div className="stat-content">

                  <span>
                    Total Customers
                  </span>

                  <strong>
                    {customers.length}
                  </strong>

                </div>

              </div>

            </header>

            {/* =================================================
                ALERTS
            ================================================= */}

            {error && (
              <div className="customer-alert error-alert">

                <span className="alert-icon">
                  !
                </span>

                <span>
                  {error}
                </span>

              </div>
            )}

            {success && !error && (
              <div className="customer-alert success-alert">

                <span className="alert-icon">
                  ✓
                </span>

                <span>
                  {success}
                </span>

              </div>
            )}

            {/* =================================================
                FORM CARD
            ================================================= */}

            <section className="customer-form-card">

              <div className="section-title">

                <div className="section-icon">
                  {editingId !== null
                    ? "✎"
                    : "+"}
                </div>

                <div>

                  <h2>
                    {editingId !== null
                      ? "Edit Customer"
                      : "Add New Customer"}
                  </h2>

                  <p>
                    {editingId !== null
                      ? `Update customer #${editingId}`
                      : "Enter customer details to create a new record."}
                  </p>

                </div>

              </div>

              <form onSubmit={handleSubmit}>

                {/* NAME + EMAIL */}

                <div className="form-row">

                  <div className="form-group">

                    <label htmlFor="customer-name">
                      Customer Name
                    </label>

                    <div className="input-wrapper">

                      <span className="input-icon">
                        👤
                      </span>

                      <input
                        id="customer-name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter customer name"
                        autoComplete="name"
                        disabled={saving}
                      />

                    </div>

                  </div>

                  <div className="form-group">

                    <label htmlFor="customer-email">
                      Email Address
                    </label>

                    <div className="input-wrapper">

                      <span className="input-icon">
                        ✉️
                      </span>

                      <input
                        id="customer-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="customer@example.com"
                        autoComplete="email"
                        disabled={saving}
                      />

                    </div>

                  </div>

                </div>

                {/* PHONE + ADDRESS */}

                <div className="form-row">

                  <div className="form-group">

                    <label htmlFor="customer-phone">
                      Phone Number
                    </label>

                    <div className="input-wrapper">

                      <span className="input-icon">
                        ☎️
                      </span>

                      <input
                        id="customer-phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="9876543210"
                        autoComplete="tel"
                        inputMode="tel"
                        maxLength={20}
                        disabled={saving}
                      />

                    </div>

                  </div>

                  <div className="form-group">

                    <label htmlFor="customer-address">
                      Address
                    </label>

                    <div className="input-wrapper">

                      <span className="input-icon">
                        ⌖
                      </span>

                      <input
                        id="customer-address"
                        name="address"
                        type="text"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Greater Noida"
                        autoComplete="street-address"
                        maxLength={500}
                        disabled={saving}
                      />

                    </div>

                  </div>

                </div>

                {/* BUTTONS */}

                <div className="form-buttons">

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={saving}
                  >

                    {saving ? (
                      <>
                        <span className="loading-icon">
                          ◌
                        </span>

                        {editingId !== null
                          ? "Updating..."
                          : "Creating..."}
                      </>
                    ) : (
                      <>
                        <span>
                          {editingId !== null
                            ? "✓"
                            : "+"}
                        </span>

                        {editingId !== null
                          ? "Update Customer"
                          : "Create Customer"}
                      </>
                    )}

                  </button>

                  {editingId !== null && (
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={cancelEdit}
                      disabled={saving}
                    >
                      Cancel Edit
                    </button>
                  )}

                </div>

              </form>

            </section>

            {/* =================================================
                CUSTOMER DATABASE
            ================================================= */}

            <section className="customer-table-card">

              <div className="table-header">

                <div>

                  <span className="table-eyebrow">
                    CUSTOMER DATABASE
                  </span>

                  <h2>
                    All Customers
                  </h2>

                  <p>
                    {customers.length} customer
                    {customers.length === 1
                      ? ""
                      : "s"} currently stored in
                    Keystone.
                  </p>

                </div>

                <button
                  type="button"
                  className="load-button"
                  onClick={() => loadCustomers(true)}
                  disabled={loading}
                >

                  <span
                    className={
                      loading
                        ? "loading-icon"
                        : ""
                    }
                  >
                    {loading ? "◌" : "↻"}
                  </span>

                  {loading
                    ? "Loading..."
                    : "Refresh Customers"}

                </button>

              </div>

              {/* LOADING */}

              {loading && customers.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">

                    <span className="loading-icon">
                      ◌
                    </span>

                  </div>

                  <h3>
                    Loading Customers
                  </h3>

                  <p>
                    Please wait while customer
                    records are loaded.
                  </p>

                </div>

              ) : customers.length > 0 ? (

                /* TABLE */

                <div className="table-container">

                  <table>

                    <thead>

                      <tr>

                        <th>
                          ID
                        </th>

                        <th>
                          Customer
                        </th>

                        <th>
                          Email
                        </th>

                        <th>
                          Phone
                        </th>

                        <th>
                          Address
                        </th>

                        <th>
                          Created
                        </th>

                        <th>
                          Actions
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {customers.map(
                        (customer, index) => (

                          <tr
                            key={
                              customer.id ??
                              `customer-${index}`
                            }
                          >

                            <td>

                              <span className="customer-id">
                                #{customer.id}
                              </span>

                            </td>

                            <td>

                              <div className="customer-name-cell">

                                <div className="customer-avatar">

                                  {getInitial(
                                    customer.name,
                                  )}

                                </div>

                                <strong>
                                  {customer.name ||
                                    "Unnamed Customer"}
                                </strong>

                              </div>

                            </td>

                            <td>
                              {customer.email ||
                                "—"}
                            </td>

                            <td>
                              {customer.phone ||
                                "—"}
                            </td>

                            <td>
                              {customer.address ||
                                "—"}
                            </td>

                            <td>
                              {formatDate(
                                customer.createdAt,
                              )}
                            </td>

                            <td>

                              <div className="action-buttons">

                                <button
                                  type="button"
                                  className="edit-button"
                                  onClick={() =>
                                    handleEdit(
                                      customer,
                                    )
                                  }
                                  disabled={
                                    saving ||
                                    deletingId !==
                                      null
                                  }
                                >
                                  ✎ Edit
                                </button>

                                <button
                                  type="button"
                                  className="delete-button"
                                  onClick={() =>
                                    deleteCustomer(
                                      customer.id,
                                    )
                                  }
                                  disabled={
                                    deletingId ===
                                      customer.id ||
                                    saving
                                  }
                                >
                                  {deletingId ===
                                  customer.id
                                    ? "Deleting..."
                                    : "✕ Delete"}
                                </button>

                              </div>

                            </td>

                          </tr>

                        ),
                      )}

                    </tbody>

                  </table>

                </div>

              ) : (

                /* EMPTY STATE */

                <div className="empty-state">

                  <div className="empty-icon">
                    👥
                  </div>

                  <h3>
                    No Customers Found
                  </h3>

                  <p>
                    There are currently no customers
                    available. Create your first
                    customer using the form above or
                    refresh the customer list.
                  </p>

                  <button
                    type="button"
                    className="empty-load-button"
                    onClick={() =>
                      loadCustomers(true)
                    }
                    disabled={loading}
                  >
                    {loading
                      ? "Loading..."
                      : "Load Customers"}
                  </button>

                </div>

              )}

            </section>

          </main>

        </div>

      </div>

    </div>
  );
}

export default Customers;


