import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { getDashboardStats } from "../services/dashboardService";
import "../styles/dashboard.css";

import {
  FaClipboardList,
  FaUsers,
  FaCheckCircle,
  FaClock,
  FaArrowUp,
  FaChartLine,
  FaFilter,
  FaTimes,
} from "react-icons/fa";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const EMPTY_STATS = {
  totalOrders: 0,
  pendingOrders: 0,
  completedOrders: 0,
  users: 0,
  atRiskOrders: 0,
  breachedOrders: 0,
  overdueOrders: 0,
  slaCompliance: 0,
  missingCompletionHistoryCount: 0,
};

const EMPTY_FILTERS = {
  status: "",
  priority: "",
  technicianId: "",
  siteId: "",
};

const CHART_COLORS = [
  "#6366f1",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
];

const getList = (responseData) => {
  if (Array.isArray(responseData)) return responseData;
  if (Array.isArray(responseData?.content)) return responseData.content;
  if (Array.isArray(responseData?.data)) return responseData.data;
  if (Array.isArray(responseData?.data?.content)) {
    return responseData.data.content;
  }
  return [];
};

const getStats = (data) => ({
  totalOrders: Number(data?.totalOrders ?? 0),
  pendingOrders: Number(data?.pendingOrders ?? 0),
  completedOrders: Number(data?.completedOrders ?? 0),
  users: Number(data?.users ?? 0),
  atRiskOrders: Number(data?.atRiskOrders ?? 0),
  breachedOrders: Number(data?.breachedOrders ?? 0),
 overdueOrders: Number(
  data?.overdueOrders ?? data?.breachedOrders ?? 0
),
  slaCompliance: Number(data?.slaCompliance ?? 0),
  missingCompletionHistoryCount: Number(data?.missingCompletionHistoryCount ?? 0),
});


function formatActivityDate(activity) {
  // The backend returns the timestamp in the "time" field.
  const dateValue =
    activity?.time ??
    activity?.timestamp ??
    activity?.createdAt;

  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


function formatStatus(status) {
  return String(status ?? "")
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getStatusChartData(items) {
  return items
    .map((item) => ({
      name: formatStatus(item.name),
      value: Number(item.count ?? 0),
    }))
    .filter(
      (item) => Number.isFinite(item.value) && item.value > 0
    );
}

function getTechnicianChartData(items) {
  return items.map((item) => ({
    name: item.name || "Technician",
    workOrders: Number(item.count ?? 0),
  }));
}

function Dashboard() {
  const [stats, setStats] = useState(EMPTY_STATS);

  const [technicianBreakdown, setTechnicianBreakdown] = useState([]);
  const [siteBreakdown, setSiteBreakdown] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [technicians, setTechnicians] = useState([]);
  const [sites, setSites] = useState([]);

  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);

  // Load dashboard statistics using the selected filters.
  const loadStats = async (currentFilters = filters) => {
    try {
      setLoading(true);

      const data = await getDashboardStats(currentFilters);

      console.log("DASHBOARD API DATA:", data);

      setStats(getStats(data));

      setTechnicianBreakdown(
        Array.isArray(data?.technicianBreakdown)
          ? data.technicianBreakdown
          : []
      );

      setSiteBreakdown(
        Array.isArray(data?.siteBreakdown)
          ? data.siteBreakdown
          : []
      );

      setStatusBreakdown(
        Array.isArray(data?.statusBreakdown)
          ? data.statusBreakdown
          : []
      );
    } catch (error) {
      console.error(
        "Dashboard stats error:",
        error.response?.status,
        error.response?.data || error.message
      );

      setStats(EMPTY_STATS);
      setTechnicianBreakdown([]);
      setSiteBreakdown([]);
      setStatusBreakdown([]);
    } finally {
      setLoading(false);
    }
  };

  // Load technician and site filter options.
  const loadFilterOptions = async () => {
    let technicianList = [];
    let siteList = [];

    try {
     const usersResponse = await api.get("/users/technicians");

      console.log("USERS API RESPONSE:", usersResponse.data);

      technicianList = getList(usersResponse.data)
        .filter(
          (user) =>
            String(user?.role ?? "").trim().toUpperCase() ===
            "TECHNICIAN"
        )
        .sort((a, b) =>
          String(a?.name ?? "").localeCompare(
            String(b?.name ?? "")
          )
        );

      console.log("TECHNICIANS FOUND:", technicianList.length);
    } catch (error) {
      console.error(
        "Technician filter loading error:",
        error.response?.status,
        error.response?.data || error.message
      );
    }

    try {
      const sitesResponse = await api.get("/sites");

      console.log("SITES API RESPONSE:", sitesResponse.data);

      siteList = getList(sitesResponse.data);

      console.log("SITES FOUND:", siteList.length);
    } catch (error) {
      console.error(
        "Site filter loading error:",
        error.response?.status,
        error.response?.data || error.message
      );
    }

    return { technicianList, siteList };
  };

  // Initialize dashboard data, filters, and recent activity.
  useEffect(() => {
    let cancelled = false;

    const initializeDashboard = async () => {
      try {
        const data = await getDashboardStats(EMPTY_FILTERS);

        if (cancelled) return;
// console.log("INITIAL DASHBOARD DATA:", data);
// console.log("STATUS BREAKDOWN CHECK:", data?.statusBreakdown);
        
        setStats(getStats(data));

        setTechnicianBreakdown(
          Array.isArray(data?.technicianBreakdown)
            ? data.technicianBreakdown
            : []
        );

        setSiteBreakdown(
          Array.isArray(data?.siteBreakdown)
            ? data.siteBreakdown
            : []
        );

        setStatusBreakdown(
          Array.isArray(data?.statusBreakdown)
            ? data.statusBreakdown
            : []
        );
      } catch (error) {
        if (cancelled) return;

        console.error(
          "Initial dashboard error:",
          error.response?.status,
          error.response?.data || error.message
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const initializeFilters = async () => {
      const { technicianList, siteList } =
        await loadFilterOptions();

      if (cancelled) return;

      setTechnicians(technicianList);
      setSites(siteList);
    };

    const initializeActivity = async () => {
      try {
        setActivityLoading(true);

        const response = await api.get("/dashboard/activity");

        if (cancelled) return;

        setRecentActivity(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (error) {
        if (cancelled) return;

        console.error(
          "Recent activity loading error:",
          error.response?.status,
          error.response?.data || error.message
        );

        setRecentActivity([]);
      } finally {
        if (!cancelled) setActivityLoading(false);
      }
    };

    initializeDashboard();
    initializeFilters();
    initializeActivity();

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle filter changes.
  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Apply selected filters.
  const handleApplyFilters = () => {
    loadStats(filters);
  };

  // Clear filters.
  const handleClearFilters = () => {
    const clearedFilters = { ...EMPTY_FILTERS };

    setFilters(clearedFilters);
    loadStats(clearedFilters);
  };

  const completionRate =
    stats.totalOrders > 0
      ? Math.round(
          (stats.completedOrders / stats.totalOrders) * 100
        )
      : 0;

  const statusChartData = getStatusChartData(statusBreakdown);
  const technicianChartData =
    getTechnicianChartData(technicianBreakdown);

// console.log("STATUS STATE RENDER:", statusBreakdown);
// console.log("STATUS CHART DATA:", statusChartData);


  const slaCompliance = Math.max(
    0,
    Math.min(100, Number(stats.slaCompliance) || 0)
  );

  const slaChartData = [
    { name: "Compliant", value: slaCompliance },
    { name: "Remaining", value: 100 - slaCompliance },
  ];

  return (
    <>
      <Navbar />
      <Sidebar />

      <main className="dashboard-3d-page">
        <div className="dashboard-3d-container">
          {/* HEADER */}
          <section className="dashboard-hero">
            <div>
              <span className="dashboard-eyebrow">
                KEYSTONE / OVERVIEW
              </span>

              <h1>
                Enterprise <span>Dashboard</span>
              </h1>

              <p>
                Monitor work orders, employees and operational
                activity from one centralized workspace.
              </p>
            </div>

            <div className="live-indicator">
              <span></span>
              SYSTEM ONLINE
            </div>
          </section>

          {/* FILTERS */}
          <section className="dashboard-filters">
            <div className="dashboard-filter-header">
              <div>
                <span className="dashboard-filter-label">
                  <FaFilter /> FILTERS
                </span>
                <h2>Dashboard Filters</h2>
              </div>

              <button
                type="button"
                className="dashboard-clear-filter"
                onClick={handleClearFilters}
              >
                <FaTimes /> Clear Filters
              </button>
            </div>

            <div className="dashboard-filter-grid">
              <div className="dashboard-filter-field">
                <label htmlFor="dashboard-status">Status</label>
                <select
                  id="dashboard-status"
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                >
                  <option value="">All Statuses</option>
                  <option value="NEW">New</option>
                  <option value="ASSIGNED">Assigned</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CLOSED">Closed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="dashboard-filter-field">
                <label htmlFor="dashboard-priority">
                  Priority
                </label>
                <select
                  id="dashboard-priority"
                  name="priority"
                  value={filters.priority}
                  onChange={handleFilterChange}
                >
                  <option value="">All Priorities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div className="dashboard-filter-field">
                <label htmlFor="dashboard-technician">
                  Technician
                </label>
                <select
                  id="dashboard-technician"
                  name="technicianId"
                  value={filters.technicianId}
                  onChange={handleFilterChange}
                >
                  <option value="">All Technicians</option>

                  {technicians.map((technician) => (
                    <option
                      key={technician.id ?? technician.email}
                      value={technician.id}
                    >
                      {technician.name ||
                        `Technician ${technician.id}`}
                      {technician.email
                        ? ` (${technician.email})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dashboard-filter-field">
                <label htmlFor="dashboard-site">Site</label>
                <select
                  id="dashboard-site"
                  name="siteId"
                  value={filters.siteId}
                  onChange={handleFilterChange}
                >
                  <option value="">All Sites</option>

                  {sites.map((site) => (
                    <option key={site.id} value={site.id}>
                      {site.name || `Site ${site.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dashboard-filter-action">
                <button
                  type="button"
                  onClick={handleApplyFilters}
                >
                  <FaFilter /> Apply Filters
                </button>
              </div>
            </div>
          </section>


{/* COMPLETION HISTORY WARNING */}
{(stats.missingCompletionHistoryCount ?? 0) > 0 && (
  <div
    className="completion-history-warning"
    role="alert"
  >
    <strong>Completion history needs review</strong>
    <p>
      {stats.missingCompletionHistoryCount} completed/closed work orders
      are missing recorded completion history. SLA compliance may be incomplete.
    </p>
  </div>
)}



          {/* LOADING */}
          {loading ? (
            <div className="dashboard-loading">
              <div className="loading-cube">
                <div></div>
              </div>
              <p>Loading Keystone data...</p>
            </div>
          ) : (
            <>
              {/* SEVEN STAT CARDS */}
              <section className="stats-3d-grid">
                <div className="stat-3d-card blue-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaClipboardList />
                  </div>
                  <div className="stat-content">
                    <span>Total Work Orders</span>
                    <strong>{stats.totalOrders}</strong>
                    <small>
                      <FaArrowUp /> Overall workload
                    </small>
                  </div>
                  <div className="floating-number">01</div>
                </div>

                <div className="stat-3d-card orange-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaClock />
                  </div>
                  <div className="stat-content">
                    <span>Pending Orders</span>
                    <strong>{stats.pendingOrders}</strong>
                    <small>Awaiting completion</small>
                  </div>
                  <div className="floating-number">02</div>
                </div>

                <div className="stat-3d-card green-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaCheckCircle />
                  </div>
                  <div className="stat-content">
                    <span>Completed Orders</span>
                    <strong>{stats.completedOrders}</strong>
                    <small>
                      <FaArrowUp /> Successfully completed
                    </small>
                  </div>
                  <div className="floating-number">03</div>
                </div>

                <div className="stat-3d-card purple-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaUsers />
                  </div>
                  <div className="stat-content">
                    <span>Total Users</span>
                    <strong>{stats.users}</strong>
                    <small>Platform users</small>
                  </div>
                  <div className="floating-number">04</div>
                </div>

                <div className="stat-3d-card orange-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaClock />
                  </div>
                  <div className="stat-content">
                    <span>SLA At Risk</span>
                    <strong>{stats.atRiskOrders}</strong>
                    <small>Due within 24 hours</small>
                  </div>
                  <div className="floating-number">05</div>
                </div>

                <div className="stat-3d-card red-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaClock />
                  </div>
                  <div className="stat-content">
                    <span>SLA Breached</span>
                    <strong>{stats.breachedOrders}</strong>
                    <small>Past SLA deadline</small>
                  </div>
                  <div className="floating-number">06</div>
                </div>

                <div className="stat-3d-card red-card">
                  <div className="card-glow"></div>
                  <div className="stat-icon">
                    <FaClock />
                  </div>
                  <div className="stat-content">
                    <span>Overdue Orders</span>
                    <strong>{stats.overdueOrders}</strong>
                    <small>Currently past SLA deadline</small>
                  </div>
                  <div className="floating-number">07</div>
                </div>
              </section>

              {/* STATUS BREAKDOWN */}
              <section
                className="dashboard-panel"
                style={{ marginTop: "24px" }}
              >
                <div className="panel-header">
                  <div>
                    <span>WORK ORDER ANALYTICS</span>
                    <h2>Status Breakdown</h2>
                  </div>
                  <FaChartLine />
                </div>

                <div className="activity-list">
                  {statusBreakdown.length === 0 ? (
                    <div className="activity-row">
                      <div>
                        <strong>No status data available</strong>
                        <small>
                          Check the dashboard API response.
                        </small>
                      </div>
                    </div>
                  ) : (
                    statusBreakdown.map((item) => {
                      const count = Number(item.count ?? 0);

                      const percentage =
                        stats.totalOrders > 0
                          ? Math.round(
                              (count / stats.totalOrders) * 100
                            )
                          : 0;

                      return (
                        <div
                          className="activity-row"
                          key={item.name}
                        >
                          <div className="activity-icon blue">
                            <FaClipboardList />
                          </div>

                          <div
                            style={{ flex: 1, minWidth: 0 }}
                          >
                            <strong>
                              {formatStatus(item.name)}
                            </strong>

                            <div
                              style={{
                                height: "6px",
                                background:
                                  "rgba(255,255,255,0.1)",
                                borderRadius: "6px",
                                marginTop: "8px",
                                overflow: "hidden",
                              }}
                            >
                              <div
                                style={{
                                  width: `${Math.min(
                                    percentage,
                                    100
                                  )}%`,
                                  height: "100%",
                                  background: "#60a5fa",
                                  borderRadius: "6px",
                                  transition:
                                    "width 0.3s ease",
                                }}
                              />
                            </div>

                            <small>
                              {percentage}% of dashboard work
                              orders
                            </small>
                          </div>

                          <time>{count}</time>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>


             
{/* RECHARTS ANALYTICS */}
<section className="dashboard-charts-grid">
  {/* WORK ORDER DISTRIBUTION */}
  <div className="dashboard-panel dashboard-chart-card">
    <div className="panel-header">
      <div>
        <span>VISUAL ANALYTICS</span>
        <h2>Work Order Distribution</h2>
      </div>
      <FaChartLine />
    </div>

    <div
  className="dashboard-chart-container"
  style={{
    height: "320px",
    minHeight: "320px",
    width: "100%",
    minWidth: 0,
  }}

>

    {statusChartData.length === 0 ? (
        <div className="dashboard-chart-empty">
          No status data available. Check the dashboard API response.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusChartData}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
            >
              {statusChartData.map((item, index) => (
                <Cell
                  key={`${item.name}-${index}`}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  </div>

  {/* SLA COMPLIANCE */}
  <div className="dashboard-panel dashboard-chart-card">
    <div className="panel-header">
      <div>
        <span>SERVICE LEVEL ANALYTICS</span>
        <h2>Completed-Order SLA Compliance</h2>
      </div>
      <FaClock />
    </div>

    <div className="dashboard-chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={slaChartData}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={88}
            startAngle={90}
            endAngle={-270}
            stroke="none"
          >
            <Cell fill="#10b981" />
            <Cell fill="#64748b" />
          </Pie>
          <Tooltip
            formatter={(value) => [`${Number(value).toFixed(1)}%`, "Share"]}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>

      <div className="dashboard-chart-center">
        <strong>{slaCompliance}%</strong>
        <span>On-time completion</span>
      </div>
    </div>

    <p className="dashboard-chart-note">
      Percentage of completed or closed work orders with a recorded completion timestamp that were completed on or before their SLA deadline. Orders without a recorded completion timestamp are excluded. Active overdue orders are tracked separately.
    </p>
  </div>

  {/* TECHNICIAN WORKLOAD */}
  <div className="dashboard-panel dashboard-chart-card dashboard-technician-chart">
    <div className="panel-header">
      <div>
        <span>TEAM PERFORMANCE</span>
        <h2>Technician Workload</h2>
      </div>
      <FaUsers />
    </div>

    <div className="dashboard-chart-container dashboard-technician-chart-container">
      {technicianChartData.length === 0 ? (
        <div className="dashboard-chart-empty">
          No technician data available. Check technicianBreakdown in the API.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={technicianChartData}
            layout="vertical"
            margin={{ top: 8, right: 24, left: 12, bottom: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="rgba(148,163,184,0.25)"
            />
            <XAxis
              type="number"
              allowDecimals={false}
              stroke="currentColor"
            />
            <YAxis
              type="category"
              dataKey="name"
              width={125}
              tick={{ fontSize: 11, fill: "currentColor" }}
              stroke="currentColor"
            />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="workOrders"
              name="Assigned Work Orders"
              fill="#6366f1"
              radius={[0, 6, 6, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  </div>
</section>


              {/* RECENT ACTIVITY AND PERFORMANCE */}
              <section
                className="dashboard-3d-grid"
                style={{ marginTop: "24px" }}
              >
                <div className="dashboard-panel activity-panel">
                  <div className="panel-header">
                    <div>
                      <span>ACTIVITY</span>
                      <h2>Recent Activity</h2>
                    </div>
                    <FaChartLine />
                  </div>

                  <div className="activity-list">
                    {activityLoading ? (
                      <div className="activity-row">
                        <div>
                          <strong>Loading activity...</strong>
                          <small>
                            Fetching recent work-order activity.
                          </small>
                        </div>
                      </div>
                    ) : recentActivity.length === 0 ? (
                      <div className="activity-row">
                        <div>
                          <strong>No recent activity</strong>
                          <small>
                            No activity records are available.
                          </small>
                        </div>
                      </div>
                    ) : (
                      recentActivity.map((activity, index) => (
                        <div
                          className="activity-row"
                          key={`${
                            activity.message ?? "activity"
                          }-${index}`}
                        >
                          <div className="activity-icon blue">
                            <FaClipboardList />
                          </div>

                          <div>
                            <strong>
                              {activity.message ||
                                activity.title ||
                                "Work order activity"}
                            </strong>
                            <small>Recent system activity</small>
                          </div>

                          <time>
                            {formatActivityDate(activity)}
                          </time>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="dashboard-panel summary-panel">
                  <div className="panel-header">
                    <div>
                      <span>ANALYTICS</span>
                      <h2>Performance</h2>
                    </div>
                  </div>

                  <div
                    className="progress-circle"
                    style={{
                      background: `conic-gradient(#60a5fa ${
                        completionRate * 3.6
                      }deg, rgba(255,255,255,0.1) 0deg)`,
                    }}
                  >
                    <div className="progress-inner">
                      <strong>{completionRate}%</strong>
                      <span>Completed</span>
                    </div>
                  </div>

                  <div className="summary-stats">
                    <div>
                      <span>Total</span>
                      <strong>{stats.totalOrders}</strong>
                    </div>

                    <div>
                      <span>Pending</span>
                      <strong>{stats.pendingOrders}</strong>
                    </div>

                    <div>
                      <span>Completed</span>
                      <strong>{stats.completedOrders}</strong>
                    </div>
                  </div>

                  <div className="summary-stats">
                    <div>
                      <span>Completed-Order SLA Compliance</span>
                      <strong>{slaCompliance}%</strong>
                    </div>
                  </div>
                </div>
              </section>

              {/* TECHNICIAN AND SITE BREAKDOWN */}
              <section
                className="dashboard-3d-grid"
                style={{ marginTop: "24px" }}
              >
                <div className="dashboard-panel">
                  <div className="panel-header">
                    <div>
                      <span>WORKLOAD</span>
                      <h2>Technician Breakdown</h2>
                    </div>
                    <FaUsers />
                  </div>

                  <div className="activity-list">
                    {technicianBreakdown.length === 0 ? (
                      <div className="activity-row">
                        <div>
                          <strong>No technician data</strong>
                          <small>
                            No technician assignments found.
                          </small>
                        </div>
                      </div>
                    ) : (
                      technicianBreakdown.map(
                        (technician, index) => (
                          <div
                            className="activity-row"
                            key={`${technician.name}-${index}`}
                          >
                            <div className="activity-icon blue">
                              <FaUsers />
                            </div>

                            <div>
                              <strong>
                                {technician.name || "Technician"}
                              </strong>
                              <small>Assigned work orders</small>
                            </div>

                            <time>{technician.count ?? 0}</time>
                          </div>
                        )
                      )
                    )}
                  </div>
                </div>

                <div className="dashboard-panel">
                  <div className="panel-header">
                    <div>
                      <span>OPERATIONS</span>
                      <h2>Site Breakdown</h2>
                    </div>
                    <FaClipboardList />
                  </div>

                  <div className="activity-list">
                    {siteBreakdown.length === 0 ? (
                      <div className="activity-row">
                        <div>
                          <strong>No site data</strong>
                          <small>
                            No site work orders found.
                          </small>
                        </div>
                      </div>
                    ) : (
                      siteBreakdown.map((site, index) => (
                        <div
                          className="activity-row"
                          key={`${site.name}-${index}`}
                        >
                          <div className="activity-icon purple">
                            <FaClipboardList />
                          </div>

                          <div>
                            <strong>{site.name || "Site"}</strong>
                            <small>
                              Work orders at this site
                            </small>
                          </div>

                          <time>{site.count ?? 0}</time>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>

              {/* FOOTER */}
              <div className="dashboard-footer">
                <span>KEYSTONE ENTERPRISE SUITE</span>
                <span>Work Order Management System</span>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}

export default Dashboard;
