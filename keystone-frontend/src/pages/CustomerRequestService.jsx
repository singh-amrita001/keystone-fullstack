import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/WorkOrders.css";
import "../styles/CustomerRequestService.css";

function CustomerRequestService() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    siteId: "",
  });

  const [sites, setSites] = useState([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load available sites
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const response = await api.get("/sites", {
          params: { page: 0, size: 100 },
        });

        const data = response.data;

        const siteList = Array.isArray(data)
          ? data
          : data?.content || data?.data || [];

        setSites(siteList);
      } catch (err) {
        console.error("Failed to load sites:", err);

        setError(
          "Unable to load your sites. Please refresh and try again."
        );
      } finally {
        setLoadingSites(false);
      }
    };

    fetchSites();
  }, []);

  // Handle form input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit service request
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.siteId) {
      setError("Please select a site.");
      return;
    }

    if (!form.title.trim() || !form.description.trim()) {
      setError("Please enter a service title and describe the issue.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        siteId: Number(form.siteId),
      };

      const response = await api.post(
        "/workorders/customer-request",
        payload
      );

      const workOrderCode = response.data?.workOrderCode;

      setSuccess(
        `Service request submitted successfully${
          workOrderCode ? ` (${workOrderCode})` : ""
        }.`
      );

      setForm({
        title: "",
        description: "",
        priority: "MEDIUM",
        siteId: "",
      });
    } catch (err) {
      console.error("Failed to submit service request:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="workorder-layout customer-request-layout">
      <Navbar />
      <Sidebar />

      <main className="workorder-page customer-request-content">
        <div className="workorder-bg-grid" />

        <div className="workorder-orb workorder-orb-one" />
        <div className="workorder-orb workorder-orb-two" />
        <div className="workorder-orb workorder-orb-three" />

        <div className="workorder-header">
          <div>
            <div className="workorder-eyebrow">
              CUSTOMER PORTAL
            </div>

            <h1>Request a Service</h1>

            <p>
              Describe the issue and select the site where service
              is needed.
            </p>
          </div>

          <button
            type="button"
            className="workorder-cancel-button"
            onClick={() => navigate("/workorders")}
          >
            ← Back to Work Orders
          </button>
        </div>

        {error && (
          <div
            className="customer-request-message customer-request-error"
            role="alert"
          >
            <span aria-hidden="true">⚠</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            className="customer-request-message customer-request-success"
            role="status"
          >
            <span aria-hidden="true">✓</span>
            <span>{success}</span>
          </div>
        )}

        <section className="workorder-form-card customer-request-card">
          <div className="workorder-section-title">
            <span className="workorder-section-icon">
              +
            </span>

            <div>
              <h2>Service Request Details</h2>
              <p>
                Provide the information needed to process your request.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="workorder-form-grid customer-request-grid">
              <div className="workorder-form-group">
                <label htmlFor="title">
                  Service Title <span>*</span>
                </label>

                <input
                  id="title"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Air conditioner not working"
                  maxLength={150}
                  required
                />
              </div>

              <div className="workorder-form-group">
                <label htmlFor="siteId">
                  Select Site <span>*</span>
                </label>

                <select
                  id="siteId"
                  name="siteId"
                  value={form.siteId}
                  onChange={handleChange}
                  disabled={loadingSites || sites.length === 0}
                  required
                >
                  <option value="">
                    {loadingSites
                      ? "Loading sites..."
                      : "Choose a site"}
                  </option>

                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.siteName ||
                        site.name ||
                        `Site #${site.id}`}
                    </option>
                  ))}
                </select>

                {!loadingSites && sites.length === 0 && (
                  <small>
                    No sites are available for your account.
                  </small>
                )}
              </div>

              <div className="workorder-form-group">
                <label htmlFor="priority">
                  Priority <span>*</span>
                </label>

                <select
                  id="priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  required
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>

              <div className="workorder-form-group customer-request-description">
                <label htmlFor="description">
                  Describe the Issue <span>*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Explain the problem and any relevant details..."
                  rows={5}
                  required
                />
              </div>
            </div>

            <div className="workorder-form-actions customer-request-actions">
              <button
                type="button"
                className="workorder-cancel-button"
                onClick={() => navigate("/workorders")}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="workorder-submit-button"
                disabled={
                  submitting ||
                  loadingSites ||
                  sites.length === 0
                }
              >
                {submitting
                  ? "Submitting..."
                  : "Submit Service Request"}
              </button>
            </div>
          </form>
        </section>

        <p className="customer-request-footer">
          Fields marked with * are required. Please provide accurate
          details so your service request can be handled efficiently.
        </p>
      </main>
    </div>
  );
}

export default CustomerRequestService;
