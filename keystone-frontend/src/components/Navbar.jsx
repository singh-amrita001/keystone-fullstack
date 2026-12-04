import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
   FaChevronDown,
  FaBell,
  FaCheck,
  FaCheckDouble,
  FaExternalLinkAlt,
  FaUserCircle,
  FaCog,
  FaSignOutAlt,
} from "react-icons/fa";

import { logout } from "../services/authService";
import api from "../services/api";
import "../styles/navbar.css";
import { backendUrl } from "../config/backendUrl";

function Navbar() {
  const navigate = useNavigate();

  const name = localStorage.getItem("name") || "Amrita Singh";
  const role = localStorage.getItem("role") || "USER";
  const isAdmin = role.toUpperCase() === "ADMIN";

  const savedImage = localStorage.getItem("profilePic");

  const profilePic =
    savedImage && savedImage !== "null"
      ? savedImage.startsWith("http")
        ? savedImage
        : backendUrl(savedImage)
      : "https://i.pravatar.cc/150?img=12";

  const [notifications, setNotifications] = useState([]);

  
const [showProfileMenu, setShowProfileMenu] = useState(false);
const profileMenuRef = useRef(null);

const handleLogout = () => {
  setShowProfileMenu(false);
  logout();
  navigate("/");
};

useEffect(() => {
  const handleOutsideClick = (event) => {
    if (
      profileMenuRef.current &&
      !profileMenuRef.current.contains(event.target)
    ) {
      setShowProfileMenu(false);
    }
  };

  document.addEventListener("mousedown", handleOutsideClick);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
  };
}, []);


  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // LOAD UNREAD NOTIFICATIONS
  const loadNotifications = async () => {
    try {
      setNotificationError("");

      const [listResponse, countResponse] = await Promise.all([
        api.get("/notifications/unread"),
        api.get("/notifications/unread/count"),
      ]);

      setNotifications(
        Array.isArray(listResponse.data) ? listResponse.data : []
      );

      setUnreadCount(Number(countResponse.data) || 0);
    } catch (error) {
      console.error(
        "Notification loading error:",
        error.response?.status,
        error.response?.data || error.message
      );

      setNotificationError("Unable to load notifications.");
    }
  };

  // INITIAL LOAD AND PERIODIC REFRESH
  useEffect(() => {
    let isMounted = true;

    const fetchNotifications = async () => {
      try {
        const [listResponse, countResponse] = await Promise.all([
          api.get("/notifications/unread"),
          api.get("/notifications/unread/count"),
        ]);

        if (!isMounted) return;

        const notificationList = Array.isArray(listResponse.data)
          ? listResponse.data
          : [];

        setNotifications(notificationList);
        setUnreadCount(Number(countResponse.data) || 0);
        setNotificationError("");
      } catch (error) {
        if (!isMounted) return;

        console.error(
          "Notification loading error:",
          error.response?.status,
          error.response?.data || error.message
        );

        setNotificationError("Unable to load notifications.");
      }
    };

    fetchNotifications();

    const intervalId = window.setInterval(fetchNotifications, 60000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  // OPEN WORK ORDER WHEN A NOTIFICATION IS CLICKED
  const handleNotificationClick = (notification) => {
    openWorkOrder(notification);
  };

  // MARK ONE NOTIFICATION AS READ
  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/notifications/${notificationId}/read`);
      await loadNotifications();
    } catch (error) {
      console.error("Mark notification as read failed:", error);
      console.error(
        "Response:",
        error.response?.status,
        error.response?.data
      );

      setNotificationError("Unable to update notification.");
    }
  };

  // MARK ALL NOTIFICATIONS AS READ
  const markAllAsRead = async () => {
    try {
      const response = await api.put("/notifications/read-all");

      console.log("MARK ALL READ RESPONSE:", response.status);

      await loadNotifications();
    } catch (error) {
      console.error("Mark all as read failed:", error);
      console.error(
        "Response:",
        error.response?.status,
        error.response?.data
      );

      setNotificationError("Unable to update notifications.");
    }
  };

  // OPEN RELATED WORK ORDER
  const openWorkOrder = (notification) => {
    if (!notification?.workOrderId) {
      console.error(
        "Cannot open work order: notification has no workOrderId.",
        notification
      );
      return;
    }

    const workOrderId = notification.workOrderId;

    setShowNotifications(false);
    navigate(`/workorders/${workOrderId}`);
  };

  // FORMAT DATE
  const formatDate = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    return Number.isNaN(date.getTime())
      ? ""
      : date.toLocaleString();
  };

  // RENDER
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div
          className="keystone-logo"
          onClick={() => navigate("/dashboard")}
          title="Keystone Dashboard"
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter") navigate("/dashboard");
          }}
        >
          <div className="logo-inner">K</div>
          <div className="logo-ring"></div>
          <div className="logo-glow"></div>
        </div>

        <div className="brand">
          <h2>Keystone</h2>
          <span>Enterprise Suite</span>
        </div>
      </div>

      <div className="navbar-right">
        <div className="notification-wrapper">
          <button
            type="button"
            className="notification-bell"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={showNotifications}
            onClick={() =>
              setShowNotifications((previous) => !previous)
            }
          >
            <FaBell />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="notification-dropdown"
              role="region"
              aria-label="Notifications panel"
            >
              <div className="notification-header">
                <div>
                  <strong>Notifications</strong>
                  <small>{unreadCount} unread</small>
                </div>

                {(unreadCount > 0 || isAdmin) && (
                  <button
                    type="button"
                    className="mark-all-read"
                    onClick={markAllAsRead}
                    title="Mark all as read"
                  >
                    <FaCheckDouble /> Mark all read
                  </button>
                )}
              </div>

              {notificationError && (
                <p className="notification-error">
                  {notificationError}
                </p>
              )}

              {!notificationError && notifications.length === 0 && (
                <p className="notification-empty">
                  No unread notifications.
                </p>
              )}

              <div className="notification-list">
                {notifications.map((notification) => (
                  <div
                    className="notification-item"
                    key={notification.id}
                  >
                    <div
                      className="notification-item-content"
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      onKeyDown={(event) => {
                        if (
                          event.key === "Enter" ||
                          event.key === " "
                        ) {
                          event.preventDefault();
                          handleNotificationClick(notification);
                        }
                      }}
                    >
                      <span
                        className={`notification-type ${String(
                          notification.type || ""
                        ).toLowerCase()}`}
                      >
                        {String(
                          notification.type || "NOTICE"
                        ).replaceAll("_", " ")}
                      </span>

                      <p>{notification.message}</p>

                      <small>
                        {formatDate(notification.createdAt)}
                      </small>

                      {notification.workOrderId && (
                        <small>
                          Work order ID: {notification.workOrderId}
                        </small>
                      )}

                      <small className="notification-expand-hint">
                        {notification.workOrderId
                          ? "Click to open work order"
                          : "No related work order"}
                      </small>
                    </div>

                    <button
                      type="button"
                      className="mark-read-button"
                      title="Mark as read"
                      aria-label="Mark notification as read"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <FaCheck />
                    </button>

                    {notification.workOrderId && (
                      <button
                        type="button"
                        className="open-work-order-button"
                        onClick={() => openWorkOrder(notification)}
                      >
                        <FaExternalLinkAlt /> Open Work Order
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

<div className="profile-menu-wrapper" ref={profileMenuRef}>
  <button
    type="button"
    className="profile-trigger"
    onClick={() => setShowProfileMenu((previous) => !previous)}
    aria-expanded={showProfileMenu}
  >
    <img
      src={profilePic}
      alt="Profile"
      className="navbar-profile"
    />

    <span className="profile-trigger-info">
      <span className="user-name">{name}</span>
      <span className="user-role">{role}</span>
    </span>

    <FaChevronDown
      className={`profile-arrow ${showProfileMenu ? "rotated" : ""}`}
    />
  </button>

  {showProfileMenu && (
    <div className="profile-dropdown">
      <button
        type="button"
        onClick={() => {
          setShowProfileMenu(false);
          navigate("/profile");
        }}
      >
        <FaUserCircle />
        <span>My Profile</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setShowProfileMenu(false);
          navigate("/settings");
        }}
      >
        <FaCog />
        <span>Settings</span>
      </button>

      <div className="profile-dropdown-divider" />

      <button
        type="button"
        className="profile-logout"
        onClick={handleLogout}
      >
        <FaSignOutAlt />
        <span>Logout</span>
      </button>
    </div>
  )}
</div>

      </div>
    </nav>
  );
}

export default Navbar;

