"use client";

import { useState } from "react";
import { SpeechToText } from "./SpeechToText";
// Or if using the hook directly:
// import { useSpeechToText } from "@/components/speech-to-text";

// ─────────────────────────────────────────────────────────────────────────────
// EXAMPLE 1 — Drop-in usage (simplest)
// ─────────────────────────────────────────────────────────────────────────────
export function BasicExample() {
  return (
    <SpeechToText
      lang="en-US"
      onTranscriptChange={(text) => console.log("Transcript:", text)}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXAMPLE 2 — Connected to a form field
// ─────────────────────────────────────────────────────────────────────────────
export function FormExample() {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Submitted: ${message}`);
    setMessage("");
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <label htmlFor="msg" style={{ fontWeight: 600 }}>Message</label>

      <textarea
        id="msg"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={4}
        placeholder="Type or speak your message…"
        style={{ padding: 12, borderRadius: 8, border: "1px solid #d1d5db", fontSize: 15 }}
      />

      {/* Speech component fills the textarea via onTranscriptChange */}
      <SpeechToText
        lang="en-US"
        showTranscript={false}          // hides built-in transcript box
        onTranscriptChange={setMessage} // pushes text into parent state
        labels={{ start: "Dictate message" }}
      />

      <button type="submit" style={{ padding: "10px 24px", borderRadius: 8, background: "#3b82f6", color: "#fff", border: "none", cursor: "pointer" }}>
        Send
      </button>
    </form>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXAMPLE 3 — Continuous mode with live callback
// ─────────────────────────────────────────────────────────────────────────────
export function ContinuousExample() {
  const [log, setLog] = useState<string[]>([]);

  return (
    <div>
      <SpeechToText
        lang="en-US"
        continuous={true}
        interimResults={true}
        onResult={(text, isFinal) => {
          if (isFinal) setLog((prev) => [...prev, text]);
        }}
        onError={(err) => console.error("Speech error:", err)}
      />

      <ul style={{ marginTop: 16, padding: 0, listStyle: "none" }}>
        {log.map((entry, i) => (
          <li key={i} style={{ padding: "6px 12px", background: "#f3f4f6", borderRadius: 6, marginBottom: 6, fontSize: 14 }}>
            {entry}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// EXAMPLE 4 — Using the raw hook (headless)
// ─────────────────────────────────────────────────────────────────────────────
export function HeadlessExample() {
  // import { useSpeechToText } from "@/hooks/useSpeechToText";
  // const { transcript, isListening, start, stop, reset, error } = useSpeechToText({ lang: "en-US" });
  // Build your own UI on top of the hook.
  return null;
}
