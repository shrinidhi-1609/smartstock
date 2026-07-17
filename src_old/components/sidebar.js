import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Package, Warehouse,
  ShoppingCart, TrendingUp, Bell,
  ClipboardList, Menu, X, BarChart3,
  ChevronRight, LogOut, MapPin,
  RefreshCw
} from "lucide-react";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard",
    path: "/dashboard/", color: "text-blue-400" },
  { icon: Package, label: "Products",
    path: "/dashboard/products", color: "text-purple-400" },
  { icon: Warehouse, label: "Inventory",
    path: "/dashboard/inventory", color: "text-green-400" },
  { icon: ShoppingCart, label: "Sales",
    path: "/dashboard/sales", color: "text-yellow-400" },
  { icon: TrendingUp, label: "Forecast",
    path: "/dashboard/forecast", color: "text-pink-400" },
  { icon: Bell, label: "Alerts",
    path: "/dashboard/alerts", color: "text-red-400" },
  { icon: ClipboardList, label: "Orders",
    path: "/dashboard/orders", color: "text-indigo-400" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const userData = JSON.parse(
    localStorage.getItem("userData") || "{}"
  );
  const activeBranch = JSON.parse(
    localStorage.getItem("activeBranch") || "{}"
  );

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleSwitchBranch = () => {
    localStorage.removeItem("activeBranch");
    navigate("/select-branch");
  };

  const userInitial = userData.fullName
    ? userData.fullName.charAt(0).toUpperCase()
    : "U";

  return (
    <div className={`
      ${collapsed ? "w-20" : "w-72"}
      min-h-screen transition-all duration-300
      flex flex-col fixed left-0 top-0 z-10
    `}
    style={{
      background: "linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
      borderRight: "1px solid rgba(255,255,255,0.05)"
    }}>

      {/* Logo */}
      <div className="flex items-center justify-between p-5"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
              <BarChart3 className="text-white" size={22} />
            </div>
            <div>
              <p className="text-white font-bold text-base">
                SmartStock
              </p>
              <p className="text-xs" style={{ color: "#94a3b8" }}>
                {userData.companyName || "Inventory System"}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg"
          style={{ color: "#94a3b8" }}>
          {collapsed ? <Menu size={20} /> : <X size={20} />}
        </button>
      </div>

      {/* Active Branch Card */}
      {!collapsed && activeBranch.branchName && (
        <div className="mx-3 mt-4 p-3 rounded-xl"
          style={{
            background: `${activeBranch.businessColor || "#3b82f6"}15`,
            border: `1px solid ${activeBranch.businessColor || "#3b82f6"}33`
          }}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-xs font-semibold text-white">
                {activeBranch.branchName}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin size={10} style={{ color: "#64748b" }} />
                <p className="text-xs" style={{ color: "#64748b" }}>
                  {activeBranch.branchCity}
                  {activeBranch.branchState
                    ? `, ${activeBranch.branchState}`
                    : ""}
                </p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1.5 inline-block font-medium"
                style={{
                  background: `${activeBranch.businessColor || "#3b82f6"}22`,
                  color: activeBranch.businessColor || "#3b82f6"
                }}>
                {activeBranch.businessLabel}
              </span>
            </div>
            <button
              onClick={handleSwitchBranch}
              className="p-1.5 rounded-lg ml-2"
              style={{
                background: "rgba(255,255,255,0.05)",
                color: "#64748b"
              }}
              title="Switch Branch">
              <RefreshCw size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Menu Label */}
      {!collapsed && (
        <p className="text-xs font-semibold px-5 pt-4 pb-2"
          style={{ color: "#475569", letterSpacing: "0.1em" }}>
          MAIN MENU
        </p>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 pb-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-1 transition-all duration-200"
              style={{
                background: isActive
                  ? "linear-gradient(135deg, rgba(59,130,246,0.3), rgba(139,92,246,0.3))"
                  : "transparent",
                border: isActive
                  ? "1px solid rgba(59,130,246,0.4)"
                  : "1px solid transparent",
              }}>
              <div className={`p-1.5 rounded-lg
                ${isActive ? "bg-blue-500" : "bg-gray-800"}`}>
                <Icon size={16}
                  className={isActive ? "text-white" : item.color} />
              </div>
              {!collapsed && (
                <>
                  <span className={`text-sm font-medium flex-1 text-left
                    ${isActive ? "text-white" : "text-gray-400"}`}>
                    {item.label}
                  </span>
                  {isActive && (
                    <ChevronRight size={14} className="text-blue-400" />
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Card */}
      {!collapsed && (
        <div className="p-4 m-3 rounded-xl"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)"
          }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
              {userInitial}
            </div>
            <div className="flex-1">
              <p className="text-white text-xs font-semibold">
                {userData.fullName || "User"}
              </p>
              <p className="text-xs" style={{ color: "#64748b" }}>
                {activeBranch.businessLabel || "Manager"}
              </p>
            </div>
            <div className="w-2 h-2 rounded-full bg-green-400" />
          </div>
        </div>
      )}

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-3 mx-3 mb-4 rounded-xl transition-all"
        style={{
          background: "rgba(239,68,68,0.1)",
          border: "1px solid rgba(239,68,68,0.2)",
          color: "#f87171"
        }}>
        <LogOut size={16} />
        {!collapsed && (
          <span className="text-sm font-medium">Logout</span>
        )}
      </button>
    </div>
  );
}