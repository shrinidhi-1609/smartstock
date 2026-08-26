import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Package, Warehouse,
  ShoppingCart, TrendingUp, Bell,
  ClipboardList, Menu, X, BarChart3,
  ChevronRight, LogOut, MapPin,
  RefreshCw, UserPlus, Users, Sun, Moon,
  Sparkles, PackagePlus
} from "lucide-react";

// ---- Theme tokens (matches Dashboard/Alerts/Orders: copper/cream light, charcoal dark) ----
const THEMES = {
  light: {
    sidebarBg: "linear-gradient(180deg, #f6ede1 0%, #efe1cc 50%, #f6ede1 100%)",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    border: "rgba(44,36,28,0.08)",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    activeBg: "linear-gradient(135deg, rgba(184,98,46,0.16), rgba(184,98,46,0.06))",
    activeBorder: "rgba(184,98,46,0.35)",
    tileInactiveBg: "rgba(44,36,28,0.06)",
    cardBg: "#ffffff",
    cardShadow: "0 4px 20px rgba(90, 62, 40, 0.08)",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
    logoutBg: "rgba(161,80,46,0.1)",
    logoutBorder: "rgba(161,80,46,0.25)",
    logoutColor: "#a1502e",
    tooltipBg: "#2c2420",
    tooltipText: "#f6ede1",
  },
  dark: {
    sidebarBg: "linear-gradient(180deg, #241d15 0%, #2b2319 50%, #241d15 100%)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#786a5d",
    border: "rgba(255,255,255,0.06)",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    activeBg: "linear-gradient(135deg, rgba(224,138,79,0.25), rgba(224,138,79,0.1))",
    activeBorder: "rgba(224,138,79,0.4)",
    tileInactiveBg: "rgba(255,255,255,0.06)",
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    toggleBg: "#3a322c",
    toggleIcon: "#e08a4f",
    logoutBg: "rgba(224,138,79,0.1)",
    logoutBorder: "rgba(224,138,79,0.25)",
    logoutColor: "#e08a4f",
    tooltipBg: "#f2e9df",
    tooltipText: "#2c2420",
  },
};

// 3D gradient icon tints — copper/brown/gold family, one per menu item
const TINTS = {
  light: [
    "linear-gradient(145deg, #dba877, #8a5a2e)",  // Dashboard
    "linear-gradient(145deg, #dd9c7c, #a1502e)",  // Products
    "linear-gradient(145deg, #cc9f68, #6f4a25)",  // Inventory
    "linear-gradient(145deg, #dfc47c, #96731a)",  // Sales
    "linear-gradient(145deg, #e0b076, #a8752f)",  // Forecast
    "linear-gradient(145deg, #c98f6b, #935b2e)",  // Category Insights
    "linear-gradient(145deg, #a87d5a, #5f4023)",  // Reorder Suggestions
    "linear-gradient(145deg, #baa088, #5c4530)",  // Alerts
    "linear-gradient(145deg, #d3a870, #7a5530)",  // Orders
    "linear-gradient(145deg, #c3aa93, #6d5540)",  // Add Staff
    "linear-gradient(145deg, #b8926e, #6f4a25)",  // Staff Management
  ],
  dark: [
    "linear-gradient(145deg, #e8bc85, #a5702f)",
    "linear-gradient(145deg, #e6a480, #b25a34)",
    "linear-gradient(145deg, #d3a870, #7a5530)",
    "linear-gradient(145deg, #e7cd7e, #a8841f)",
    "linear-gradient(145deg, #e9b97e, #b5813a)",
    "linear-gradient(145deg, #d9a172, #a06636)",  // Category Insights
    "linear-gradient(145deg, #c69a6f, #8a5f36)",  // Reorder Suggestions
    "linear-gradient(145deg, #c3aa93, #6d5540)",
    "linear-gradient(145deg, #d3a870, #7a5530)",
    "linear-gradient(145deg, #c9ac8c, #6d5540)",
    "linear-gradient(145deg, #ceab84, #6f4a25)",
  ],
};

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/", group: "main" },
  { icon: Package, label: "Products", path: "/dashboard/products", group: "main" },
  { icon: Warehouse, label: "Inventory", path: "/dashboard/inventory", group: "main" },
  { icon: ShoppingCart, label: "Sales", path: "/dashboard/sales", group: "main" },
  { icon: TrendingUp, label: "Forecast", path: "/dashboard/forecast", group: "main" },
  { icon: Sparkles, label: "Category Insights", path: "/dashboard/category-insights", group: "main" },
  { icon: PackagePlus, label: "Reorder Suggestions", path: "/dashboard/reorder", group: "main" },
  { icon: Bell, label: "Alerts", path: "/dashboard/alerts", group: "main" },
  { icon: ClipboardList, label: "Orders", path: "/dashboard/orders", group: "main" },
  { icon: UserPlus, label: "Add Staff", path: "/dashboard/add-staff", group: "admin", adminOnly: true },
  { icon: Users, label: "Staff Management", path: "/dashboard/staff-management", group: "admin", adminOnly: true },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredPath, setHoveredPath] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();
  const location = useLocation();

  const t = isDark ? THEMES.dark : THEMES.light;
  const tints = isDark ? TINTS.dark : TINTS.light;

  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try {
        document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  const userData = JSON.parse(
    localStorage.getItem("userData") || "{}"
  );

  // Namma plain string ah save pண்ணுறோம் (JSON object illai), so JSON.parse pண்ண venaam்.
  const activeBranchName = localStorage.getItem("activeBranch") || "";
  const role = localStorage.getItem("role");

  const visibleMenuItems = menuItems.filter(
    (item) => !item.adminOnly || role === "ADMIN"
  );
  const mainItems = visibleMenuItems.filter(i => i.group === "main");
  const adminItems = visibleMenuItems.filter(i => i.group === "admin");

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

  const renderMenuItem = (item) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    const tintIndex = visibleMenuItems.indexOf(item);
    const tint = tints[tintIndex % tints.length];

    return (
      <div key={item.path} className="relative"
        onMouseEnter={() => setHoveredPath(item.path)}
        onMouseLeave={() => setHoveredPath(null)}>
        <button
          onClick={() => navigate(item.path)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all duration-200 relative"
          style={{
            background: isActive ? t.activeBg : "transparent",
            border: `1px solid ${isActive ? t.activeBorder : "transparent"}`,
          }}>
          {/* Active accent bar */}
          {isActive && (
            <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full"
              style={{ background: t.accent }} />
          )}
          <div
            className="p-2 rounded-lg flex-shrink-0 transition-transform duration-300 ease-out"
            style={{
              background: isActive ? tint : t.tileInactiveBg,
              boxShadow: isActive
                ? `0 4px 10px rgba(0,0,0,0.25), inset 0 1px 1px rgba(255,255,255,0.3)`
                : "none",
              transform: isActive ? "scale(1.03)" : "scale(1)",
            }}>
            <Icon size={16}
              style={{ color: isActive ? "#ffffff" : t.textMuted }} />
          </div>
          {!collapsed && (
            <>
              <span className="text-sm font-medium flex-1 text-left"
                style={{ color: isActive ? t.textPrimary : t.textSecondary, fontWeight: isActive ? 600 : 500 }}>
                {item.label}
              </span>
              {isActive && (
                <ChevronRight size={14} style={{ color: t.accent }} />
              )}
            </>
          )}
        </button>

        {/* Collapsed-mode tooltip */}
        {collapsed && hoveredPath === item.path && (
          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap z-50"
            style={{ background: t.tooltipBg, color: t.tooltipText, boxShadow: "0 8px 20px rgba(0,0,0,0.25)" }}>
            {item.label}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={`
      ${collapsed ? "w-20" : "w-72"}
      h-screen transition-all duration-300
      flex flex-col fixed left-0 top-0 z-10
    `}
    style={{
      background: t.sidebarBg,
      borderRight: `1px solid ${t.border}`,
    }}>

      {/* Scrollable top section */}
      <div className="flex-1 overflow-y-auto">

        {/* Logo */}
        <div className="flex items-center justify-between p-5"
          style={{ borderBottom: `1px solid ${t.border}` }}>
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl"
                style={{
                  background: `linear-gradient(145deg, ${t.accent}, #8a5a2e)`,
                  boxShadow: `0 6px 14px rgba(184,98,46,0.35), inset 0 1px 1px rgba(255,255,255,0.35)`,
                }}>
                <BarChart3 className="text-white" size={22} />
              </div>
              <div>
                <p className="font-bold text-base" style={{ color: t.textPrimary }}>
                  SmartStock
                </p>
                <p className="text-xs" style={{ color: t.textMuted }}>
                  {userData.companyName || "Inventory System"}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg transition-colors"
            style={{ color: t.textMuted }}>
            {collapsed ? <Menu size={20} /> : <X size={20} />}
          </button>
        </div>

        {/* Active Branch Card */}
        {!collapsed && activeBranchName && (
          <div className="mx-3 mt-4 p-3 rounded-xl"
            style={{ background: t.accentSoft, border: `1px solid ${t.activeBorder}` }}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-semibold" style={{ color: t.textPrimary }}>
                  {activeBranchName}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <MapPin size={10} style={{ color: t.accent }} />
                  <p className="text-xs" style={{ color: t.textSecondary }}>
                    Active Branch
                  </p>
                </div>
              </div>
              {role === "ADMIN" && (
                <button
                  onClick={handleSwitchBranch}
                  className="p-1.5 rounded-lg ml-2"
                  style={{ background: t.cardBg, color: t.accent }}
                  title="Switch Branch">
                  <RefreshCw size={12} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Main Menu */}
        {!collapsed && (
          <p className="text-xs font-semibold px-5 pt-4 pb-2"
            style={{ color: t.textMuted, letterSpacing: "0.1em" }}>
            MAIN MENU
          </p>
        )}
        <nav className="px-3 pb-1">
          {mainItems.map(renderMenuItem)}
        </nav>

        {/* Admin group */}
        {adminItems.length > 0 && (
          <>
            {!collapsed && (
              <p className="text-xs font-semibold px-5 pt-4 pb-2"
                style={{ color: t.textMuted, letterSpacing: "0.1em" }}>
                ADMIN
              </p>
            )}
            <nav className="px-3 pb-3">
              {adminItems.map(renderMenuItem)}
            </nav>
          </>
        )}

        {/* User Card */}
        {!collapsed && (
          <div className="p-4 m-3 rounded-xl"
            style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}` }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0"
                style={{
                  background: `linear-gradient(145deg, ${t.accent}, #8a5a2e)`,
                  boxShadow: `0 0 0 3px ${t.accentSoft}, 0 4px 10px rgba(184,98,46,0.3)`,
                }}>
                {userInitial}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: t.textPrimary }}>
                  {userData.fullName || "User"}
                </p>
                <p className="text-xs" style={{ color: t.textMuted }}>
                  {role === "ADMIN" ? "Admin" : role === "STAFF" ? "Staff" : "Manager"}
                </p>
              </div>
              <div className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: "#4a8c5a", boxShadow: "0 0 0 3px rgba(74,140,90,0.2)" }} />
            </div>
          </div>
        )}
      </div>

      {/* Bottom section — theme toggle + logout, always fixed, never scrolls away */}
      <div className="flex-shrink-0 px-3 pb-4 space-y-2">
        <button
          onClick={toggleTheme}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all ${collapsed ? "justify-center" : ""}`}
          style={{ background: t.toggleBg }}>
          {isDark
            ? <Sun size={16} style={{ color: t.toggleIcon }} />
            : <Moon size={16} style={{ color: t.toggleIcon }} />}
          {!collapsed && (
            <span className="text-sm font-medium" style={{ color: t.textSecondary }}>
              {isDark ? "Light Mode" : "Dark Mode"}
            </span>
          )}
        </button>

        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${collapsed ? "justify-center" : ""}`}
          style={{
            background: t.logoutBg,
            border: `1px solid ${t.logoutBorder}`,
            color: t.logoutColor,
          }}>
          <LogOut size={16} />
          {!collapsed && (
            <span className="text-sm font-medium">Logout</span>
          )}
        </button>
      </div>
    </div>
  );
}