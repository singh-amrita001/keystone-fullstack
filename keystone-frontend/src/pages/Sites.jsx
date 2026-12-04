import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import {
  getSites,
  createSite,
  updateSite,
  deleteSite,
} from "../services/siteService";

import { getCustomers } from "../services/customerService";

import "../styles/Sites.css";

function Sites() {
  // =========================
  // STATE
  // =========================

  const [sites, setSites] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [customerId, setCustomerId] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================
  // EXTRACT LIST
  // =========================

  const extractList = (data, type) => {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.content)) {
      return data.content;
    }

    if (type === "sites" && Array.isArray(data?.sites)) {
      return data.sites;
    }

    if (type === "customers" && Array.isArray(data?.customers)) {
      return data.customers;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    return [];
  };

  // =========================
  // LOAD SITES
  // =========================

  const loadSites = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getSites();
      const siteList = extractList(data, "sites");

      setSites(siteList);
    } catch (err) {
      console.error("GET SITES ERROR:", err);
      console.log("STATUS:", err.response?.status);
      console.log("DATA:", err.response?.data);

      setError(
        err.response?.data?.message ||
          "Unable to load sites"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError("");

        const [sitesData, customersData] = await Promise.all([
          getSites(),
          getCustomers(),
        ]);

        if (cancelled) {
          return;
        }

        const siteList = extractList(sitesData, "sites");
        const customerList = extractList(
          customersData,
          "customers"
        );

        setSites(siteList);
        setCustomers(customerList);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error("INITIAL SITES LOAD ERROR:", err);
        console.log("STATUS:", err.response?.status);
        console.log("DATA:", err.response?.data);

        setError(
          err.response?.data?.message ||
            "Unable to load sites and customers"
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  // =========================
  // CLEAR FORM
  // =========================

  const clearForm = () => {
    setName("");
    setAddress("");
    setCity("");
    setState("");
    setPostalCode("");
    setCustomerId("");
    setEditingId(null);
    setError("");
    setSuccess("");
  };

  // =========================
  // CREATE / UPDATE SITE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    const site = {
      name: name.trim(),
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      customerId: Number(customerId),
    };

    console.log("SITE REQUEST:", site);

    try {
      if (editingId !== null) {
        const updatedSite = await updateSite(
          editingId,
          site
        );

        console.log("UPDATED SITE:", updatedSite);
        setSuccess("Site updated successfully.");
      } else {
        const newSite = await createSite(site);

        console.log("NEW SITE:", newSite);
        setSuccess("Site created successfully.");
      }

      clearForm();
      await loadSites();
    } catch (err) {
      console.error("CREATE / UPDATE SITE ERROR:", err);
      console.log("STATUS:", err.response?.status);
      console.log("DATA:", err.response?.data);

      setError(
        err.response?.data?.message ||
          "Unable to save site."
      );
    }
  };

  // =========================
  // EDIT SITE
  // =========================

  const handleEdit = (site) => {
    setEditingId(site.id);
    setName(site.name || "");
    setAddress(site.address || "");
    setCity(site.city || "");
    setState(site.state || "");
    setPostalCode(site.postalCode || "");

    if (site.customerId != null) {
      setCustomerId(String(site.customerId));
    } else if (site.customer?.id != null) {
      setCustomerId(String(site.customer.id));
    } else {
      setCustomerId("");
    }

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // DELETE SITE
  // =========================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this site?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await deleteSite(id);

      setSuccess("Site deleted successfully.");
      await loadSites();
    } catch (err) {
      console.error("DELETE SITE ERROR:", err);
      console.log("STATUS:", err.response?.status);
      console.log("DATA:", err.response?.data);

      setError(
        err.response?.data?.message ||
          "Unable to delete site."
      );
    }
  };

  // =========================
  // GET CUSTOMER NAME
  // =========================

  const getCustomerName = (site) => {
    if (site.customerName) {
      return site.customerName;
    }

    if (site.customer?.name) {
      return site.customer.name;
    }

    if (site.customerId != null) {
      const customer = customers.find(
        (item) =>
          Number(item.id) === Number(site.customerId)
      );

      return customer?.name || "-";
    }

    return "-";
  };

  // =========================
  // RENDER
  // =========================

  return (
    <>
      <Navbar />
      <Sidebar />

      <main className="main-area">
        <div className="sites-page">

          {/* HEADER */}

          <div className="sites-header">
            <div>
              <span className="eyebrow">MANAGEMENT</span>
              <h1>Sites</h1>
              <p>Manage customer service locations</p>
            </div>
          </div>

          {/* FORM */}

          <div className="site-form-card">
            <h2>
              {editingId !== null ? "Update Site" : "Add Site"}
            </h2>

            <form onSubmit={handleSubmit}>

              <div className="form-row">
                <div className="form-group">
                  <label>Site Name</label>
                  <input
                    type="text"
                    placeholder="Head Office"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Customer</label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    required
                  >
                    <option value="">Select Customer</option>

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
              </div>

              <div className="form-row">
                <div className="form-group full">
                  <label>Address</label>
                  <input
                    type="text"
                    placeholder="Sector 62"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    placeholder="Noida"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    placeholder="Uttar Pradesh"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Postal Code</label>
                  <input
                    type="text"
                    placeholder="201301"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
              </div>

              {error && (
                <p className="error-message">{error}</p>
              )}

              {success && (
                <p className="success-message">{success}</p>
              )}

              <div className="form-buttons">
                <button
                  type="submit"
                  className="primary-button"
                  disabled={loading}
                >
                  {editingId !== null ? "Update Site" : "Add Site"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={clearForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* SITE LIST */}

          <div className="site-table-card">
            <div className="table-header">
              <div>
                <h2>Site List</h2>
                <span>{sites.length} Sites</span>
              </div>

              <button
                type="button"
                className="primary-button"
                onClick={loadSites}
                disabled={loading}
              >
                {loading ? "Loading..." : "Refresh"}
              </button>
            </div>

            {loading && sites.length === 0 ? (
              <div className="empty-state">
                Loading sites...
              </div>
            ) : sites.length === 0 ? (
              <div className="empty-state">
                <h3>No sites found</h3>
                <p>
                  Create your first customer site using the form above.
                </p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Site Name</th>
                      <th>Customer</th>
                      <th>Address</th>
                      <th>City</th>
                      <th>State</th>
                      <th>Postal Code</th>
                      <th>Created At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {sites.map((site) => (
                      <tr key={site.id}>
                        <td>{site.id}</td>

                        <td>
                          <strong>{site.name}</strong>
                        </td>

                        <td>{getCustomerName(site)}</td>
                        <td>{site.address || "-"}</td>
                        <td>{site.city || "-"}</td>
                        <td>{site.state || "-"}</td>
                        <td>{site.postalCode || "-"}</td>

                        <td>
                          {site.createdAt
                            ? new Date(site.createdAt).toLocaleString()
                            : "-"}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="edit-button"
                            onClick={() => handleEdit(site)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() => handleDelete(site.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default Sites;
