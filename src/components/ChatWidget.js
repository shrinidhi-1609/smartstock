import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { getUserBusinessType, getUserId } from "../utils/businessType";

// TODO: change this to your actual backend base URL if it's not same-origin
const API_BASE = `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}`;

// Languages available for voice input/output. Add more BCP-47 codes if needed.
const VOICE_LANGUAGES = [
  { code: "en-IN", label: "English" },
  { code: "ta-IN", label: "தமிழ்" },
  { code: "hi-IN", label: "हिन्दी" },
  { code: "te-IN", label: "తెలుగు" },
  { code: "kn-IN", label: "ಕನ್ನಡ" },
  { code: "ml-IN", label: "മലയാളം" },
  { code: "mr-IN", label: "मराठी" },
  { code: "gu-IN", label: "ગુજરાતી" },
  { code: "bn-IN", label: "বাংলা" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ" },
];

// Reads the same localStorage keys the rest of the app already uses for
// multi-tenancy. ownerId lives inside the "userData" JSON object (same as
// the app's getUserId() utility). businessType/branchName are separate keys —
// verify these two match what BranchSelect.js / Products.js actually store.
const getStoredContext = () => {
  return {
    ownerId: getUserId(),
    businessType: getUserBusinessType(),
    branchName: localStorage.getItem("branchName") || localStorage.getItem("activeBranch") || null,
  };
};

// Converts basic markdown (**bold**, *italic*) to safe HTML for chat bubbles
const renderMarkdown = (text) => {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br/>");
};

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! I'm your SmartStock helper. Ask me how to use any feature — like adding products, bulk upload, or checking low stock." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState("en-IN");
  const [speakEnabled, setSpeakEnabled] = useState(true);
  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  // Set up SpeechRecognition once (browser built-in, free — Chrome/Edge support best)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return; // browser doesn't support it, mic button will be disabled

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  // Keep recognition language in sync with the selected dropdown
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = voiceLang;
    }
  }, [voiceLang]);

  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      alert("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.lang = voiceLang;
      recognition.start();
      setIsListening(true);
    }
  };

  const speak = (text) => {
    if (!speakEnabled) return;
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel(); // stop any ongoing speech first
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLang;
    synth.speak(utterance);
  };

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const newMessages = [...messages, { role: "user", text: trimmed }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const { ownerId, businessType, branchName } = getStoredContext();

      // Step 1: try to parse this as an action command (add stock, update price, add product)
      const actionRes = await fetch(`${API_BASE}/api/ai/action/parse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, ownerId, businessType, branchName }),
      });
      const actionData = await actionRes.json();

      if (actionData.actionType && actionData.actionType !== "UNKNOWN") {
        if (actionData.needsClarification) {
          const clarText = actionData.clarificationMessage || "Could you clarify that?";
          setMessages((prev) => [...prev, { role: "assistant", text: clarText }]);
          speak(clarText);
        } else {
          setMessages((prev) => [...prev, { role: "assistant", type: "action-confirm", action: actionData }]);
          speak(actionData.confirmationMessage);
        }
        setLoading(false);
        return;
      }

      // Step 2: not an action (a question) — fall back to normal Q&A chat
      // sending ownerId + businessType so Gemini gets live data,
      // and language so it replies in the selected voice language.
      const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, ownerId, businessType, language: voiceLang }),
      });
      const data = await res.json();
      const replyText = data.reply || "Sorry, no response.";
      setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
      speak(replyText);
    } catch (err) {
      const errText = "Connection error. Please check your network and try again.";
      setMessages((prev) => [...prev, { role: "assistant", text: errText }]);
    } finally {
      setLoading(false);
    }
  };

  // Called when the owner taps "Confirm" on an action card
  const confirmAction = async (action, messageIndex) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/ai/action/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action),
      });
      const data = await res.json();
      const resultText = data.reply || "Done.";
      setMessages((prev) => {
        const updated = [...prev];
        updated[messageIndex] = { role: "assistant", text: resultText };
        return updated;
      });
      speak(resultText);
    } catch (err) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[messageIndex] = { role: "assistant", text: "Something went wrong. Please try again." };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  };

  // Called when the owner taps "Cancel" on an action card
  const cancelAction = (messageIndex) => {
    setMessages((prev) => {
      const updated = [...prev];
      updated[messageIndex] = { role: "assistant", text: "Okay, cancelled. No changes made." };
      return updated;
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 1000, fontFamily: "inherit" }}>
      {open && (
        <div
          style={{
            width: 340,
            height: 480,
            background: "#fff",
            borderRadius: 16,
            boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
            display: "flex",
            flexDirection: "column",
            marginBottom: 12,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <div style={{ background: "#8B5E3C", color: "#fff", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>SmartStock Helper</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <select
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value)}
                style={{
                  fontSize: 11,
                  borderRadius: 6,
                  border: "none",
                  padding: "3px 4px",
                  background: "rgba(255,255,255,0.2)",
                  color: "#fff",
                  outline: "none",
                }}
                title="Voice language"
              >
                {VOICE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} style={{ color: "#000" }}>
                    {l.label}
                  </option>
                ))}
              </select>
              {speakEnabled ? (
                <Volume2 size={16} style={{ cursor: "pointer" }} onClick={() => setSpeakEnabled(false)} title="Mute replies" />
              ) : (
                <VolumeX size={16} style={{ cursor: "pointer" }} onClick={() => setSpeakEnabled(true)} title="Unmute replies" />
              )}
              <X size={18} style={{ cursor: "pointer" }} onClick={() => setOpen(false)} />
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} style={{ flex: 1, padding: 12, overflowY: "auto", background: "#f8fafc" }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                  marginBottom: 8,
                }}
              >
                {m.type === "action-confirm" ? (
                  <div
                    style={{
                      maxWidth: "85%",
                      padding: 12,
                      borderRadius: 12,
                      fontSize: 13,
                      background: "#fff",
                      border: "1.5px solid #8B5E3C",
                    }}
                  >
                    <div style={{ marginBottom: 10, color: "#1f2937", lineHeight: 1.4 }}>
                      {m.action.confirmationMessage}
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => confirmAction(m.action, i)}
                        disabled={loading}
                        style={{
                          flex: 1, background: "#8B5E3C", color: "#fff", border: "none",
                          borderRadius: 8, padding: "6px 0", fontSize: 12, fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => cancelAction(i)}
                        disabled={loading}
                        style={{
                          flex: 1, background: "#f3f4f6", color: "#374151", border: "none",
                          borderRadius: 8, padding: "6px 0", fontSize: 12, fontWeight: 600, cursor: "pointer",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      maxWidth: "80%",
                      padding: "8px 12px",
                      borderRadius: 12,
                      fontSize: 13,
                      lineHeight: 1.4,
                      background: m.role === "user" ? "#8B5E3C" : "#e5e7eb",
                      color: m.role === "user" ? "#fff" : "#1f2937",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    <span dangerouslySetInnerHTML={{ __html: renderMarkdown(m.text) }} />
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#6b7280", fontSize: 12 }}>
                <Loader2 size={14} className="animate-spin" /> Thinking...
              </div>
            )}
          </div>

          {/* Input row */}
          <div style={{ display: "flex", borderTop: "1px solid #e5e7eb", padding: 8, gap: 8, alignItems: "flex-end" }}>
            <button
              onClick={toggleListening}
              title={isListening ? "Stop listening" : "Speak your question"}
              style={{
                background: isListening ? "#ef4444" : "#f3f4f6",
                border: "none",
                borderRadius: 8,
                width: 36,
                height: 36,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: isListening ? "#fff" : "#8B5E3C",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "Listening..." : "Ask a question or tap mic..."}
              rows={1}
              style={{ flex: 1, resize: "none", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 10px", fontSize: 13, outline: "none" }}
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              style={{ background: "#8B5E3C", border: "none", borderRadius: 8, padding: "0 12px", height: 36, color: "#fff", cursor: "pointer", flexShrink: 0 }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Launcher button - built in, no separate component needed */}
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          background: "#8B5E3C",
          border: "none",
          color: "#fff",
          boxShadow: "0 4px 16px hsla(243, 75%, 59%, 0.05)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
}