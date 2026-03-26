// hooks/useSpeechToText.ts

import { useCallback, useEffect, useRef, useState } from "react";

// ── Types ────────────────────────────────────────────────────────────────────

type SpeechRecognitionStatus =
  | "idle"
  | "listening"
  | "processing"
  | "error"
  | "unsupported";

interface SpeechToTextOptions {
  lang?: string;           // e.g. "en-US", "ur-PK"
  continuous?: boolean;    // keep listening vs. stop after first result
  interimResults?: boolean;// show partial results in real time
  maxAlternatives?: number;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
}

interface SpeechToTextState {
  transcript: string;       // final transcript
  interimTranscript: string;// live preview
  status: SpeechRecognitionStatus;
  error: string | null;
}

// ── Browser API type augmentation (not fully typed in TS by default) ─────────

interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
  message: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

// ── Hook ─────────────────────────────────────────────────────────────────────

const getSpeechRecognition = (): (new () => ISpeechRecognition) | null => {
  if (typeof window === "undefined") return null; // SSR guard (Next.js)
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
};

export function useSpeechToText(options: SpeechToTextOptions = {}) {
  const {
    lang = "en-US",
    continuous = false,
    interimResults = true,
    maxAlternatives = 1,
    onResult,
    onError,
  } = options;

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const isSupported = Boolean(getSpeechRecognition());

  const [state, setState] = useState<SpeechToTextState>({
    transcript: "",
    interimTranscript: "",
    status: isSupported ? "idle" : "unsupported",
    error: null,
  });

  // ── Build/rebuild recognition instance ──────────────────────────────────

  const buildRecognition = useCallback(() => {
    const SR = getSpeechRecognition();
    if (!SR) return null;

    const recognition = new SR();
    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.maxAlternatives = maxAlternatives;

    recognition.onstart = () => {
      setState((prev) => ({ ...prev, status: "listening", error: null }));
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;

        if (result.isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }

      setState((prev) => ({
        ...prev,
        transcript: prev.transcript + final,
        interimTranscript: interim,
        status: interim ? "listening" : prev.status,
      }));

      if (final) onResult?.(final, true);
      if (interim) onResult?.(interim, false);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const msg = event.error === "not-allowed"
        ? "Microphone permission denied."
        : `Speech error: ${event.error}`;

      setState((prev) => ({ ...prev, status: "error", error: msg }));
      onError?.(msg);
    };

    recognition.onend = () => {
      setState((prev) => ({
        ...prev,
        status: "idle",
        interimTranscript: "",
      }));
    };

    return recognition;
  }, [lang, continuous, interimResults, maxAlternatives, onResult, onError]);

  // ── Controls ─────────────────────────────────────────────────────────────

  const start = useCallback(() => {
    if (!isSupported) return;
    if (recognitionRef.current) recognitionRef.current.abort(); // safety
    const recognition = buildRecognition();
    recognitionRef.current = recognition;
    recognition?.start();
  }, [isSupported, buildRecognition]);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    recognitionRef.current?.abort();
    setState({
      transcript: "",
      interimTranscript: "",
      status: isSupported ? "idle" : "unsupported",
      error: null,
    });
  }, [isSupported]);

  // ── Cleanup on unmount ───────────────────────────────────────────────────

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  return {
    ...state,
    isSupported,
    isListening: state.status === "listening",
    start,
    stop,
    reset,
  };
}