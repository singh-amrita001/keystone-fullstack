import {
    FaHome,
    FaClipboardList,
    FaUsers,
    FaSignOutAlt,
    FaBuilding,
    FaMapMarkerAlt,
    FaCogs,
    FaTools,
    FaClock,
    FaColumns,
} from "react-icons/fa";

import {
    useNavigate,
    useLocation,
} from "react-router-dom";

import {
    logout,
    getCurrentUser,
} from "../services/authService";

import "../styles/sidebar.css";

function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    // =========================
    // CURRENT USER AND ROLE
    // =========================

    const currentUser = getCurrentUser();
    const role = (currentUser.role || "").toUpperCase();
    const isCustomer = role === "CUSTOMER";

    // =========================
    // LOGOUT
    // =========================

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    // =========================
    // COMPLETE MENU
    // =========================

    const menuItems = [
        {
            path: "/dashboard",
            label: "Dashboard",
            icon: <FaHome />,
        },
        {
            path: "/customers",
            label: "Customers",
            icon: <FaBuilding />,
        },
        {
            path: "/sites",
            label: "Sites",
            icon: <FaMapMarkerAlt />,
        },
        {
            path: "/workorders",
            label: "Work Orders",
            icon: <FaClipboardList />,
        },

        {
    path: "/workorders/board",
    label: "Kanban Board",
    icon: <FaColumns />,
},
        {
            path: "/parts",
            label: "Parts",
            icon: <FaCogs />,
        },
        {
            path: "/part-usages",
            label: "Part Usages",
            icon: <FaTools />,
        },
        {
            path: "/time-logs",
            label: "Time Logs",
            icon: <FaClock />,
        },
        {
            path: "/users",
            label: "Users",
            icon: <FaUsers />,
        },
        
    ];

    // =========================
    // ROLE-BASED MENU
    // =========================

 const isAdmin = role === "ADMIN";

const visibleMenuItems = isAdmin
  ? menuItems
  : isCustomer
    ? menuItems.filter((item) =>
        ["/dashboard", "/workorders"].includes(item.path)
      )
    : menuItems.filter((item) => item.path !== "/users");

    // =========================
    // ACTIVE MENU
    // =========================

    const isActive = (path) => {
        if (path === "/workorders") {
            return location.pathname.startsWith("/workorders");
        }

        return location.pathname === path;
    };

    // =========================
    // RENDER SIDEBAR
    // =========================

    return (
        <aside className="sidebar">
            {/* ANIMATED BACKGROUND */}
            <div className="sidebar-bg-glow"></div>
            <div className="sidebar-grid"></div>

            {/* SIDEBAR CONTENT */}
            <div className="sidebar-content">
                {/* MAIN MENU */}
                <div className="sidebar-menu">
                    {visibleMenuItems.map((item) => (
                        <button
                            key={item.path}
                            type="button"
                            className={
                                isActive(item.path)
                                    ? "menu-item active"
                                    : "menu-item"
                            }
                            onClick={() => navigate(item.path)}
                        >
                            {/* ICON */}
                            <span className="menu-icon">
                                {item.icon}
                            </span>

                            {/* MENU NAME */}
                            <span className="menu-text">
                                {item.label}
                            </span>

                            {/* ACTIVE INDICATOR */}
                            {isActive(item.path) && (
                                <span className="active-dot"></span>
                            )}
                        </button>
                    ))}
                </div>

                {/* LOGOUT */}
                <button
                    type="button"
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    <span className="logout-icon">
                        <FaSignOutAlt />
                    </span>

                    <span className="logout-text">
                        Logout
                    </span>
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
