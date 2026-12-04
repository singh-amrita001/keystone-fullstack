import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

// =====================================================
// AUTH
// =====================================================

import Home from "./pages/Home";
import SignIn from "./pages/SignIn";
import Register from "./pages/Register";

// =====================================================
// DASHBOARD
// =====================================================

import Dashboard from "./pages/Dashboard";

// =====================================================
// WORK ORDERS
// =====================================================

import WorkOrderList from "./pages/WorkOrderList.jsx";
import WorkOrders from "./pages/WorkOrders";
import WorkOrderDetails from "./pages/WorkOrderDetails";
import EditWorkOrder from "./pages/EditWorkOrder";
import CustomerRequestService from "./pages/CustomerRequestService";

// =====================================================
// KANBAN BOARD
// =====================================================
import KanbanBoard from "./pages/KanbanBoard";


// =====================================================
// CUSTOMERS & SITES
// =====================================================

import Customers from "./pages/Customers";
import Sites from "./pages/Sites";

// =====================================================
// PARTS
// =====================================================

import Part from "./pages/Part";
import PartUsages from "./pages/PartUsages";

// =====================================================
// TIME LOGS
// =====================================================

import TimeLog from "./pages/TimeLogs";

// =====================================================
// USERS
// =====================================================

import Users from "./pages/Users";

// =====================================================
// PROFILE & SETTINGS
// =====================================================

import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* HOME / AUTH */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/signin"
                    element={<SignIn />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* DASHBOARD */}

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                {/* CUSTOMERS */}

                <Route
                    path="/customers"
                    element={<Customers />}
                />

                {/* SITES */}

                <Route
                    path="/sites"
                    element={<Sites />}
                />

                {/* WORK ORDER LIST */}

                <Route
                    path="/workorders"
                    element={<WorkOrderList />}
                />

                {/* CUSTOMER REQUEST SERVICE */}

                <Route
                    path="/workorders/request"
                    element={<CustomerRequestService />}
                />

                {/* CREATE WORK ORDER */}

                <Route
                    path="/workorders/create"
                    element={<WorkOrders />}
                />

                {/* EDIT WORK ORDER */}

                <Route
                    path="/workorders/edit/:id"
                    element={<EditWorkOrder />}
                />

                {/* VIEW WORK ORDER */}

                <Route
                    path="/workorders/:id"
                    element={<WorkOrderDetails />}
                />
                 {/* KANBAN BOARD */}
                 <Route
    path="/workorders/board"
    element={<KanbanBoard />}
/>
                {/* PARTS */}

                <Route
                    path="/parts"
                    element={<Part />}
                />

                {/* PART USAGES */}

                <Route
                    path="/part-usages"
                    element={<PartUsages />}
                />

                {/* TIME LOGS */}

                <Route
                    path="/time-logs"
                    element={<TimeLog />}
                />

                {/* USERS */}

                <Route
                    path="/users"
                    element={<Users />}
                />

                {/* PROFILE */}

                <Route
                    path="/profile"
                    element={<Profile />}
                />

                {/* SETTINGS */}

                <Route
                    path="/settings"
                    element={<Settings />}
                />

                {/* 404 - REDIRECT TO HOME */}

                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/"
                            replace
                        />
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
