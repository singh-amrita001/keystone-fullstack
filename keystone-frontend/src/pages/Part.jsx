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

const PAGE_SIZE = 5;

const Part = () => {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [name, setName] = useState("");
  const [partNumber, setPartNumber] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitCost, setUnitCost] = useState("");

  const [currentPage, setCurrentPage] = useState(0);

  // =====================================================
  // PAGINATION
  // =====================================================

  const totalPages = Math.max(
    1,
    Math.ceil(parts.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages - 1);

  const startIndex = safePage * PAGE_SIZE;

  const visibleParts = parts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  // =====================================================
  // LOAD PARTS
  // =====================================================

  const loadParts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getParts();
      const data = response?.data ?? response;

      // Support array and paginated API responses.
      const loadedParts = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
        ? data.content
        : [];

      setParts(loadedParts);

      const updatedTotalPages = Math.max(
        1,
        Math.ceil(loadedParts.length / PAGE_SIZE)
      );

      setCurrentPage((previousPage) =>
        Math.min(previousPage, updatedTotalPages - 1)
      );

      return loadedParts;
    } catch (err) {
      console.error("Failed to load parts:", err);

      setError(
        err?.response?.data?.message ||
          "Failed to load parts. Please try again."
      );

      return null;
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  let isMounted = true;

  const fetchParts = async () => {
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
        Math.ceil(loadedParts.length / PAGE_SIZE)
      );

      setCurrentPage((previousPage) =>
        Math.min(previousPage, updatedTotalPages - 1)
      );
    } catch (err) {
      console.error("Failed to load parts:", err);

      if (isMounted) {
        setError(
          err?.response?.data?.message ||
            "Failed to load parts. Please try again."
        );
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  fetchParts();

  return () => {
    isMounted = false;
  };
}, []);

  // =====================================================
  // CLEAR FORM
  // =====================================================

  const clearForm = () => {
    setEditingId(null);
    setName("");
    setPartNumber("");
    setDescription("");
    setQuantity("");
    setUnitCost("");
  };

  // =====================================================
  // ADD / UPDATE PART
  // =====================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Please enter the part name.");
      return;
    }

    if (!partNumber.trim()) {
      setError("Please enter the part number.");
      return;
    }

    const parsedQuantity = Number(quantity);

    if (
      quantity.trim() === "" ||
      !Number.isFinite(parsedQuantity) ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 0
    ) {
      setError(
        "Quantity must be a whole number greater than or equal to 0."
      );
      return;
    }

    if (
      unitCost.trim() === "" ||
      !Number.isFinite(Number(unitCost)) ||
      Number(unitCost) < 0
    ) {
      setError(
        "Please enter a valid Unit Cost greater than or equal to 0."
      );
      return;
    }

    // Validate decimal places using the input string to avoid
    // floating-point precision problems.
    const decimalPart = unitCost.split(".")[1] ?? "";

    if (decimalPart.length > 2) {
      setError(
        "Unit Cost can have a maximum of two decimal places."
      );
      return;
    }

    const parsedUnitCost = Number(unitCost);

    const partData = {
      name: name.trim(),
      partNumber: partNumber.trim(),
      description: description.trim(),
      stockQuantity: parsedQuantity,
      unitCost: Number(parsedUnitCost.toFixed(2)),
    };

    setLoading(true);

    try {
      if (editingId !== null) {
        await updatePart(editingId, partData);
        setSuccess("Part updated successfully.");
      } else {
        await createPart(partData);
        setSuccess("Part added successfully.");
        setCurrentPage(0);
      }

      clearForm();

      await loadParts();
    } catch (err) {
      console.error("Failed to save part:", err);

      setError(
        err?.response?.data?.message ||
          "Failed to save the part. Please check the details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // EDIT PART
  // =====================================================

  const handleEdit = (part) => {
    setEditingId(part.id);
    setName(part.name ?? "");
    setPartNumber(part.partNumber ?? "");
    setDescription(part.description ?? "");
    setQuantity(String(part.stockQuantity ?? ""));

    setUnitCost(
      part.unitCost !== null &&
        part.unitCost !== undefined
        ? String(part.unitCost)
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
  // DELETE PART
  // =====================================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this part?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await deletePart(id);

      setSuccess("Part deleted successfully.");

      await loadParts();
    } catch (err) {
      console.error("Failed to delete part:", err);

      setError(
        err?.response?.data?.message ||
          "Failed to delete the part. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // PAGINATION CONTROLS
  // =====================================================

  const handlePreviousPage = () => {
    setCurrentPage((page) => Math.max(0, page - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((page) =>
      Math.min(totalPages - 1, page + 1)
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="dashboard-container">
      <Sidebar />

      <div className="main-content">
        <Navbar />

        <div className="page-content">
          <h1>Parts Management</h1>

          {/* SUCCESS MESSAGE */}
          {success && (
            <div
              className="success-message"
              role="status"
            >
              {success}
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div
              className="error-message"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* ADD / EDIT FORM */}
          <section className="form-container">
            <h2>
              {editingId !== null
                ? "Edit Part"
                : "Add New Part"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="part-name">
                  Part Name
                </label>

                <input
                  id="part-name"
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="Enter part name"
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
                  value={partNumber}
                  onChange={(event) =>
                    setPartNumber(event.target.value)
                  }
                  placeholder="Enter part number"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="part-description">
                  Description
                </label>

                <textarea
                  id="part-description"
                  value={description}
                  onChange={(event) =>
                    setDescription(event.target.value)
                  }
                  placeholder="Enter part description"
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label htmlFor="part-quantity">
                  Stock Quantity
                </label>

                <input
                  id="part-quantity"
                  type="number"
                  min="0"
                  step="1"
                  value={quantity}
                  onChange={(event) =>
                    setQuantity(event.target.value)
                  }
                  placeholder="Enter stock quantity"
                  required
                />
              </div>

              {/* UNIT COST FIELD */}
              <div className="form-group">
                <label htmlFor="part-unit-cost">
                  Unit Cost ({"\u20B9"} per item)
                </label>

                <input
                  id="part-unit-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={unitCost}
                  onChange={(event) =>
                    setUnitCost(event.target.value)
                  }
                  placeholder="Enter unit cost, e.g. 250.00"
                  required
                />
              </div>

              {/* FORM BUTTONS */}
              <div className="form-actions">
                <button
                  type="submit"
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
                    onClick={clearForm}
                    disabled={loading}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* PARTS TABLE */}
          <section className="table-container">
            <h2>Parts List</h2>

            {loading && parts.length === 0 ? (
              <p>Loading parts...</p>
            ) : parts.length === 0 ? (
              <p>No parts found.</p>
            ) : (
              <>
                <div className="table-responsive">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Part Number</th>
                        <th>Description</th>
                        <th>Quantity</th>
                        <th>
                          Unit Cost ({"\u20B9"})
                        </th>
                        <th>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {visibleParts.map((part) => (
                        <tr key={part.id}>
                          <td>{part.id}</td>

                          <td>{part.name}</td>

                          <td>{part.partNumber}</td>

                          <td>
                            {part.description || "\u2014"}
                          </td>

                          <td>
                            <span className="quantity-badge">
                              {part.stockQuantity ?? 0}
                            </span>
                          </td>

                          <td>
                            {part.unitCost !== null &&
                            part.unitCost !== undefined &&
                            part.unitCost !== "" &&
                            Number.isFinite(
                              Number(part.unitCost)
                            )
                              ? `\u20B9${Number(
                                  part.unitCost
                                ).toFixed(2)}`
                              : "Not set"}
                          </td>

                          <td>
                            <button
                              type="button"
                              onClick={() => handleEdit(part)}
                              disabled={loading}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(part.id)
                              }
                              disabled={loading}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* PAGINATION */}
                <div className="pagination">
                  <button
                    type="button"
                    onClick={handlePreviousPage}
                    disabled={safePage === 0 || loading}
                  >
                    Previous
                  </button>

                  <span>
                    Page {safePage + 1} of {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={handleNextPage}
                    disabled={
                      safePage >= totalPages - 1 ||
                      loading
                    }
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Part;
