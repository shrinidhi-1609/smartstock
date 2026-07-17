import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, ShoppingCart, Pill,
  UtensilsCrossed, Shirt, Smartphone,
  Package, BookOpen, LayoutGrid,
  MapPin, ChevronRight, LogOut,
  Gem, Wrench, ShoppingBag, Wheat, Box
} from "lucide-react";

// ---- Theme tokens (matches Dashboard/Sales/Orders/Alerts) ----
const THEMES = {
  light: {
    pageBg: "#faf5ee",
    cardBg: "#ffffff",
    cardShadow: "0 4px 20px rgba(90, 62, 40, 0.08)",
    innerBg: "#fdfaf5",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    border: "#efe3d4",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    accentGradient: "linear-gradient(135deg, #cd853f, #a0522d)",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    dangerBg: "#f7ece0",
    dangerBorder: "#e8d3b8",
    dangerText: "#a1502e",
  },
  dark: {
    pageBg: "#2b2319",
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    innerBg: "#2f281f",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#786a5d",
    border: "#3a322c",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    accentGradient: "linear-gradient(135deg, #e08a4f, #a0522d)",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    dangerBg: "#3a2c1f",
    dangerBorder: "#4a3d2f",
    dangerText: "#e0a86c",
  },
};

// Business type accents — kept distinct per category but muted to sit in the warm palette
const businessIcons = {
  supermarket: { icon: ShoppingCart,    color: "#b8622e", label: "Supermarket" },
  pharmacy:    { icon: Pill,            color: "#5a8a6a", label: "Pharmacy" },
  restaurant:  { icon: UtensilsCrossed, color: "#c2872f", label: "Restaurant" },
  clothing:    { icon: Shirt,           color: "#8a6a9a", label: "Clothing" },
  electronics: { icon: Smartphone,      color: "#4a8a9a", label: "Electronics" },
  wholesale:   { icon: Package,         color: "#a1502e", label: "Wholesale" },
  stationery:  { icon: BookOpen,        color: "#b0688a", label: "Stationery" },
  jewellery:   { icon: Gem,             color: "#a68a1a", label: "Jewellery" },
  hardware:    { icon: Wrench,          color: "#7a7267", label: "Hardware" },
  kirana:      { icon: ShoppingBag,     color: "#7a9a3a", label: "Kirana Store" },
  agriculture: { icon: Wheat,           color: "#8a6a2e", label: "Agriculture" },
  other:       { icon: LayoutGrid,      color: "#8a7866", label: "Other" },
};

export default function BranchSelect() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(el.getAttribute("data-theme") === "dark");
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const t = isDark ? THEMES.dark : THEMES.light;

  const userData = JSON.parse(
    localStorage.getItem("userData") || "{}"
  );

  // ownerId ah separate ah localStorage la save pண்ணுறோம்
  // (staff/product/activity APIs ku easy ah access panna)
  if (userData.ownerId) {
    localStorage.setItem("ownerId", userData.ownerId);
  }

  // Multiple ways to parse businesses
  const parseBusinesses = () => {
    try {
      // Method 1: businessesJson string
      if (userData.businessesJson) {
        const parsed = typeof userData.businessesJson === "string"
          ? JSON.parse(userData.businessesJson)
          : userData.businessesJson;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }

      // Method 2: businesses array directly
      if (userData.businesses) {
        const parsed = typeof userData.businesses === "string"
          ? JSON.parse(userData.businesses)
          : userData.businesses;
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }

      // Method 3: Fallback from legacy fields
      if (userData.businessType) {
        return [{
          typeId: userData.businessType,
          branches: [{
            name: userData.companyName || "Main Branch",
            city: userData.city || "",
            state: userData.state || "",
            pincode: userData.pincode || ""
          }]
        }];
      }

      return [];
    } catch (e) {
      console.error("Parse error:", e);
      return [];
    }
  };

  const businesses = parseBusinesses();

  // Debug log
  console.log("userData:", userData);
  console.log("businesses parsed:", businesses);

  const handleSelect = (biz, branch, branchIdx) => {
    setSelected(`${biz.typeId}-${branchIdx}`);

    // 🔑 FIX: Products.jsx / Dashboard.jsx / businessType.js oda
    // getUserBusinessType() function "activeBusinessType" nu oru
    // PLAIN STRING key ah dhaan padikkum. Munnaadi idhu set aagalaya,
    // adhanaala eppo Pharmacy/Restaurant click pண்ணாலும், fallback la
    // irundhu (userData.businessType, always "supermarket") edukkiruchu.
    localStorage.setItem("activeBusinessType", biz.typeId);

    // 🔑 FIX: Sidebar.jsx oda "activeBranch" ah PLAIN STRING ah
    // (branch name) padikkiradhu — JSON object ah illa. Munnaadi
    // JSON.stringify(activeBranch) nu object ah store pண்ணினadhu
    // mismatch, adhanaala Sidebar la Active Branch card correct ah
    // varala.
    localStorage.setItem("activeBranch", branch.name);

    setTimeout(() => navigate("/dashboard"), 400);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative"
      style={{ background: t.pageBg, overflow: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches Dashboard/Sales/Orders/Alerts */}
      <Package size={320} strokeWidth={1}
        style={{ position: "absolute", top: -50, right: -30, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={240} strokeWidth={1}
        style={{ position: "absolute", bottom: 60, left: -40, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      <div className="w-full max-w-lg relative" style={{ zIndex: 1 }}>

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="p-2.5 rounded-2xl"
            style={{
              background: "linear-gradient(145deg, #dba877, #8a5a2e)",
              boxShadow: "0 6px 14px rgba(138,90,46,0.4), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)",
            }}>
            <BarChart3 size={22} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-lg" style={{ color: t.textPrimary }}>SmartStock</p>
            <p className="text-xs" style={{ color: t.textMuted }}>
              Select Your Branch
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8"
          style={{
            background: t.cardBg,
            border: `1px solid ${t.border}`,
            boxShadow: t.cardShadow,
          }}>

          {/* Welcome */}
          <div className="mb-6 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
              style={{
                background: "linear-gradient(145deg, #dba877, #8a5a2e)",
                boxShadow: "0 6px 14px rgba(138,90,46,0.4), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)",
              }}>
              <span className="text-white text-xl font-bold">
                {userData.fullName
                  ? userData.fullName.charAt(0).toUpperCase()
                  : "U"}
              </span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>
              Welcome, {userData.fullName || "User"}!
            </h2>
            <p className="text-sm mt-1" style={{ color: t.textSecondary }}>
              {userData.companyName || "Your Company"} •
              Select a branch to continue
            </p>
          </div>

          {/* Branch List */}
          <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
            {businesses.length === 0 ? (
              <div className="text-center py-8 rounded-xl"
                style={{
                  border: `1px dashed ${t.border}`,
                  color: t.textMuted
                }}>
                <p className="text-sm">No branches found!</p>
                <p className="text-xs mt-1">
                  Please contact support or register again.
                </p>
                <button
                  onClick={() => {
                    localStorage.clear();
                    navigate("/register");
                  }}
                  className="mt-3 px-4 py-2 rounded-xl text-xs font-semibold text-white"
                  style={{ background: t.accentGradient }}>
                  Register Again
                </button>
              </div>
            ) : (
              businesses.map(biz => {
                const bizInfo = businessIcons[biz.typeId]
                  || businessIcons.other;
                const Icon = bizInfo.icon;

                return (biz.branches || []).map((branch, branchIdx) => {
                  const key = `${biz.typeId}-${branchIdx}`;
                  const isSelected = selected === key;

                  return (
                    <button
                      key={key}
                      onClick={() => handleSelect(biz, branch, branchIdx)}
                      className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-200"
                      style={{
                        background: isSelected
                          ? `${bizInfo.color}18`
                          : t.innerBg,
                        border: isSelected
                          ? `1.5px solid ${bizInfo.color}`
                          : `1.5px solid ${t.border}`,
                        boxShadow: isSelected
                          ? `0 8px 25px ${bizInfo.color}33`
                          : "none",
                      }}>

                      {/* Icon */}
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `${bizInfo.color}1c`,
                          border: `1px solid ${bizInfo.color}44`
                        }}>
                        <Icon size={22} style={{ color: bizInfo.color }} />
                      </div>

                      {/* Details */}
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-sm" style={{ color: t.textPrimary }}>
                          {branch.name}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin size={11} style={{ color: t.textMuted }} />
                          <p className="text-xs" style={{ color: t.textMuted }}>
                            {[branch.city, branch.state, branch.pincode]
                              .filter(Boolean).join(", ")}
                          </p>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full mt-1.5 inline-block font-medium"
                          style={{
                            background: `${bizInfo.color}1c`,
                            color: bizInfo.color
                          }}>
                          {bizInfo.label}
                        </span>
                      </div>

                      {/* Arrow */}
                      <ChevronRight size={18}
                        style={{
                          color: isSelected ? bizInfo.color : t.textMuted
                        }} />
                    </button>
                  );
                });
              })
            )}
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
            style={{
              background: t.dangerBg,
              border: `1px solid ${t.dangerBorder}`,
              color: t.dangerText
            }}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>

        <p className="text-center mt-4 text-xs" style={{ color: t.textMuted }}>
          SmartStock v1.0 • Inventory Management System
        </p>
      </div>
    </div>
  );
}