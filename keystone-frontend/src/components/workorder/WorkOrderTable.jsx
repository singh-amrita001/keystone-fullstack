import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import "./../styles/WorkOrder.css";

function WorkOrder() {
  const [formData, setFormData] = useState({
    workOrderName: "",
    customer: "",
    priority: "Medium",
    status: "Open",
    description: "",
    startDate: "",
    dueDate: "",
  });

const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Work Order:", formData);
    alert("Work order created successfully!");

    setFormData({
      workOrderName: "",
      customer: "",
      priority: "Medium",
      status: "Open",
      description: "",
      startDate: "",
      dueDate: "",
    });
  };

  const handleCancel = () => {
    setFormData({
      workOrderName: "",
      customer: "",
      priority: "Medium",
      status: "Open",
      description: "",
      startDate: "",
      dueDate: "",
    });
  };

  return (
    <div className="workorder-layout">
      <Navbar />
      <Sidebar />

      {/* Background effects */}
      <div className="workorder-bg-grid"></div>
      <div className="workorder-orb workorder-orb-one"></div>
      <div className="workorder-orb workorder-orb-two"></div>
      <div className="workorder-orb workorder-orb-three"></div>

      <main className="workorder-page">
        {/* Header */}
        <div className="workorder-header">
          <div>
            <span className="workorder-eyebrow">
              WORK MANAGEMENT
            </span>

            <h1>Create Work Order</h1>

            <p>
              Create and manage a new work order for your customers.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="workorder-form-card">
          <div className="workorder-section-title">
            <div className="workorder-section-icon">
              ⚙️
            </div>

            <div>
              <h2>Work Order Details</h2>

              <p>
                Enter the information required to create the work order.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="workorder-form-grid">
              {/* Work Order Name */}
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

              {/* Customer */}
              <div className="workorder-form-group">
                <label htmlFor="customer">
                  Customer
                </label>

                <select
                  id="customer"
                  name="customer"
                  value={formData.customer}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select customer
                  </option>

                  <option value="ABC Corporation">
                    ABC Corporation
                  </option>

                  <option value="XYZ Industries">
                    XYZ Industries
                  </option>

                  <option value="Tech Solutions">
                    Tech Solutions
                  </option>

                  <option value="Global Enterprises">
                    Global Enterprises
                  </option>
                </select>
              </div>

              {/* Priority */}
              <div className="workorder-form-group">
                <label htmlFor="priority">
                  Priority
                </label>

                <select
                  id="priority"
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {/* Status */}
              <div className="workorder-form-group">
                <label htmlFor="status">
                  Status
                </label>

                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">
                    In Progress
                  </option>
                  <option value="Completed">
                    Completed
                  </option>
                </select>
              </div>

              {/* Start Date */}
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

              {/* Due Date */}
              <div className="workorder-form-group">
                <label htmlFor="dueDate">
                  Due Date
                </label>

                <input
                  id="dueDate"
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                />
              </div>

              {/* Description */}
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

            {/* Actions */}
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

export default WorkOrder;

