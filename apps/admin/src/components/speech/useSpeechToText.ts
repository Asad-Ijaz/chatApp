import { useState, useCallback, useRef, useEffect } from "react";

export type SpeechStatus = "idle" | "listening" | "error" | "unsupported";

export interface useSpeechToTextOptions {
  onResult?: (transcript: string) => void;
  onError?: (error: string) => void;
}

export function useSpeechToText(options: useSpeechToTextOptions = {}) {
  const [transcript, setTranscript] = useState("");
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef(false);

  const start = useCallback((lang: string = "en-US") => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || (window as any).mozSpeechRecognition || (window as any).msSpeechRecognition;
    
    if (!SpeechRecognition) {
      setStatus("unsupported");
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch(e) {}
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    
    // Standard configuration for all browsers
    recognition.continuous = true; 
    recognition.interimResults = true; 
    recognition.maxAlternatives = 1;

    shouldListenRef.current = true;
    let hasErrorInCurrentCycle = false;

    recognition.onstart = () => {
      setStatus("listening");
      setError(null);
      hasErrorInCurrentCycle = false;
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      
      if (finalTranscript) {
        setTranscript(prev => {
          const newText = (prev ? prev + " " + finalTranscript : finalTranscript).trim();
          options.onResult?.(newText);
          return newText;
        });
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === "aborted") return;
      // We do not treat "no-speech" as a hard error unless we specifically want to
      if (event.error === "no-speech") {
         hasErrorInCurrentCycle = true;
         return; 
      }
      
      hasErrorInCurrentCycle = true;
      const msg = event.error === "network" 
         ? "Browser engine failed to connect. (Firefox/Safari network limit)" 
         : `Error: ${event.error}`;
         
      setError(msg);
      setStatus("error");
      options.onError?.(msg);
      
      // Stop the auto-restart loop entirely on hard errors (like network)
      shouldListenRef.current = false;
    };

    recognition.onend = () => {
      // Safari and some browsers drop the connection after a period of silence.
      // If the user hasn't explicitly clicked stop AND there was no hard error, we restart.
      if (shouldListenRef.current) {
        const delay = hasErrorInCurrentCycle ? 1500 : 50;
        
        setTimeout(() => {
          if (shouldListenRef.current) {
            try {
              recognition.start();
            } catch (e) {
               setStatus("idle");
            }
          }
        }, delay);
      } else {
        setStatus("idle");
      }
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
    } catch (e: any) {
      setError(e.message);
      setStatus("error");
    }
  }, [options]);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e) {}
    }
    setStatus("idle");
  }, []);

  const reset = useCallback(() => {
    stop();
    setTranscript("");
    setError(null);
  }, [stop]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch(e) {}
      }
    };
  }, []);

  return {
    transcript,
    status,
    isListening: status === "listening",
    start,
    stop,
    reset,
    setTranscript,
    error,
  };
}
