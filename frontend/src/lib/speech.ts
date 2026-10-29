// Web Speech API Voice Recognition & Synthesis Utility

// Speech Recognition Type Definitions for window
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

let activeRecognition: any = null;

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  const win = window as unknown as IWindow;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export interface ListenOptions {
  lang: "en-IN" | "en-US" | "hi-IN";
  onResult: (transcript: string, isFinal: boolean) => void;
  onError?: (errorMessage: string) => void;
  onEnd?: () => void;
  continuous?: boolean;
}

export function startListening(options: ListenOptions): () => void {
  stopListening();

  if (!isSpeechRecognitionSupported()) {
    options.onError?.("Speech recognition is not supported in this browser. Please try Chrome, Edge, or Safari.");
    return () => {};
  }

  const win = window as unknown as IWindow;
  const SpeechRecognitionConstructor = win.SpeechRecognition || win.webkitSpeechRecognition;

  try {
    const recognition = new SpeechRecognitionConstructor();
    activeRecognition = recognition;

    recognition.lang = options.lang;
    recognition.continuous = options.continuous !== false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          interimTranscript += item[0].transcript;
        }
      }

      if (finalTranscript) {
        options.onResult(finalTranscript.trim(), true);
      } else if (interimTranscript) {
        options.onResult(interimTranscript.trim(), false);
      }
    };

    recognition.onerror = (event: any) => {
      let msg = "Microphone error";
      if (event.error === "not-allowed") {
        msg = "Microphone permission was denied. Please allow microphone access in your browser settings.";
      } else if (event.error === "no-speech") {
        // Soft timeout when user stops speaking
        return;
      } else {
        msg = `Voice recognition error: ${event.error}`;
      }
      options.onError?.(msg);
    };

    recognition.onend = () => {
      activeRecognition = null;
      options.onEnd?.();
    };

    recognition.start();

    return () => {
      stopListening();
    };
  } catch (err) {
    options.onError?.(err instanceof Error ? err.message : "Failed to initialize microphone.");
    return () => {};
  }
}

export function stopListening(): void {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      // Ignored
    }
    activeRecognition = null;
  }
}

// ---------------------------------------------------------
// TEXT TO SPEECH (VOICE READOUT)
// ---------------------------------------------------------

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export interface SpeakOptions {
  lang?: "en-IN" | "en-US" | "hi-IN";
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) cachedVoices = voices;
  return cachedVoices.length > 0 ? cachedVoices : voices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
}

let speakingChunks: string[] = [];
let currentChunkIndex = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let currentOptions: SpeakOptions | null = null;

export function isSpeakingActive(): boolean {
  return activeUtterance !== null;
}

export function stopSpeaking(): void {
  speakingChunks = [];
  currentChunkIndex = 0;
  activeUtterance = null;
  activeUtterance = null;
  currentOptions = null;

  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignored
    }
  }
}

function splitTextIntoSentences(text: string): string[] {
  // Clean markdown links, fences, and code tags
  const cleaned = text
    .replace(/```[\s\S]*?```/g, "Code block omitted.")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*#_~]/g, "")
    .trim();

  // Split into sentences using period, question mark, exclamation, or Devanagari danda '।'
  const rawParts = cleaned.split(/(?<=[.?!।\n])\s+/);
  const chunks: string[] = [];

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // If a sentence is very long (> 200 chars), split by comma or clause
    if (trimmed.length > 200) {
      const subParts = trimmed.split(/(?<=[,;])\s+/);
      for (const sp of subParts) {
        if (sp.trim()) chunks.push(sp.trim());
      }
    } else {
      chunks.push(trimmed);
    }
  }

  return chunks.length > 0 ? chunks : [cleaned];
}

function playNextChunk(): void {
  if (currentChunkIndex >= speakingChunks.length) {
    const onEnd = currentOptions?.onEnd;
    stopSpeaking();
    onEnd?.();
    return;
  }

  const chunk = speakingChunks[currentChunkIndex];
  const targetLang = currentOptions?.lang || "en-IN";

  const utterance = new SpeechSynthesisUtterance(chunk);
  activeUtterance = utterance;

  utterance.lang = targetLang;
  utterance.rate = currentOptions?.rate ?? 1.0;
  utterance.pitch = currentOptions?.pitch ?? 1.0;

  // Pick best available voice
  const voices = loadVoices();
  let matchedVoice = voices.find(
    (v) => v.lang.toLowerCase() === targetLang.toLowerCase()
  );

  if (!matchedVoice && targetLang === "hi-IN") {
    matchedVoice = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith("hi") ||
        v.name.toLowerCase().includes("hindi") ||
        v.name.includes("हिन्दी")
    );
  }

  if (!matchedVoice && targetLang.startsWith("en")) {
    matchedVoice = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith("en-in") ||
        v.lang.toLowerCase().startsWith("en-us")
    );
  }

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onend = () => {
    currentChunkIndex += 1;
    playNextChunk();
  };

  utterance.onerror = (e) => {
    if (e.error === "canceled" || e.error === "interrupted") {
      return;
    }
    currentOptions?.onError?.(e.error || "Speech readout error.");
    stopSpeaking();
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    currentOptions?.onError?.(err instanceof Error ? err.message : "Speech failed.");
    stopSpeaking();
  }
}

export function speakText(text: string, options: SpeakOptions = {}): void {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.("Speech synthesis is not supported on this device.");
    return;
  }

  stopSpeaking();

  if (!text || !text.trim()) return;

  const chunks = splitTextIntoSentences(text);
  if (chunks.length === 0) return;

  speakingChunks = chunks;
  currentChunkIndex = 0;
  currentOptions = options;

  options.onStart?.();
  playNextChunk();
}
