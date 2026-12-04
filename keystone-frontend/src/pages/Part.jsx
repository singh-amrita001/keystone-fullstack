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

const [currentPage, setCurrentPage] = useState(0);
const pageSize = 5;
const totalPages = Math.max(1, Math.ceil(parts.length / pageSize));

const visibleParts = parts.slice(
  currentPage * pageSize,
  (currentPage + 1) * pageSize
);


  const [name, setName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================
  // LOAD PARTS
  // =========================

  const loadParts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getParts();

    

      const data = response?.data ?? response;

      if (Array.isArray(data)) {
        setParts(data);
      } else if (Array.isArray(data?.content)) {
        setParts(data.content);
      } else {
        setParts([]);
      }
    } catch (err) {
      console.error("GET PARTS ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load parts."
      );

      setParts([]);
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      if (mounted) {
        await loadParts();
      }
    };

    load();

    return () => {
      mounted = false;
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
      Number(quantity) < 0 ||
      !Number.isInteger(Number(quantity))
    ) {
      setError("Please enter a valid quantity.");
      return;
    }

    const part = {
  name: name.trim(),
  partNumber: partNumber.trim(),
  description: description.trim(),
  stockQuantity: Number(quantity),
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

      await loadParts();
    } catch (err) {
      console.error(
        "CREATE / UPDATE PART ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Something went wrong."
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
  part.stockQuantity !== null &&
    part.stockQuantity !== undefined
    ? part.stockQuantity
    : ""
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
      "Are you sure you want to delete this part?"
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

      setError(
        err.response?.data?.message ||
          "Unable to delete part."
      );
    } finally {
      setLoading(false);
    }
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
            <span className="eyebrow">
              MANAGEMENT
            </span>

            <h1>Parts</h1>

            <p>
              Manage parts used in your
              Keystone system.
            </p>
          </div>
        </div>

        {/* FORM */}

        <div className="customer-form-card">

          <h2>
            {editingId !== null
              ? "Update Part"
              : "Add Part"}
          </h2>

          <form onSubmit={handleSubmit}>

            {/* NAME + PART NUMBER */}

            <div className="form-row">

              <div className="form-group">

                <label htmlFor="part-name">
                  Part Name
                </label>

                <input
                  id="part-name"
                  type="text"
                  placeholder="Enter part name"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  required
                />

              </div>

              <div className="form-group">

                <label htmlFor="part-number">
                  Part Number
                </label>

                <input
                  id="part-number"
                  type="text"
                  placeholder="PART-001"
                  value={partNumber}
                  onChange={(e) =>
                    setPartNumber(e.target.value)
                  }
                  required
                />

              </div>

            </div>

            {/* DESCRIPTION + QUANTITY */}

            <div className="form-row">

              <div className="form-group">

                <label htmlFor="description">
                  Description
                </label>

                <input
                  id="description"
                  type="text"
                  placeholder="Part description"
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                />

              </div>

              <div className="form-group">

                <label htmlFor="quantity">
                  Quantity
                </label>

                <input
                  id="quantity"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(e.target.value)
                  }
                  required
                />

              </div>

            </div>

            {/* ERROR */}

            {error && (
              <p className="error-message">
                {error}
              </p>
            )}

            {/* SUCCESS */}

            {success && (
              <p className="success-message">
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

            <span>
              {parts.length} Parts
            </span>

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
                    <th>Actions</th>
                  </tr>

                </thead>

                <tbody>

                 {visibleParts.map((part) => (

                    <tr key={part.id}>

                      <td>
                        {part.id}
                      </td>

                      <td>
                        <strong>
                          {part.name}
                        </strong>
                      </td>

                      <td>
                        {part.partNumber}
                      </td>

                      <td>
                        {part.description || "-"}
                      </td>

                      <td>
                        <span className="quantity-badge">
                         {part.stockQuantity}
                        </span>
                      </td>

                      <td>

                        <div className="action-buttons">

                          <button
                            type="button"
                            className="edit-button"
                            onClick={() =>
                              handleEdit(part)
                            }
                            disabled={loading}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() =>
                              handleDelete(part.id)
                            }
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

              <div className="pagination-controls">
  <button
    type="button"
    onClick={() => setCurrentPage((page) => page - 1)}
    disabled={currentPage === 0 || loading}
  >
    Previous
  </button>

  <span>
    Page {currentPage + 1} of {totalPages}
  </span>

  <button
    type="button"
    onClick={() => setCurrentPage((page) => page + 1)}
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

