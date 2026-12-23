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

export const LOCKED_VOICE_ID = "en-IN-NeerjaNeural";

export const NEURAL_VOICE_OPTIONS: NeuralVoiceOption[] = [
  {
    id: LOCKED_VOICE_ID,
    label: "Neerja • Indian English (Female)",
    shortLabel: "Neerja",
    lang: "en-IN",
    gender: "female",
  },
];

export function getSavedVoiceId(): string {
  try {
    if (localStorage.getItem(VOICE_STORAGE_KEY) !== LOCKED_VOICE_ID) {
      localStorage.setItem(VOICE_STORAGE_KEY, LOCKED_VOICE_ID);
    }
  } catch {
    // Ignore storage errors
  }
  return LOCKED_VOICE_ID;
}

export function setSavedVoiceId(_voiceId: string): void {
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, LOCKED_VOICE_ID);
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
// TEXT TO SPEECH (LOCKED NEURAL AUDIO + SMART FALLBACK)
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
  onPlaying?: () => void;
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
let pinnedBrowserVoice: SpeechSynthesisVoice | null = null;

// Single persistent HTMLAudioElement unlocked on user interaction so Q2/Q3 never lose autoplay permission
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

let sharedAudio: HTMLAudioElement | null = null;
let isAudioUnlocked = false;
let activeAudioUrl: string | null = null;
let isPlayingNeuralAudio = false;
let activeAbortController: AbortController | null = null;
let pendingUnlockResume: (() => void) | null = null;
let speechGenerationId = 0;

// In-memory MP3 cache so repeated questions/replays use the exact same audio instantly
const ttsBlobCache = new Map<string, Blob>();

function getSharedAudioElement(): HTMLAudioElement | null {
  if (typeof window === "undefined" || !("Audio" in window)) return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = "auto";
  }
  return sharedAudio;
}

/**
 * Call synchronously inside user click handlers (e.g. Start Demo, Next Question, Speak)
 * so the shared HTMLAudioElement stays unlocked across async AI generation delays & mic sessions.
 */
export function unlockAudioPlayback(): void {
  const audio = getSharedAudioElement();
  if (!audio || isAudioUnlocked || isPlayingNeuralAudio) return;
  try {
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URI;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          if (!isPlayingNeuralAudio) {
            audio.pause();
            audio.muted = false;
          }
          isAudioUnlocked = true;
        })
        .catch(() => {
          audio.muted = false;
        });
    } else {
      isAudioUnlocked = true;
      audio.muted = false;
    }
  } catch {
    audio.muted = false;
  }
}

export function isSpeakingActive(): boolean {
  return activeUtterance !== null || isPlayingNeuralAudio;
}

function clearPendingUnlockListener(): void {
  if (pendingUnlockResume && typeof window !== "undefined") {
    window.removeEventListener("pointerdown", pendingUnlockResume);
    window.removeEventListener("keydown", pendingUnlockResume);
    pendingUnlockResume = null;
  }
}

function cleanupActiveAudio(): void {
  clearPendingUnlockListener();
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignored
    }
    activeAbortController = null;
  }
  if (sharedAudio) {
    // Detach handlers BEFORE pausing so resetting never fires spurious onerror fallback
    sharedAudio.onplaying = null;
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
    try {
      sharedAudio.pause();
      sharedAudio.muted = false;
    } catch {
      // Ignored
    }
  }
  isPlayingNeuralAudio = false;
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
  pinnedBrowserVoice = null;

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

function scoreBrowserVoice(
  voice: SpeechSynthesisVoice,
  targetLang: string,
  preferredGender?: "male" | "female"
): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  const target = targetLang.toLowerCase();

  let score = 0;
  if (lang === target) score += 40;
  else if (lang.startsWith(target.split("-")[0])) score += 20;
  else return -100;

  if (name.includes("natural")) score += 60;
  if (name.includes("neural") || name.includes("online")) score += 45;
  if (name.includes("google")) score += 40;
  if (name.includes("enhanced") || name.includes("premium") || name.includes("samantha")) score += 30;
  if (/(aria|jenny|guy|andrew|ava|brian|neerja|prabhat|swara|rishi)/i.test(name)) score += 25;

  if (preferredGender === "female" && /(aria|jenny|ava|neerja|swara|female|zira|samantha)/i.test(name)) score += 10;
  if (preferredGender === "male" && /(andrew|guy|brian|prabhat|madhur|male|rishi|david)/i.test(name)) score += 10;

  if (name.includes("desktop") || /\b(david|zira|mark)\b/i.test(name)) score -= 35;

  return score;
}

function playNextChunk(): void {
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

  if (pinnedBrowserVoice) {
    utterance.voice = pinnedBrowserVoice;
  }

  if (currentChunkIndex === 0) {
    utterance.onstart = () => {
      currentOptions?.onPlaying?.();
    };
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

function fallbackToBrowserSpeech(
  text: string,
  options: SpeakOptions,
  preferredGender?: "male" | "female"
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onError?.("Speech synthesis is not supported on this device.");
    return;
  }
  const chunks = splitTextIntoSentences(text);
  if (chunks.length === 0) return;

  const targetLang = options.lang || "en-US";
  const voices = loadVoices();
  const ranked = voices
    .map((v) => ({ v, score: scoreBrowserVoice(v, targetLang, preferredGender) }))
    .filter((item) => item.score > -50)
    .sort((a, b) => b.score - a.score);

  // Pin a single browser voice for the entire utterance so chunks never switch voices
  pinnedBrowserVoice = ranked.length > 0 ? ranked[0].v : null;
  speakingChunks = chunks;
  currentChunkIndex = 0;
  currentOptions = options;
  playNextChunk();
}

function resolveNeuralVoiceId(_options: SpeakOptions): { voiceId: string; option: NeuralVoiceOption } {
  const neerja = NEURAL_VOICE_OPTIONS[0];
  return { voiceId: LOCKED_VOICE_ID, option: neerja };
}

function toRatePercent(rate?: number): string {
  if (!rate || Math.abs(rate - 1.0) < 0.01) return "+0%";
  const pct = Math.round((rate - 1.0) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

function playAudioUrl(
  srcUrl: string,
  isObjectUrl: boolean,
  genId: number,
  cleaned: string,
  options: SpeakOptions,
  option?: NeuralVoiceOption
): void {
  if (genId !== speechGenerationId) {
    if (isObjectUrl) URL.revokeObjectURL(srcUrl);
    return;
  }
  const audio = getSharedAudioElement();
  if (!audio) {
    if (isObjectUrl) URL.revokeObjectURL(srcUrl);
    fallbackToBrowserSpeech(cleaned, options, option?.gender);
    return;
  }

  audio.onplaying = null;
  audio.onended = null;
  audio.onerror = null;
  if (activeAudioUrl) {
    try {
      URL.revokeObjectURL(activeAudioUrl);
    } catch {
      // Ignored
    }
    activeAudioUrl = null;
  }

  if (isObjectUrl) {
    activeAudioUrl = srcUrl;
  }
  isPlayingNeuralAudio = true;
  audio.muted = false;
  audio.src = srcUrl;

  audio.onplaying = () => {
    if (genId !== speechGenerationId) return;
    options.onPlaying?.();
  };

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

  audio.play().catch((err) => {
    if (genId !== speechGenerationId) return;
    if (err?.name === "NotAllowedError") {
      clearPendingUnlockListener();
      const resume = () => {
        clearPendingUnlockListener();
        if (genId !== speechGenerationId) return;
        isAudioUnlocked = true;
        audio.play().catch(() => {
          cleanupActiveAudio();
          options.onEnd?.();
        });
      };
      pendingUnlockResume = resume;
      window.addEventListener("pointerdown", resume, { once: true });
      window.addEventListener("keydown", resume, { once: true });
      return;
    }
    cleanupActiveAudio();
    fallbackToBrowserSpeech(cleaned, options, option?.gender);
  });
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
  const ratePct = toRatePercent(options.rate);
  const clipped = cleaned.slice(0, 2400);
  const cacheKey = `${voiceId}::${ratePct}::${clipped}`;

  options.onStart?.();

  // Instant replay from client cache if already fetched
  const cachedBlob = ttsBlobCache.get(cacheKey);
  if (cachedBlob) {
    playAudioUrl(URL.createObjectURL(cachedBlob), true, genId, cleaned, options, option);
    return;
  }

  // Fast path: stream progressively via <audio src="/api/tts/stream"> so playback begins on first audio chunk
  if (clipped.length <= 1400) {
    const streamUrl = `${API_BASE_URL}/api/tts/stream?text=${encodeURIComponent(clipped)}&rate=${encodeURIComponent(ratePct)}`;
    playAudioUrl(streamUrl, false, genId, cleaned, options, option);
    return;
  }

  // Long text path: POST /api/tts
  const controller = new AbortController();
  activeAbortController = controller;

  fetch(`${API_BASE_URL}/api/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: clipped,
      voice: voiceId,
      rate: ratePct,
    }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      return await res.blob();
    })
    .then((blob) => {
      if (genId !== speechGenerationId) return;
      if (ttsBlobCache.size >= 25) {
        const firstKey = ttsBlobCache.keys().next().value;
        if (firstKey) ttsBlobCache.delete(firstKey);
      }
      ttsBlobCache.set(cacheKey, blob);
      playAudioUrl(URL.createObjectURL(blob), true, genId, cleaned, options, option);
    })
    .catch((err) => {
      if (err?.name === "AbortError" || genId !== speechGenerationId) return;
      cleanupActiveAudio();
      fallbackToBrowserSpeech(cleaned, options, option?.gender);
    });
}
