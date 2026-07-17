import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, Mail, Lock, User, ShieldAlert, CheckCircle, Store } from "lucide-react";

// ---- Theme tokens (matches Dashboard/Sales/StaffManagement) ----
const THEMES = {
  light: {
    pageBg: "#faf5ee",
    cardBg: "#ffffff",
    cardShadow: "0 4px 20px rgba(90, 62, 40, 0.08)",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    border: "#efe3d4",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    accentGradient: "linear-gradient(135deg, #cd853f, #a0522d)",
    inputBg: "#fff",
    inputBorder: "#efe3d4",
    iconMuted: "#b3a494",
    errorBg: "#f7ece0",
    errorBorder: "#e8d3b8",
    errorText: "#a1502e",
    successBg: "#f0f5ea",
    successBorder: "#dbe8cb",
    successText: "#5a7a3a",
    disabledBg: "#e8d9c4",
  },
  dark: {
    pageBg: "#2b2319",
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#8a7c6d",
    border: "#4a3d2f",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    accentGradient: "linear-gradient(135deg, #e08a4f, #a0522d)",
    inputBg: "#3a2f24",
    inputBorder: "#4a3d2f",
    iconMuted: "#8a7c6d",
    errorBg: "#3a2c1f",
    errorBorder: "#4a3d2f",
    errorText: "#e0a86c",
    successBg: "#2c3324",
    successBorder: "#3f4a34",
    successText: "#a8cc84",
    disabledBg: "#4a3d2f",
  },
};

export default function AddStaff() {
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessType, setSelectedBusinessType] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    const el = document.documentElement;
    const observer = new MutationObserver(() => {
      setIsDark(el.getAttribute("data-theme") === "dark");
    });
    observer.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  const t = isDark ? THEMES.dark : THEMES.light;

  const role = localStorage.getItem("role");
  const adminEmail = localStorage.getItem("userEmail");

  // Admin oda businesses ah localStorage la irundhu load pண்ணுறோம்
  useEffect(() => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      let parsed = [];

      if (userData.businessesJson) {
        parsed = typeof userData.businessesJson === "string"
          ? JSON.parse(userData.businessesJson)
          : userData.businessesJson;
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        setBusinesses(parsed);
        setSelectedBusinessType(parsed[0].typeId);
        if (parsed[0].branches && parsed[0].branches.length > 0) {
          setSelectedBranch(parsed[0].branches[0].name);
        }
      }
    } catch (e) {
      console.error("Error parsing businesses:", e);
    }
  }, []);

  const currentBranches =
    businesses.find(b => b.typeId === selectedBusinessType)?.branches || [];

  const handleBusinessTypeChange = (typeId) => {
    setSelectedBusinessType(typeId);
    const biz = businesses.find(b => b.typeId === typeId);
    if (biz && biz.branches && biz.branches.length > 0) {
      setSelectedBranch(biz.branches[0].name);
    } else {
      setSelectedBranch("");
    }
  };

  const validateEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleAddStaff = async () => {
    setError("");
    setSuccess("");

    if (!staffName.trim() || !staffEmail.trim() || !staffPassword.trim()) {
      setError("Please fill all fields");
      return;
    }
    if (!validateEmail(staffEmail)) {
      setError("Enter a valid email address");
      return;
    }
    if (staffPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (!selectedBusinessType || !selectedBranch) {
      setError("Please select a business type and branch");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(
        "http://localhost:8080/api/auth/add-staff",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            adminEmail,
            staffName,
            staffEmail,
            staffPassword,
            assignedBusinessType: selectedBusinessType,
            assignedBranchName: selectedBranch,
          }),
        }
      );

      const data = await response.text();

      if (response.ok) {
        setSuccess(`Staff account created for ${selectedBranch}!`);
        setStaffName("");
        setStaffEmail("");
        setStaffPassword("");
      } else {
        setError(data || "Failed to create staff account");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Make sure backend is running on port 8080.");
    } finally {
      setLoading(false);
    }
  };

  if (role !== "ADMIN") {
    return (
      <div style={{ background: t.pageBg, minHeight: "100vh", width: "100%", padding: "40px", textAlign: "center" }}>
        <ShieldAlert size={48} color={t.errorText} style={{ margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: "20px", fontWeight: 600, color: t.textPrimary }}>
          Access Denied
        </h2>
        <p style={{ color: t.textSecondary, marginTop: "8px" }}>
          Only Admins can add staff members.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          style={{
            marginTop: "20px", padding: "10px 20px", borderRadius: "8px",
            background: t.accentGradient, color: "white", border: "none", cursor: "pointer"
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const inputStyle = {
    width: "100%", padding: "10px 12px 10px 38px", borderRadius: "8px",
    border: `1px solid ${t.inputBorder}`, fontSize: "14px", outline: "none",
    boxSizing: "border-box", background: t.inputBg, color: t.textPrimary
  };

  return (
    <div style={{ background: t.pageBg, minHeight: "100vh", width: "100%", transition: "background 0.3s ease" }}>
      <div style={{ padding: "32px", maxWidth: "500px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <div style={{
            width: "48px", height: "48px", borderRadius: "12px",
            background: "linear-gradient(145deg, #dba877, #8a5a2e)",
            boxShadow: "0 6px 14px rgba(138,90,46,0.4), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <UserPlus size={24} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 700, color: t.textPrimary, margin: 0 }}>
              Add Staff Member
            </h2>
            <p style={{ fontSize: "13px", color: t.textSecondary, margin: 0 }}>
              Create a staff account and assign a branch
            </p>
          </div>
        </div>

        <div style={{
          background: t.cardBg, borderRadius: "16px", padding: "28px",
          boxShadow: t.cardShadow, border: `1px solid ${t.border}`
        }}>
          {/* Staff Name */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: "6px" }}>
              Full Name
            </label>
            <div style={{ position: "relative" }}>
              <User size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: t.iconMuted }} />
              <input
                type="text"
                placeholder="Enter staff name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Staff Email */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: "6px" }}>
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: t.iconMuted }} />
              <input
                type="email"
                placeholder="Enter staff email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Staff Password */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: "6px" }}>
              Temporary Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: t.iconMuted }} />
              <input
                type="text"
                placeholder="Set a password for staff"
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Business Type */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: "6px" }}>
              Business Type
            </label>
            <div style={{ position: "relative" }}>
              <Store size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: t.iconMuted }} />
              <select
                value={selectedBusinessType}
                onChange={(e) => handleBusinessTypeChange(e.target.value)}
                style={{ ...inputStyle, cursor: "pointer" }}
              >
                {businesses.length === 0 ? (
                  <option value="">No businesses found</option>
                ) : (
                  businesses.map((biz) => (
                    <option key={biz.typeId} value={biz.typeId}>
                      {biz.typeId}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Branch */}
          <div style={{ marginBottom: "20px" }}>
            <label style={{ fontSize: "13px", fontWeight: 600, color: t.textSecondary, display: "block", marginBottom: "6px" }}>
              Branch
            </label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              style={{
                width: "100%", padding: "10px 12px", borderRadius: "8px",
                border: `1px solid ${t.inputBorder}`, fontSize: "14px", outline: "none",
                boxSizing: "border-box", background: t.inputBg, color: t.textPrimary, cursor: "pointer"
              }}
            >
              {currentBranches.length === 0 ? (
                <option value="">No branches found</option>
              ) : (
                currentBranches.map((branch, idx) => (
                  <option key={idx} value={branch.name}>
                    {branch.name} {branch.city ? `— ${branch.city}` : ""}
                  </option>
                ))
              )}
            </select>
          </div>

          {error && (
            <div style={{
              background: t.errorBg, border: `1px solid ${t.errorBorder}`, borderRadius: "8px",
              padding: "10px 12px", marginBottom: "16px"
            }}>
              <p style={{ fontSize: "13px", color: t.errorText, margin: 0 }}>{error}</p>
            </div>
          )}

          {success && (
            <div style={{
              background: t.successBg, border: `1px solid ${t.successBorder}`, borderRadius: "8px",
              padding: "10px 12px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px"
            }}>
              <CheckCircle size={16} color={t.successText} />
              <p style={{ fontSize: "13px", color: t.successText, margin: 0 }}>{success}</p>
            </div>
          )}

          <button
            onClick={handleAddStaff}
            disabled={loading}
            style={{
              width: "100%", padding: "12px", borderRadius: "8px", border: "none",
              background: loading ? t.disabledBg : t.accentGradient,
              color: "white", fontWeight: 600, fontSize: "14px", cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Creating..." : "Create Staff Account"}
          </button>
        </div>
      </div>
    </div>
  );
}