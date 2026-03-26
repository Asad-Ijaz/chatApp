"use client";

import React, { useEffect, useRef } from "react";
import { useSpeechToText, SpeechToTextOptions } from "./useSpeechToText";
import styles from "./SpeechToText.module.css";

export interface SpeechToTextProps extends SpeechToTextOptions {
  /** Called whenever the final transcript changes */
  onTranscriptChange?: (transcript: string) => void;
  /** Show the transcript text area inside the component */
  showTranscript?: boolean;
  /** Placeholder shown in transcript area when empty */
  placeholder?: string;
  /** Allow user to edit the transcript */
  editable?: boolean;
  /** Custom class name for the root element */
  className?: string;
  /** Button label overrides */
  labels?: {
    start?: string;
    stop?: string;
    reset?: string;
  };
}

export function SpeechToText({
  onTranscriptChange,
  showTranscript = true,
  placeholder = "Your speech will appear here…",
  editable = true,
  continuous = true,
  interimResults = true,
  className = "",
  labels = {},
  ...hookOptions
}: SpeechToTextProps) {
  const {
    transcript,
    interimTranscript,
    status,
    isListening,
    isSupported,
    start,
    stop,
    reset,
    setTranscript,
    setInterimTranscript,
    error,
  } = useSpeechToText({ ...hookOptions, continuous, interimResults });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Notify parent of BOTH final and interim results for real-time updates
  useEffect(() => {
    const fullText =
      transcript + (interimTranscript ? ` ${interimTranscript}` : "");
    onTranscriptChange?.(fullText);
  }, [transcript, interimTranscript, onTranscriptChange]);

  // Auto-scroll textarea to bottom
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [transcript, interimTranscript]);

  if (!isSupported) {
    return (
      <div className={`${styles.root} ${styles.unsupported} ${className}`}>
        <div className={styles.unsupportedIcon}>
          <MicOffIcon />
        </div>
        <p className={styles.unsupportedText}>
          Speech recognition is not supported in this browser.
        </p>
        <p className={styles.unsupportedHint}>
          Try Chrome, Edge, or Safari on desktop.
        </p>
      </div>
    );
  }

  const displayText =
    transcript + (interimTranscript ? ` ${interimTranscript}` : "");
  return (
    <div
      className={`${styles.root} ${styles[status]} ${className}`}
      role="region"
      aria-label="Speech to text"
    >
      {/* Waveform / status indicator */}
      <div className={styles.visualizer} aria-hidden="true">
        {isListening ? <WaveformBars /> : <MicIcon status={status} />}
      </div>

      {/* Status label */}
      <div className={styles.statusLabel} aria-live="polite" aria-atomic="true">
        {statusText(status)}
      </div>

      {/* Transcript area */}
      {showTranscript && (
        <div className={styles.transcriptWrapper}>
          {editable ? (
            <textarea
              ref={textareaRef}
              className={styles.transcript}
              value={displayText}
              onChange={(e) => {
                const newValue = e.target.value;
                setTranscript(newValue);
                // Clear interim results once the user starts manually correcting
                setInterimTranscript("");
              }}
              placeholder={placeholder}
              aria-label="Transcript"
              spellCheck
              readOnly={!editable}
            />
          ) : (
            <div
              className={`${styles.transcript} ${styles.transcriptReadOnly}`}
              aria-label="Transcript"
              aria-live="polite"
            >
             
              {displayText || (
                <span className={styles.placeholder}>{placeholder}</span>
              )}
              {interimTranscript && (
                <span className={styles.interim}> {interimTranscript}</span>
              )}
            </div>
          )}
          {interimTranscript && (
            <span className={styles.interimBadge} aria-live="off">
              processing…
            </span>
          )}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className={styles.error} role="alert">
          <WarningIcon />
          <span>{error}</span>
        </div>
      )}

      {/* Controls */}
      <div className={styles.controls}>
        {!isListening ? (
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={start}
            disabled={status === "processing"}
            aria-label="Start recording"
          >
            <MicIcon status="idle" />
            <span>{labels.start ?? "Start recording"}</span>
          </button>
        ) : (
          <button
            className={`${styles.btn} ${styles.btnStop}`}
            onClick={stop}
            aria-label="Stop recording"
          >
            <StopIcon />
            <span>{labels.stop ?? "Stop"}</span>
          </button>
        )}

        <button
          className={`${styles.btn} ${styles.btnGhost}`}
          onClick={reset}
          disabled={isListening || (!transcript && !error)}
          aria-label="Clear transcript"
        >
          <ResetIcon />
          <span>{labels.reset ?? "Clear"}</span>
        </button>
      </div>
    </div>
  );
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function statusText(status: string): string {
  switch (status) {
    case "listening":
      return "Listening…";
    case "processing":
      return "Processing…";
    case "error":
      return "Error — try again";
    default:
      return "Ready";
  }
}

// ─── Inline SVG Icons (zero deps) ───────────────────────────────────────────

function MicIcon({ status }: { status: string }) {
  const color = status === "error" ? "currentColor" : "currentColor";
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

function MicOffIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
      <path d="M17 16.95A7 7 0 0 1 5 10v-1m14 0v1a7 7 0 0 1-.11 1.23" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="16" height="16" rx="2" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <triangle points="10.29 3.86 1.82 18 22.18 18" />
      <path d="M10.29 3.86 1.82 18h20.36z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function WaveformBars() {
  return (
    <div className={styles.waveform} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={styles.bar}
          style={{ animationDelay: `${(i - 1) * 0.1}s` }}
        />
      ))}
    </div>
  );
}
