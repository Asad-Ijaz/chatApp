"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type SpeechStatus = "idle" | "listening" | "processing" | "error" | "unsupported";

export interface SpeechToTextOptions {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export interface SpeechToTextReturn {
  transcript: string;
  interimTranscript: string;
  status: SpeechStatus;
  isListening: boolean;
  isSupported: boolean;
  start: () => void;
  stop: () => void;
  reset: () => void;
  setTranscript: React.Dispatch<React.SetStateAction<string>>;
  setInterimTranscript: React.Dispatch<React.SetStateAction<string>>;
  error: string | null;
}

// ── Browser API type augmentation ─────────
interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

export function useSpeechToText(options: SpeechToTextOptions = {}): SpeechToTextReturn {
  const {
    lang = "en-US",
    continuous = false,
    interimResults = true,
    maxAlternatives = 1,
    onResult,
    onError,
    onStart,
    onEnd,
  } = options;
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const [isSupported, setIsSupported] = useState(false);

  // 1. Initial support check
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setIsSupported(!!SpeechRecognition);
      if (!SpeechRecognition) setStatus("unsupported");
    }
  }, []);

  // 2. Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const start = useCallback(() => {
    if (!isSupported || typeof window === "undefined") {
      setStatus("unsupported");
      return;
    }

    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();

    recognition.lang = options.lang || navigator.language || "en-US";
    recognition.continuous = options.continuous !== false; // Default to true
    recognition.interimResults = options.interimResults !== false; // Default to true
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setStatus("listening");
      setError(null);
      options.onStart?.();
    };

    recognition.onresult = (event: any) => {
      let final = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      if (final) {
        setTranscript((prev) => (prev ? prev + " " + final : final).trim());
        setInterimTranscript("");
      } else {
        setInterimTranscript(interim);
      }
      
      options.onResult?.(final || interim, !!final);
    };

    recognition.onerror = (event: any) => {
      // Don't error on aborted
      if (event.error === "aborted") {
        setStatus("idle");
        return;
      }
      
      const msg = `Error: ${event.error}`;
      setError(msg);
      setStatus("error");
      options.onError?.(msg);
    };

    recognition.onend = () => {
      setStatus((prev) => prev === "listening" ? "idle" : prev);
      options.onEnd?.();
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      // Provide immediate feedback
      setStatus("listening");
    } catch (e: any) {
      setError(e.message);
      setStatus("error");
    }
  }, [isSupported, options]);

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setStatus("idle");
    setInterimTranscript("");
  }, []);

  const reset = useCallback(() => {
    stop();
    setTranscript("");
    setInterimTranscript("");
    setError(null);
  }, [stop]);

  return {
    transcript,
    interimTranscript,
    status,
    isListening: status === "listening",
    isSupported,
    start,
    stop,
    reset,
    setTranscript,
    setInterimTranscript,
    error,
  };
}
