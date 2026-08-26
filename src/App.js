import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/sidebar";
import ChatWidget from "./components/ChatWidget";
import AdminRoute from "./components/AdminRoute";

import LandingPage from "./pages/LandingPage";
import CategoryInsights from "./pages/CategoryInsights";
import ReorderSuggestions from "./pages/ReorderSuggestions";
import Login from "./pages/login";
import Register from "./pages/register";
import Otp from "./pages/Otp";
import ForgotPassword from "./pages/Forgotpassword";
import BranchSelect from "./pages/BranchSelect";

import Dashboard from "./pages/dashboard";
import Products from "./pages/products";
import Inventory from "./pages/inventory";
import Sales from "./pages/sales";
import Forecast from "./pages/forecast";
import Alerts from "./pages/alert";
import Orders from "./pages/order";

import AddStaff from "./pages/AddStaff";
import StaffManagement from "./pages/StaffManagement";

// --------------------
// Private Route
// --------------------
function PrivateRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  return isLoggedIn ? children : <Navigate to="/login" replace />;
}

// --------------------
// Branch Route
// --------------------
function BranchRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const activeBranch = localStorage.getItem("activeBranch");

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (!activeBranch) {
    return <Navigate to="/select-branch" replace />;
  }

  return children;
}

// --------------------
// App
// --------------------
export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Public Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<Otp />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* Branch Selection */}
        <Route
          path="/select-branch"
          element={
            <PrivateRoute>
              <BranchSelect />
            </PrivateRoute>
          }
        />

        {/* Dashboard */}
        <Route
          path="/dashboard/*"
          element={
            <BranchRoute>
              <div
                className="flex"
                style={{
                  background: "#f1f5f9",
                  minHeight: "100vh",
                }}
              >
                <Sidebar />

                <div
                  className="flex-1"
                  style={{ marginLeft: "288px" }}
                >
                  <Routes>
                    <Route
                      path="/"
                      element={<Dashboard />}
                    />

                    <Route
                      path="/products"
                      element={<Products />}
                    />

                    <Route
                      path="/inventory"
                      element={<Inventory />}
                    />

                    <Route
                      path="/sales"
                      element={<Sales />}
                    />

                    <Route
                      path="/forecast"
                      element={<Forecast />}
                    />

                    <Route
                      path="/category-insights"
                      element={<CategoryInsights />}
                    />

                    <Route
                      path="/reorder"
                      element={<ReorderSuggestions />}
                    />

                    <Route
                      path="/alerts"
                      element={<Alerts />}
                    />

                    <Route
                      path="/orders"
                      element={<Orders />}
                    />

                    <Route
                      path="/add-staff"
                      element={
                        <AdminRoute>
                          <AddStaff />
                        </AdminRoute>
                      }
                    />

                    <Route
                      path="/staff-management"
                      element={
                        <AdminRoute>
                          <StaffManagement />
                        </AdminRoute>
                      }
                    />
                  </Routes>
                </div>

                <ChatWidget />
              </div>
            </BranchRoute>
          }
        />

        {/* Invalid Route */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}