"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSpeechToText } from "./useSpeechToText";
import { Mic, MicOff, Trash2, Globe, Check, X, ShieldAlert } from "lucide-react";

interface SpeechToTextProps {
  onTranscriptChange?: (transcript: string) => void;
  className?: string;
  placeholder?: string;
}

export function SpeechToText({
  onTranscriptChange,
  className = "",
  placeholder = "Your words will appear here...",
}: SpeechToTextProps) {
  const [lang, setLang] = useState("en-US");
  const {
    transcript,
    status,
    isListening,
    start,
    stop,
    reset,
    setTranscript,
    error,
  } = useSpeechToText({
    onResult: (text) => {
      // Logic for new results
    },
  });

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-sync with parent
  useEffect(() => {
    onTranscriptChange?.(transcript);
  }, [transcript, onTranscriptChange]);

  // Handle manual edits
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTranscript(e.target.value);
  };

  // Auto-scroll transcript textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [transcript]);

  return (
    <div
      className={`flex flex-col gap-5 w-full max-w-2xl mx-auto p-6 rounded-3xl bg-[#1A1A1D] border border-white/5 shadow-2xl relative overflow-hidden ${className}`}
    >
      {/* Background Decorative Gradient */}
      <div className="absolute top-0 right-0 size-40 bg-indigo-500/10 blur-[80px] -z-10 rounded-full" />
      <div className="absolute bottom-0 left-0 size-40 bg-purple-500/10 blur-[80px] -z-10 rounded-full" />

      {/* Header with Language Selector */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-400">
            <Globe className="size-4" />
          </div>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={isListening}
            className="bg-transparent text-sm text-gray-300 font-medium outline-none cursor-pointer hover:text-white transition-colors border-none p-0 focus:ring-0 appearance-none"
          >
            <option value="en-US" className="bg-[#1A1A1D]">English (US)</option>
            <option value="en-GB" className="bg-[#1A1A1D]">English (UK)</option>
            <option value="hi-IN" className="bg-[#1A1A1D]">Hindi (हिन्दी)</option>
            <option value="ur-PK" className="bg-[#1A1A1D]">Urdu (اردو)</option>
            <option value="ar-SA" className="bg-[#1A1A1D]">Arabic (العربية)</option>
            <option value="es-ES" className="bg-[#1A1A1D]">Spanish (Español)</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <span className={`size-2 rounded-full animate-pulse ${isListening ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-gray-600'}`} />
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">
            {isListening ? "Listening" : "Ready"}
          </span>
        </div>
      </div>

      {/* Output Display Area */}
      <div className="relative group">
        <textarea
          ref={textareaRef}
          value={transcript}
          onChange={handleTextChange}
          placeholder={placeholder}
          className="w-full min-h-[160px] max-h-[300px] bg-[#121214] text-gray-100 p-5 rounded-2xl border border-white/5 focus:border-indigo-500/50 outline-none transition-all resize-none text-base leading-relaxed placeholder:text-gray-600 block shadow-inner scrollbar-thin scrollbar-thumb-white/10"
        />
        
        {/* Visual Pulse for Listening */}
        {isListening && (
          <div className="absolute bottom-4 right-4 flex items-center gap-1">
            <div className="size-1 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_0ms]" />
            <div className="size-1 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_200ms]" />
            <div className="size-1 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_400ms]" />
          </div>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs animate-in slide-in-from-top-2 duration-300">
          <ShieldAlert className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Control Actions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          onClick={reset}
          disabled={!transcript && !error}
          className="flex items-center justify-center size-11 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-white/5 transition-all outline-none group"
          title="Clear everything"
        >
          <Trash2 className="size-5 group-hover:scale-110 transition-transform" />
        </button>

        <div className="flex-1 flex gap-3">
          {!isListening ? (
            <button
              onClick={() => start(lang)}
              className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all shadow-lg shadow-indigo-500/20 active:scale-95 group"
            >
              <Mic className="size-5 group-hover:animate-pulse" />
              <span>Start Voice</span>
            </button>
          ) : (
            <button
              onClick={stop}
              className="flex-1 flex items-center justify-center gap-2 h-11 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-semibold transition-all active:scale-95 group"
            >
              <div className="size-3 rounded-full bg-red-500 animate-pulse" />
              <span>Stop Recording</span>
            </button>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="text-[10px] text-gray-600 text-center font-medium tracking-tight opacity-50 px-4">
        NATIVE BROWSER SPEECH RECOGNITION • PRIVACY FOCUSED • NO EXTERNAL APIS REQUIRED
      </div>
    </div>
  );
}
