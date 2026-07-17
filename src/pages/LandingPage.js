import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Package, ChartBar, Box, Sun, Moon } from "lucide-react";

const QUOTES = [
  "Precision in every count.",
  "Where inventory meets intelligence.",
  "Stock smarter, grow faster.",
  "Every product, perfectly tracked.",
];

const THEMES = {
  light: {
    bg: "#fbfaf7",
    text: "#1c1917",
    subtext: "#78716c",
    accent: "#997253",
    accentText: "#fdfaf6",
    cardBg: "#ffffff",
    cardBorder: "#e7e4de",
    barMuted: "#e7e4de",
    btnBorder: "#d6d3ce",
    btnText: "#44403c",
    success: "#0f6e56",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    barShadow: "rgba(153,114,83,0.35)",
    barGlow: "rgba(153,114,83,0.18)",
  },
  dark: {
    bg: "#1c1917",
    text: "#f5f3ef",
    subtext: "#a8a29e",
    accent: "#d9a877",
    accentText: "#1c1613",
    cardBg: "#262220",
    cardBorder: "#3a352f",
    barMuted: "#3a352f",
    btnBorder: "#44403c",
    btnText: "#e7e4de",
    success: "#5dcaa5",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    barShadow: "rgba(217,168,119,0.4)",
    barGlow: "rgba(217,168,119,0.22)",
  },
};

const BAR_VALUES = [45, 70, 30, 90, 55, 40, 65];

export default function LandingPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("light");
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [hoveredBar, setHoveredBar] = useState(null);
  const t = THEMES[mode];

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setQuoteIndex((i) => (i + 1) % QUOTES.length);
        setVisible(true);
      }, 400);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      minHeight: "100vh", background: t.bg, position: "relative",
      overflow: "hidden", transition: "background 0.3s ease"
    }}>

      <Package size={340} strokeWidth={1}
        style={{ position: "absolute", top: -60, right: -40, color: t.decorIcon, transform: "rotate(12deg)" }} />
      <Box size={260} strokeWidth={1}
        style={{ position: "absolute", bottom: -50, left: -30, color: t.decorIcon2, transform: "rotate(-10deg)" }} />

      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "24px 48px", position: "relative", zIndex: 1
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ChartBar size={22} color={t.accent} />
          <span style={{ fontSize: 17, fontWeight: 600, color: t.text }}>SmartStock</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => setMode(mode === "light" ? "dark" : "light")}
            aria-label="Toggle dark mode"
            style={{
              width: 36, height: 36, borderRadius: 10, border: `1px solid ${t.btnBorder}`,
              background: "transparent", color: t.btnText, display: "flex",
              alignItems: "center", justifyContent: "center", cursor: "pointer"
            }}>
            {mode === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <button onClick={() => navigate("/login")}
            style={{
              background: "transparent", border: `1px solid ${t.btnBorder}`, color: t.btnText,
              padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer"
            }}>
            Log in
          </button>
          <button onClick={() => navigate("/register")}
            style={{
              background: t.accent, border: "none", color: t.accentText,
              padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer"
            }}>
            Register
          </button>
        </div>
      </div>

      <div style={{ textAlign: "center", padding: "80px 24px 60px", position: "relative", zIndex: 1 }}>
        <h1 style={{ fontSize: 40, fontWeight: 600, color: t.text, margin: "0 0 16px" }}>
          SmartStock
        </h1>
        <p style={{
          fontSize: 16, color: t.subtext, margin: 0, minHeight: 24,
          opacity: visible ? 1 : 0, transition: "opacity 0.4s ease"
        }}>
          {QUOTES[quoteIndex]}
        </p>
      </div>

      <div style={{
        maxWidth: 620, margin: "0 auto 80px", background: t.cardBg,
        border: `1px solid ${t.cardBorder}`, borderRadius: 20, padding: "32px 36px",
        boxShadow: mode === "light" ? "0 1px 3px rgba(28,25,23,0.04)" : "none",
        position: "relative", zIndex: 1, transition: "background 0.3s ease"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
          <span style={{ fontSize: 15, color: t.subtext }}>Weekly sales by category</span>
          <span style={{ fontSize: 15, color: t.success, fontWeight: 500 }}>+12.4%</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 160, perspective: 600 }}>
          {BAR_VALUES.map((h, i) => {
            const isAccent = [1, 3, 6].includes(i);
            const isHovered = hoveredBar === i;
            return (
              <div
                key={i}
                onMouseEnter={() => setHoveredBar(i)}
                onMouseLeave={() => setHoveredBar(null)}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  background: isAccent ? t.accent : t.barMuted,
                  borderRadius: "6px 6px 0 0",
                  cursor: "pointer",
                  transformOrigin: "bottom center",
                  transform: isHovered
                    ? "scaleY(1.08) scaleX(1.06) translateY(-6px)"
                    : "scaleY(1) scaleX(1) translateY(0)",
                  boxShadow: isHovered
                    ? `0 14px 22px -6px ${t.barShadow}, 0 0 0 3px ${t.barGlow}`
                    : "0 0 0 0 rgba(0,0,0,0)",
                  transition: "transform 0.28s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.28s ease, background 0.3s ease",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}