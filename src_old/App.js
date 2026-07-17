import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/sidebar";
import Login from "./pages/login";
import Register from "./pages/register";
import Otp from "./pages/Otp";
import BranchSelect from "./pages/BranchSelect";
import Dashboard from "./pages/dashboard";
import Products from "./pages/products";
import Inventory from "./pages/inventory";
import Sales from "./pages/sales";
import Forecast from "./pages/forecast";
import Alerts from "./pages/alert";
import Orders from "./pages/order";

function PrivateRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  return isLoggedIn ? children : <Navigate to="/login" />;
}

function BranchRoute({ children }) {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const activeBranch = localStorage.getItem("activeBranch");
  if (!isLoggedIn) return <Navigate to="/login" />;
  if (!activeBranch) return <Navigate to="/select-branch" />;
  return children;
}

export default function App() {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const activeBranch = localStorage.getItem("activeBranch");

  return (
    <BrowserRouter>
      <Routes>

        {/* Default Route */}
        <Route path="/" element={
          !isLoggedIn
            ? <Navigate to="/register" />
            : !activeBranch
            ? <Navigate to="/select-branch" />
            : <Navigate to="/dashboard" />
        } />

        {/* Public Routes */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<Otp />} />

        {/* Branch Select - After Login */}
        <Route path="/select-branch" element={
          <PrivateRoute>
            <BranchSelect />
          </PrivateRoute>
        } />

        {/* Protected Dashboard Routes */}
        <Route path="/dashboard/*" element={
          <BranchRoute>
            <div className="flex"
              style={{ background: "#f1f5f9", minHeight: "100vh" }}>
              <Sidebar />
              <div className="flex-1" style={{ marginLeft: "288px" }}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/inventory" element={<Inventory />} />
                  <Route path="/sales" element={<Sales />} />
                  <Route path="/forecast" element={<Forecast />} />
                  <Route path="/alerts" element={<Alerts />} />
                  <Route path="/orders" element={<Orders />} />
                </Routes>
              </div>
            </div>
          </BranchRoute>
        } />

      </Routes>
    </BrowserRouter>
  );
}