import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import {
  getParts,
  createPart,
  updatePart,
  deletePart,
} from "../services/partService";

import "../styles/Parts.css";

function Part() {
  const [parts, setParts] = useState([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 5;

  const totalPages = Math.max(1, Math.ceil(parts.length / pageSize));

  // Calculate the valid page without calling setState.
  const safePage = Math.min(currentPage, totalPages - 1);

  const visibleParts = parts.slice(
    safePage * pageSize,
    (safePage + 1) * pageSize,
  );
  // Form fields
  const [name, setName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitCost, setUnitCost] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================
  // LOAD PARTS
  // =========================

  const loadParts = async () => {
    try {
      setError("");

      const response = await getParts();
      const data = response?.data ?? response;

      let loadedParts = [];

      if (Array.isArray(data)) {
        loadedParts = data;
      } else if (Array.isArray(data?.content)) {
        loadedParts = data.content;
      }

      setParts(loadedParts);

      return loadedParts;
    } catch (err) {
      console.error("GET PARTS ERROR:", err);

      setError(err.response?.data?.message || "Unable to load parts.");

      return null;
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================
useEffect(() => {
  let isMounted = true;

  const load = async () => {
    try {
      const response = await getParts();
      const data = response?.data ?? response;

      const loadedParts = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
        ? data.content
        : [];

      if (!isMounted) return;

      setParts(loadedParts);

      const updatedTotalPages = Math.max(
        1,
        Math.ceil(loadedParts.length / pageSize)
      );

      setCurrentPage((page) =>
        Math.min(page, updatedTotalPages - 1)
      );
    } catch (err) {
      console.error("GET PARTS ERROR:", err);

      if (isMounted) {
        setError(
          err?.response?.data?.message ||
            "Unable to load parts."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  load();

  return () => {
    isMounted = false;
  };
}, []);

  // =========================
  // CLEAR FORM
  // =========================

  const clearForm = () => {
    setName("");
    setPartNumber("");
    setDescription("");
    setQuantity("");
    setUnitCost("");
    setEditingId(null);
    setError("");
  };

  // =========================
  // CREATE / UPDATE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Part name is required.");
      return;
    }

    if (!partNumber.trim()) {
      setError("Part number is required.");
      return;
    }

    if (
      quantity === "" ||
      !Number.isFinite(Number(quantity)) ||
      Number(quantity) < 0 ||
      !Number.isInteger(Number(quantity))
    ) {
      setError("Please enter a valid whole-number quantity.");
      return;
    }

    if (
      unitCost === "" ||
      !Number.isFinite(Number(unitCost)) ||
      Number(unitCost) < 0
    ) {
      setError("Please enter a valid unit cost of zero or more.");
      return;
    }

    const part = {
      name: name.trim(),
      partNumber: partNumber.trim(),
      description: description.trim(),
      stockQuantity: Number(quantity),
      unitCost: Number(Number(unitCost).toFixed(2)),
    };

    try {
      setLoading(true);

      if (editingId !== null) {
        await updatePart(editingId, part);
        setSuccess("Part updated successfully.");
      } else {
        await createPart(part);
        setSuccess("Part created successfully.");
      }

      clearForm();

      const updatedParts = await loadParts();

      if (updatedParts !== null) {
        setCurrentPage((page) =>
          Math.min(
            page,
            Math.max(0, Math.ceil(updatedParts.length / pageSize) - 1),
          ),
        );
      }
    } catch (err) {
      console.error("CREATE / UPDATE PART ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save the part. Verify that the backend accepts unitCost.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // EDIT
  // =========================

  const handleEdit = (part) => {
    setEditingId(part.id);

    setName(part.name || "");
    setPartNumber(part.partNumber || "");
    setDescription(part.description || "");

    setQuantity(
      part.stockQuantity !== null && part.stockQuantity !== undefined
        ? String(part.stockQuantity)
        : "",
    );

    setUnitCost(
      part.unitCost !== null && part.unitCost !== undefined
        ? String(part.unitCost)
        : "",
    );

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================
  // DELETE
  // =========================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this part?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setLoading(true);

      await deletePart(id);

      setSuccess("Part deleted successfully.");

      await loadParts();
    } catch (err) {
      console.error("DELETE PART ERROR:", err);

      setError(err.response?.data?.message || "Unable to delete part.");
    } finally {
      setLoading(false);
    }
  };

    // =========================
  // PAGINATION HANDLERS
  // =========================

  const handlePreviousPage = () => {
    setCurrentPage((page) => Math.max(0, page - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((page) =>
      Math.min(totalPages - 1, page + 1)
    );
  };

  // =========================
  // PAGE
  // =========================

  return (
    <>
      <Navbar />
      <Sidebar />

      <main className="parts-page">
        {/* HEADER */}

        <div className="parts-header">
          <div>
            <span className="eyebrow">MANAGEMENT</span>

            <h1>Parts</h1>

            <p>Manage parts used in your Keystone system.</p>
          </div>
        </div>

        {/* FORM */}

        <div className="customer-form-card">
          <h2>{editingId !== null ? "Update Part" : "Add Part"}</h2>

          <form onSubmit={handleSubmit}>
            {/* NAME + PART NUMBER */}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="part-name">Part Name</label>

                <input
                  id="part-name"
                  type="text"
                  placeholder="Enter part name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="part-number">Part Number</label>

                <input
                  id="part-number"
                  type="text"
                  placeholder="PART-001"
                  value={partNumber}
                  onChange={(e) => setPartNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* DESCRIPTION + QUANTITY */}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="description">Description</label>

                <input
                  id="description"
                  type="text"
                  placeholder="Part description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="quantity">Stock Quantity</label>

                <input
                  id="quantity"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Enter stock quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* UNIT COST */}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="unit-cost">Unit Cost (₹ per item)</label>

                <input
                  id="unit-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter actual cost per item"
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  required
                />

                <small>Enter the actual purchase cost of one item.</small>
              </div>
            </div>

            {/* ERROR */}

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            {/* SUCCESS */}

            {success && (
              <p className="success-message" role="status">
                {success}
              </p>
            )}

            {/* BUTTONS */}

            <div className="form-buttons">
              <button
                type="submit"
                className="primary-button"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Part"
                    : "Add Part"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={clearForm}
                  disabled={loading}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

      {/* TABLE */}
<div className="customer-table-card">
  <div className="table-header">
    <h2>Parts List</h2>
    <span>{parts.length} Parts</span>
  </div>

  {/* LOADING */}
  {loading && parts.length === 0 ? (
    <div className="loading-state">
      <p>Loading parts...</p>
    </div>
  ) : parts.length === 0 ? (
    /* EMPTY */
    <div className="empty-state">
      <p>No parts found.</p>
    </div>
  ) : (
    /* TABLE */
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Part Number</th>
            <th>Description</th>
            <th>Quantity</th>
            <th>Unit Cost (₹)</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {visibleParts.map((part) => (
            <tr key={part.id}>
              <td>{part.id}</td>

              <td>
                <strong>{part.name}</strong>
              </td>

              <td>{part.partNumber}</td>

              <td>{part.description || "-"}</td>

              <td>
                <span className="quantity-badge">
                  {part.stockQuantity ?? 0}
                </span>
              </td>

              <td>
                ₹{Number(part.unitCost ?? 0).toFixed(2)}
              </td>

              <td>
                <div className="action-buttons">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => handleEdit(part)}
                    disabled={loading}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDelete(part.id)}
                    disabled={loading}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* PAGINATION */}
      <div className="pagination-controls">
        <button
          type="button"
          onClick={handlePreviousPage}
          disabled={currentPage === 0 || loading}
        >
          Previous
        </button>

        <span>
          Page {currentPage + 1} of {totalPages}
        </span>

        <button
          type="button"
          onClick={handleNextPage}
          disabled={currentPage >= totalPages - 1 || loading}
        >
          Next
        </button>
      </div>
    </div>
  )}
</div>
      </main>
    </>
  );
}

export default Part;
