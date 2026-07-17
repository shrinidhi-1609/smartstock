import React, { useState, useEffect } from "react";
import { Lightbulb, X } from "lucide-react";
import { formGuidanceContent, defaultGuidance } from "./formGuidanceContent";

/**
 * Usage in Register.jsx:
 *
 *   import FormGuideChatbot from "./FormGuideChatbot";
 *   const [activeField, setActiveField] = useState(null);
 *
 *   <input name="companyName" onFocus={() => setActiveField("companyName")} ... />
 *   <input name="pincode" onFocus={() => setActiveField("pincode")} ... />
 *
 *   // Render once, anywhere in Step 3 (or the whole form):
 *   <FormGuideChatbot activeField={activeField} />
 *
 * The `name` you pass to onFocus must match a key in formGuidanceContent.js.
 */
export default function FormGuideChatbot({ activeField }) {
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);

  const guidance = activeField
    ? formGuidanceContent[activeField] || defaultGuidance
    : null;

  useEffect(() => {
    if (activeField) {
      setDismissed(false); // re-show automatically when user moves to a new field
      setVisible(true);
    }
  }, [activeField]);

  if (!guidance || dismissed || !visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: 24,
        zIndex: 1000,
        width: 280,
        background: "#fff",
        borderRadius: 14,
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        padding: 14,
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        animation: "fadeIn 0.2s ease",
      }}
    >
      <div
        style={{
          background: "#eef2ff",
          borderRadius: "50%",
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Lightbulb size={16} color="#4f46e5" />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, color: "#1f2937" }}>
          {guidance.title}
        </div>
        <div style={{ fontSize: 12.5, color: "#4b5563", lineHeight: 1.4 }}>
          {guidance.message}
        </div>
      </div>

      <X
        size={16}
        style={{ cursor: "pointer", color: "#9ca3af", flexShrink: 0 }}
        onClick={() => {
          setDismissed(true);
          setVisible(false);
        }}
      />
    </div>
  );
}