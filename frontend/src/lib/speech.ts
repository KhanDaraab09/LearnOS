// Web Speech API Voice Recognition & Neural Text-to-Speech Utility

import { API_BASE_URL } from "./api";

const VOICE_STORAGE_KEY = "learnos_tts_voice_id";

export interface NeuralVoiceOption {
  id: string;
  label: string;
  shortLabel: string;
  lang: "en-US" | "en-IN" | "hi-IN";
  gender: "male" | "female";
}

export const NEURAL_VOICE_OPTIONS: NeuralVoiceOption[] = [
  {
    id: "en-US-AndrewMultilingualNeural",
    label: "Andrew • Natural Male (US)",
    shortLabel: "Andrew (Male)",
    lang: "en-US",
    gender: "male",
  },
  {
    id: "en-US-AriaNeural",
    label: "Aria • Expressive Female (US)",
    shortLabel: "Aria (Female)",
    lang: "en-US",
    gender: "female",
  },
  {
    id: "en-US-AvaMultilingualNeural",
    label: "Ava • Warm Female (US)",
    shortLabel: "Ava (Female)",
    lang: "en-US",
    gender: "female",
  },
  {
    id: "en-US-BrianMultilingualNeural",
    label: "Brian • Deep Male (US)",
    shortLabel: "Brian (Male)",
    lang: "en-US",
    gender: "male",
  },
  {
    id: "en-IN-NeerjaNeural",
    label: "Neerja • Indian English (Female)",
    shortLabel: "Neerja (IN)",
    lang: "en-IN",
    gender: "female",
  },
  {
    id: "en-IN-PrabhatNeural",
    label: "Prabhat • Indian English (Male)",
    shortLabel: "Prabhat (IN)",
    lang: "en-IN",
    gender: "male",
  },
  {
    id: "hi-IN-SwaraNeural",
    label: "Swara • Hindi (Female)",
    shortLabel: "Swara (HI)",
    lang: "hi-IN",
    gender: "female",
  },
  {
    id: "hi-IN-MadhurNeural",
    label: "Madhur • Hindi (Male)",
    shortLabel: "Madhur (HI)",
    lang: "hi-IN",
    gender: "male",
  },
];

export function getSavedVoiceId(): string {
  try {
    const saved = localStorage.getItem(VOICE_STORAGE_KEY);
    if (saved && NEURAL_VOICE_OPTIONS.some((v) => v.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return NEURAL_VOICE_OPTIONS[0].id;
}

export function setSavedVoiceId(voiceId: string): void {
  try {
    if (NEURAL_VOICE_OPTIONS.some((v) => v.id === voiceId)) {
      localStorage.setItem(VOICE_STORAGE_KEY, voiceId);
    }
  } catch {
    // Ignore storage errors
  }
}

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
// TEXT TO SPEECH (NEURAL BACKEND + SMART BROWSER FALLBACK)
// ---------------------------------------------------------

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && ("Audio" in window || "speechSynthesis" in window);
}

export interface SpeakOptions {
  lang?: "en-IN" | "en-US" | "hi-IN";
  voiceId?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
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

// Neural audio playback state
let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeAbortController: AbortController | null = null;
let speechGenerationId = 0;

export function isSpeakingActive(): boolean {
  return activeUtterance !== null || activeAudio !== null;
}

function cleanupActiveAudio(): void {
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignored
    }
    activeAbortController = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = "";
    } catch {
      // Ignored
    }
    activeAudio = null;
  }
  if (activeAudioUrl) {
    try {
      URL.revokeObjectURL(activeAudioUrl);
    } catch {
      // Ignored
    }
    activeAudioUrl = null;
  }
}

export function stopSpeaking(): void {
  speechGenerationId += 1;
  cleanupActiveAudio();

  speakingChunks = [];
  currentChunkIndex = 0;
  activeUtterance = null;
  currentOptions = null;

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignored
    }
  }
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "Code block omitted.")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*#_~]/g, "")
    .trim();
}

function splitTextIntoSentences(text: string): string[] {
  const cleaned = cleanTextForSpeech(text);
  const rawParts = cleaned.split(/(?<=[.?!।\n])\s+/);
  const chunks: string[] = [];

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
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

function scoreBrowserVoice(voice: SpeechSynthesisVoice, targetLang: string, preferredGender?: "male" | "female"): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  const target = targetLang.toLowerCase();

  let score = 0;
  if (lang === target) score += 40;
  else if (lang.startsWith(target.split("-")[0])) score += 20;
  else return -100;

  // Strongly favor neural / natural / Google voices over robotic legacy SAPI5 voices
  if (name.includes("natural")) score += 60;
  if (name.includes("neural") || name.includes("online")) score += 45;
  if (name.includes("google")) score += 40;
  if (name.includes("enhanced") || name.includes("premium") || name.includes("samantha")) score += 30;
  if (/(aria|jenny|guy|andrew|ava|brian|neerja|prabhat|swara|rishi)/i.test(name)) score += 25;

  if (preferredGender === "female" && /(aria|jenny|ava|neerja|swara|female|zira|samantha)/i.test(name)) score += 10;
  if (preferredGender === "male" && /(andrew|guy|brian|prabhat|madhur|male|rishi|david)/i.test(name)) score += 10;

  // Penalize robotic legacy desktop SAPI voices so they're only last resort
  if (name.includes("desktop") || /\b(david|zira|mark)\b/i.test(name)) score -= 35;

  return score;
}

function playNextChunk(preferredGender?: "male" | "female"): void {
  if (currentChunkIndex >= speakingChunks.length) {
    const onEnd = currentOptions?.onEnd;
    stopSpeaking();
    onEnd?.();
    return;
  }

  const chunk = speakingChunks[currentChunkIndex];
  const targetLang = currentOptions?.lang || "en-US";

  const utterance = new SpeechSynthesisUtterance(chunk);
  activeUtterance = utterance;

  utterance.lang = targetLang;
  utterance.rate = currentOptions?.rate ?? 1.0;
  utterance.pitch = currentOptions?.pitch ?? 1.0;

  const voices = loadVoices();
  const ranked = voices
    .map((v) => ({ v, score: scoreBrowserVoice(v, targetLang, preferredGender) }))
    .filter((item) => item.score > -50)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    utterance.voice = ranked[0].v;
  }

  utterance.onend = () => {
    currentChunkIndex += 1;
    playNextChunk(preferredGender);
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

function fallbackToBrowserSpeech(text: string, options: SpeakOptions, preferredGender?: "male" | "female"): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onError?.("Speech synthesis is not supported on this device.");
    return;
  }
  const chunks = splitTextIntoSentences(text);
  if (chunks.length === 0) return;

  speakingChunks = chunks;
  currentChunkIndex = 0;
  currentOptions = options;
  playNextChunk(preferredGender);
}

function resolveNeuralVoiceId(options: SpeakOptions): { voiceId: string; option?: NeuralVoiceOption } {
  const chosenId = options.voiceId || getSavedVoiceId();
  const chosen = NEURAL_VOICE_OPTIONS.find((v) => v.id === chosenId) || NEURAL_VOICE_OPTIONS[0];

  // If Hindi mode is explicitly requested while an English voice is selected, auto-map to matching gender Hindi voice
  if (options.lang === "hi-IN" && chosen.lang !== "hi-IN") {
    const hiVoice =
      NEURAL_VOICE_OPTIONS.find((v) => v.lang === "hi-IN" && v.gender === chosen.gender) ||
      NEURAL_VOICE_OPTIONS.find((v) => v.lang === "hi-IN")!;
    return { voiceId: hiVoice.id, option: hiVoice };
  }

  return { voiceId: chosen.id, option: chosen };
}

function toRatePercent(rate?: number): string {
  if (!rate || Math.abs(rate - 1.0) < 0.01) return "+0%";
  const pct = Math.round((rate - 1.0) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

export function speakText(text: string, options: SpeakOptions = {}): void {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.("Speech synthesis is not supported on this device.");
    return;
  }

  stopSpeaking();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return;

  const genId = speechGenerationId;
  const { voiceId, option } = resolveNeuralVoiceId(options);
  const controller = new AbortController();
  activeAbortController = controller;

  options.onStart?.();

  fetch(`${API_BASE_URL}/api/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: cleaned.slice(0, 2400),
      voice: voiceId,
      rate: toRatePercent(options.rate),
    }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      return await res.blob();
    })
    .then((blob) => {
      if (genId !== speechGenerationId) return;
      const url = URL.createObjectURL(blob);
      activeAudioUrl = url;
      const audio = new Audio(url);
      activeAudio = audio;

      audio.onended = () => {
        if (genId !== speechGenerationId) return;
        cleanupActiveAudio();
        options.onEnd?.();
      };

      audio.onerror = () => {
        if (genId !== speechGenerationId) return;
        cleanupActiveAudio();
        fallbackToBrowserSpeech(cleaned, options, option?.gender);
      };

      audio.play().catch(() => {
        if (genId !== speechGenerationId) return;
        cleanupActiveAudio();
        fallbackToBrowserSpeech(cleaned, options, option?.gender);
      });
    })
    .catch((err) => {
      if (err?.name === "AbortError" || genId !== speechGenerationId) return;
      cleanupActiveAudio();
      fallbackToBrowserSpeech(cleaned, options, option?.gender);
    });
}
