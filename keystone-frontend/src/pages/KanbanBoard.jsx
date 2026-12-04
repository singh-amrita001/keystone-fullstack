import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/KanbanBoard.css";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";


const STATUSES = [
  "NEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "COMPLETED",
  "CLOSED",
  "CANCELLED",
];

const formatSlaStatus = (status) => {
  if (!status) return "Not available";

  return status.replaceAll("_", " ");
};

const formatSlaDueDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function KanbanBoard() {
  const navigate = useNavigate();
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "https://keystone-backend-afjc.onrender.com/api/workorders?page=0&size=100&sortBy=id",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Unable to load work orders (${response.status})`);
        }

        const data = await response.json();

        setWorkOrders(
          Array.isArray(data) ? data : data.content || []
        );
      } catch (err) {
        setError(err.message || "Failed to load work orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkOrders();
  }, []);

  const getStatusLabel = (status) =>
    status.replaceAll("_", " ");

  
if (loading || error) {
  return (
    <>
      <Navbar />
      <Sidebar />

      <div className={`kanban-page kanban-message ${error ? "kanban-error" : ""}`}>
        {error || "Loading work orders..."}
      </div>
    </>
  );
}


  return (
    <>
    <Navbar />
    <Sidebar />
    <div className="kanban-page">
      <div className="kanban-header">
        <div>
          <h1>Kanban Board</h1>
          <p>View work orders grouped by their current status.</p>
        </div>

        <button
          className="kanban-list-button"
          onClick={() => navigate("/workorders")}
        >
          View Work Order List
        </button>
      </div>

      <div className="kanban-board">
        {STATUSES.map((status) => {
          const items = workOrders.filter(
            (order) => order.status === status
          );

          return (
            <section className="kanban-column" key={status}>
              <div className="kanban-column-header">
                <h2>{getStatusLabel(status)}</h2>
                <span>{items.length}</span>
              </div>

              <div className="kanban-cards">
                {items.length === 0 ? (
                  <p className="kanban-empty">No work orders</p>
                ) : (
                  items.map((order) => (
                    <button
                      type="button"
                      className="kanban-card"
                      key={order.id}
                      onClick={() => navigate(`/workorders/${order.id}`)}
                    >
                      <strong>
                        {order.workOrderCode || `WO-${order.id}`}
                      </strong>

                      <span className="kanban-card-title">
                        {order.title || "Untitled work order"}
                      </span>

                      <span
  className={`kanban-priority priority-${(
    order.priority || "not-specified"
  ).toLowerCase()}`}
>
  Priority: {order.priority || "Not specified"}
</span>


<div className="kanban-sla">
  <div className="kanban-sla-row">
    <strong>SLA:</strong>

    <span
      className={`kanban-sla-badge sla-${(
        order.slaStatus || "unknown"
      ).toLowerCase()}`}
    >
      {formatSlaStatus(order.slaStatus)}
    </span>
  </div>

  <div className="kanban-sla-due">
    <strong>Due:</strong>
    <span>{formatSlaDueDate(order.slaDueDate)}</span>
  </div>
</div>


<div className="kanban-technician">
  <strong>Technician:</strong>
  <span>{order.technicianName || "Not assigned"}</span>
</div>
            
                    </button>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
    </>
  );
}

export default KanbanBoard;

