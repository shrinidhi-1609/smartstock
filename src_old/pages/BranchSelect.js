import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3, ShoppingCart, Pill,
  UtensilsCrossed, Shirt, Smartphone,
  Package, BookOpen, LayoutGrid,
  MapPin, ChevronRight, LogOut,
  Gem, Wrench, ShoppingBag, Wheat
} from "lucide-react";

const businessIcons = {
  supermarket: { icon: ShoppingCart,    color: "#3b82f6", label: "Supermarket" },
  pharmacy:    { icon: Pill,            color: "#10b981", label: "Pharmacy" },
  restaurant:  { icon: UtensilsCrossed, color: "#f59e0b", label: "Restaurant" },
  clothing:    { icon: Shirt,           color: "#8b5cf6", label: "Clothing" },
  electronics: { icon: Smartphone,      color: "#06b6d4", label: "Electronics" },
  wholesale:   { icon: Package,         color: "#f97316", label: "Wholesale" },
  stationery:  { icon: BookOpen,        color: "#ec4899", label: "Stationery" },
  jewellery:   { icon: Gem,             color: "#eab308", label: "Jewellery" },
  hardware:    { icon: Wrench,          color: "#64748b", label: "Hardware" },
  kirana:      { icon: ShoppingBag,     color: "#84cc16", label: "Kirana Store" },
  agriculture: { icon: Wheat,           color: "#a16207", label: "Agriculture" },
  other:       { icon: LayoutGrid,      color: "#475569", label: "Other" },
};

export default function BranchSelect() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);

  const userData = JSON.parse(
    localStorage.getItem("userData") || "{}"
  );

  // ✅ FIX: Multiple ways to parse businesses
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
    const bizInfo = businessIcons[biz.typeId] 
      || businessIcons.other;
    const activeBranch = {
      businessType: biz.typeId,
      businessLabel: bizInfo.label,
      businessColor: bizInfo.color,
      branchName: branch.name,
      branchCity: branch.city,
      branchState: branch.state,
      branchPincode: branch.pincode,
      branchIndex: branchIdx,
    };
    setSelected(`${biz.typeId}-${branchIdx}`);
    localStorage.setItem(
      "activeBranch",
      JSON.stringify(activeBranch)
    );
    setTimeout(() => navigate("/dashboard"), 400);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8"
      style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #0f172a 100%)"
      }}>
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="p-2.5 rounded-2xl"
            style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
            <BarChart3 size={22} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-lg">SmartStock</p>
            <p className="text-xs" style={{ color: "#64748b" }}>
              Select Your Branch
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-3xl p-8"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 25px 50px rgba(0,0,0,0.4)"
          }}>

          {/* Welcome */}
          <div className="mb-6 text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
              <span className="text-white text-xl font-bold">
                {userData.fullName
                  ? userData.fullName.charAt(0).toUpperCase()
                  : "U"}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white">
              Welcome, {userData.fullName || "User"}!
            </h2>
            <p className="text-sm mt-1" style={{ color: "#64748b" }}>
              {userData.companyName || "Your Company"} •
              Select a branch to continue
            </p>
          </div>

          {/* Branch List */}
          <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
            {businesses.length === 0 ? (
              <div className="text-center py-8 rounded-xl"
                style={{
                  border: "1px dashed rgba(255,255,255,0.1)",
                  color: "#475569"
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
                  style={{
                    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)"
                  }}>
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
                          ? `${bizInfo.color}22`
                          : "rgba(255,255,255,0.04)",
                        border: isSelected
                          ? `1.5px solid ${bizInfo.color}`
                          : "1.5px solid rgba(255,255,255,0.08)",
                        boxShadow: isSelected
                          ? `0 8px 25px ${bizInfo.color}33`
                          : "none",
                      }}>

                      {/* Icon */}
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `${bizInfo.color}22`,
                          border: `1px solid ${bizInfo.color}44`
                        }}>
                        <Icon size={22} style={{ color: bizInfo.color }} />
                      </div>

                      {/* Details */}
                      <div className="flex-1 text-left">
                        <p className="font-semibold text-white text-sm">
                          {branch.name}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin size={11} style={{ color: "#64748b" }} />
                          <p className="text-xs" style={{ color: "#64748b" }}>
                            {[branch.city, branch.state, branch.pincode]
                              .filter(Boolean).join(", ")}
                          </p>
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-full mt-1.5 inline-block font-medium"
                          style={{
                            background: `${bizInfo.color}22`,
                            color: bizInfo.color
                          }}>
                          {bizInfo.label}
                        </span>
                      </div>

                      {/* Arrow */}
                      <ChevronRight size={18}
                        style={{
                          color: isSelected ? bizInfo.color : "#334155"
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
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "#f87171"
            }}>
            <LogOut size={15} />
            Sign Out
          </button>
        </div>

        <p className="text-center mt-4 text-xs" style={{ color: "#334155" }}>
          SmartStock v1.0 • Inventory Management System
        </p>
      </div>
    </div>
  );
}