import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Activity, ShieldAlert, Clock, Package, Box } from "lucide-react";

// ---- Theme tokens (matches Dashboard/Sales/Products) ----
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
    selectedBg: "#f3e3d4",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    errorBg: "#f7ece0",
    errorBorder: "#e8d3b8",
    errorText: "#a1502e",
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
    selectedBg: "#3a2c1f",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    errorBg: "#3a2c1f",
    errorBorder: "#4a3d2f",
    errorText: "#e0a86c",
  },
};

// action badge tints (kept semantically distinct but warm-toned)
const actionColor = (action, t) => {
  if (action === "ADD") return { bg: t.accentSoft, text: t.accent };
  if (action === "DELETE") return { bg: t.errorBg, text: t.errorText };
  if (action === "UPDATE") return { bg: t.selectedBg, text: t.textSecondary };
  return { bg: t.selectedBg, text: t.textSecondary };
};

export default function StaffManagement() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const ownerId = localStorage.getItem("ownerId");

  const [staffList, setStaffList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logsLoading, setLogsLoading] = useState(false);
  const [error, setError] = useState("");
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

  useEffect(() => {
    if (!ownerId) {
      setError("Owner ID not found. Please log in again.");
      setLoading(false);
      return;
    }
    fetchStaffList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ownerId]);

  const fetchStaffList = async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/staff/list?ownerId=${ownerId}`
      );
      if (!res.ok) throw new Error("Failed to fetch staff list");
      const data = await res.json();
      setStaffList(data);
    } catch (err) {
      console.error(err);
      setError("Could not load staff list. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const fetchStaffActivity = async (staffId) => {
    try {
      setLogsLoading(true);
      setSelectedStaff(staffId);
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/staff/${staffId}/activity`
      );
      if (!res.ok) throw new Error("Failed to fetch activity");
      const data = await res.json();
      setActivityLogs(data);
    } catch (err) {
      console.error(err);
      setActivityLogs([]);
    } finally {
      setLogsLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  };

  // Admin இல்லாதவங்க access பண்ண முடியாது
  if (role !== "ADMIN") {
    return (
      <div style={{ background: t.pageBg, minHeight: "100vh", width: "100%", padding: "40px", textAlign: "center" }}>
        <ShieldAlert size={48} color={t.errorText} style={{ margin: "0 auto 16px" }} />
        <h2 style={{ fontSize: "20px", fontWeight: 600, color: t.textPrimary }}>
          Access Denied
        </h2>
        <p style={{ color: t.textSecondary, marginTop: "8px" }}>
          Only Admins can view staff management.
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

  return (
    <div style={{ background: t.pageBg, minHeight: "100vh", width: "100%", position: "relative", overflowX: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — now relative to the full-width wrapper */}
      <Package size={300} strokeWidth={1}
        style={{ position: "absolute", top: -40, right: -20, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={220} strokeWidth={1}
        style={{ position: "absolute", bottom: 40, left: -30, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      {/* Inner content — keeps original maxWidth so layout doesn't stretch too wide */}
      <div style={{ padding: "32px", maxWidth: "1000px", position: "relative", zIndex: 1 }}>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
          <div style={{
            width: "48px", height: "48px", borderRadius: "12px",
            background: "linear-gradient(145deg, #dba877, #8a5a2e)",
            boxShadow: "0 6px 14px rgba(138,90,46,0.4), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <Users size={24} color="white" />
          </div>
          <div>
            <h2 style={{ fontSize: "20px", fontWeight: 700, color: t.textPrimary, margin: 0 }}>
              Staff Management
            </h2>
            <p style={{ fontSize: "13px", color: t.textSecondary, margin: 0 }}>
              View staff members and their activity
            </p>
          </div>
        </div>

        {error && (
          <div style={{
            background: t.errorBg, border: `1px solid ${t.errorBorder}`, borderRadius: "8px",
            padding: "10px 12px", marginBottom: "16px"
          }}>
            <p style={{ fontSize: "13px", color: t.errorText, margin: 0 }}>{error}</p>
          </div>
        )}

        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>

          {/* Staff List */}
          <div style={{
            flex: "1", minWidth: "280px", background: t.cardBg, borderRadius: "16px",
            padding: "20px", boxShadow: t.cardShadow, border: `1px solid ${t.border}`
          }}>
            <h3 style={{ fontSize: "14px", fontWeight: 700, color: t.textPrimary, marginBottom: "14px" }}>
              Staff Members ({staffList.length})
            </h3>

            {loading ? (
              <p style={{ fontSize: "13px", color: t.textMuted }}>Loading...</p>
            ) : staffList.length === 0 ? (
              <p style={{ fontSize: "13px", color: t.textMuted }}>
                No staff members yet. Use "Add Staff" to create one.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {staffList.map((staff) => (
                  <button
                    key={staff.id}
                    onClick={() => fetchStaffActivity(staff.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "10px 12px", borderRadius: "10px", textAlign: "left",
                      border: selectedStaff === staff.id
                        ? `1.5px solid ${t.accent}` : `1.5px solid ${t.border}`,
                      background: selectedStaff === staff.id ? t.selectedBg : t.cardBg,
                      cursor: "pointer"
                    }}
                  >
                    <div style={{
                      width: "32px", height: "32px", borderRadius: "8px",
                      background: t.accentSoft, display: "flex", alignItems: "center",
                      justifyContent: "center", flexShrink: 0
                    }}>
                      <span style={{ fontSize: "13px", fontWeight: 700, color: t.accent }}>
                        {staff.fullName ? staff.fullName.charAt(0).toUpperCase() : "S"}
                      </span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p style={{ fontSize: "13px", fontWeight: 600, color: t.textPrimary, margin: 0 }}>
                        {staff.fullName}
                      </p>
                      <p style={{
                        fontSize: "11px", color: t.textMuted, margin: 0,
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                      }}>
                        {staff.email}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Activity Panel */}
          <div style={{
            flex: "2", minWidth: "320px", background: t.cardBg, borderRadius: "16px",
            padding: "20px", boxShadow: t.cardShadow, border: `1px solid ${t.border}`
          }}>
            <h3 style={{
              fontSize: "14px", fontWeight: 700, color: t.textPrimary, marginBottom: "14px",
              display: "flex", alignItems: "center", gap: "6px"
            }}>
              <Activity size={16} style={{ color: t.accent }} />
              Activity Log
            </h3>

            {!selectedStaff ? (
              <p style={{ fontSize: "13px", color: t.textMuted }}>
                Select a staff member to view their activity.
              </p>
            ) : logsLoading ? (
              <p style={{ fontSize: "13px", color: t.textMuted }}>Loading activity...</p>
            ) : activityLogs.length === 0 ? (
              <p style={{ fontSize: "13px", color: t.textMuted }}>
                No activity recorded yet for this staff member.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {activityLogs.map((log) => {
                  const colors = actionColor(log.action, t);
                  return (
                    <div key={log.id} style={{
                      display: "flex", alignItems: "flex-start", gap: "10px",
                      padding: "10px 12px", borderRadius: "10px",
                      border: `1px solid ${t.border}`
                    }}>
                      <div style={{
                        width: "30px", height: "30px", borderRadius: "8px",
                        background: t.selectedBg, display: "flex", alignItems: "center",
                        justifyContent: "center", flexShrink: 0
                      }}>
                        <Package size={14} style={{ color: t.textSecondary }} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{
                            fontSize: "11px", fontWeight: 700, padding: "2px 8px",
                            borderRadius: "999px", background: colors.bg, color: colors.text
                          }}>
                            {log.action}
                          </span>
                          <span style={{ fontSize: "12px", color: t.textSecondary }}>
                            {log.entityType}
                          </span>
                        </div>
                        <p style={{ fontSize: "13px", color: t.textPrimary, margin: "4px 0 0" }}>
                          {log.description}
                        </p>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "4px" }}>
                          <Clock size={11} style={{ color: t.textMuted }} />
                          <span style={{ fontSize: "11px", color: t.textMuted }}>
                            {formatDate(log.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}