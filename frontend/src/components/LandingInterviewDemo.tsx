import { useEffect, useRef, useState } from "react";
import {
  evaluateInterviewAnswer,
  generateInterviewQuestion,
  type InterviewEvaluationResponse,
  type InterviewType,
} from "../lib/api";
import {
  getSavedVoiceId,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  NEURAL_VOICE_OPTIONS,
  setSavedVoiceId,
  speakText,
  startListening,
  stopListening,
  stopSpeaking,
} from "../lib/speech";

const MAX_DEMO_QUESTIONS = 2;
const STORAGE_KEY = "learnos_landing_demo_v1";

interface DemoPreset {
  id: string;
  label: string;
  role: string;
  interviewType: InterviewType;
  level: string;
}

const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "systems",
    label: "Distributed Systems",
    role: "Backend Systems Engineer",
    interviewType: "Technical Interview",
    level: "Mid-Level",
  },
  {
    id: "frontend",
    label: "Frontend / React",
    role: "Frontend Engineer",
    interviewType: "Technical Interview",
    level: "Mid-Level",
  },
  {
    id: "aiml",
    label: "AI / ML Engineer",
    role: "AI & ML Engineer",
    interviewType: "Technical Interview",
    level: "Fresher",
  },
  {
    id: "hr",
    label: "Behavioral / HR",
    role: "Software Engineer",
    interviewType: "HR Interview",
    level: "Fresher",
  },
];

interface DemoAttempt {
  question: string;
  answer: string;
  presetLabel: string;
  evaluation: InterviewEvaluationResponse;
  timestamp: string;
}

interface PersistedDemoState {
  usedCount: number;
  attempts: DemoAttempt[];
}

function loadDemoState(): PersistedDemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { usedCount: 0, attempts: [] };
    const parsed = JSON.parse(raw) as PersistedDemoState;
    return {
      usedCount: Math.min(MAX_DEMO_QUESTIONS, Math.max(0, Number(parsed.usedCount) || 0)),
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts.slice(0, MAX_DEMO_QUESTIONS) : [],
    };
  } catch {
    return { usedCount: 0, attempts: [] };
  }
}

function saveDemoState(state: PersistedDemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function getFallbackQuestion(preset: DemoPreset, index: number): string {
  const bank: Record<string, string[]> = {
    systems: [
      "If our distributed Redis cluster hits a network partition between US-East and US-West, how do you handle cache invalidation without causing a thundering herd on Postgres?",
      "Design a rate limiter for a multi-region API gateway. How do you choose between token bucket and sliding window log when latency budgets are under 5ms?",
    ],
    frontend: [
      "A React dashboard re-renders 60 times per second during live WebSocket updates and drops frames. Walk through how you profile and eliminate the bottleneck.",
      "How do you structure client-side state, optimistic updates, and stale-while-revalidate caching so the UI feels instant even on flaky mobile connections?",
    ],
    aiml: [
      "Your RAG pipeline retrieves top-k chunks with high cosine similarity, yet the LLM still hallucinates numbers. How do you diagnose and fix the retrieval and reranking stages?",
      "Explain the trade-offs between fine-tuning a small open-weights model versus prompt engineering with structured tool calling for a latency-sensitive tutor agent.",
    ],
    hr: [
      "Tell me about a time you disagreed with a teammate or manager on a technical approach under a tight deadline. How did you resolve it and what was the outcome?",
      "Describe a project where requirements changed halfway through implementation. How did you reprioritize and keep stakeholders aligned?",
    ],
  };
  const list = bank[preset.id] || bank.systems;
  return list[index % list.length];
}

function getFallbackEvaluation(question: string, answer: string): InterviewEvaluationResponse {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const hasTechnicalTerms =
    /(cache|lock|mutex|ttl|latency|tradeoff|index|state|memo|render|async|metric|vector|chunk|team|result|scale|partition|retry|queue)/i.test(
      answer
    );
  const base = Math.min(
    92,
    Math.max(58, 54 + Math.min(26, Math.floor(words * 0.7)) + (hasTechnicalTerms ? 10 : 0))
  );
  return {
    score: base,
    relevance: Math.min(96, base + 3),
    accuracy: Math.min(94, base + (hasTechnicalTerms ? 2 : -4)),
    communication: Math.min(95, base + (words >= 18 ? 4 : -3)),
    completeness: Math.min(92, base - (words < 20 ? 6 : 0)),
    strengths: [
      hasTechnicalTerms ? "Strong domain terminology" : "Direct response to prompt",
      words >= 20 ? "Clear structured explanation" : "Concise delivery",
      "Relevant problem framing",
    ],
    improvements: [
      words < 25
        ? "Expand with concrete metrics, edge cases, or real-world trade-offs."
        : "Call out failure modes and fallback behavior even more explicitly.",
    ],
    model_answer: `A high-scoring answer to "${question.slice(0, 90)}..." directly addresses the core bottleneck, explains concrete trade-offs (latency vs. consistency/complexity), and finishes with measurable impact or edge-case mitigation.`,
    language: "english",
  };
}

function formatNow(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

interface LandingInterviewDemoProps {
  isLoggedIn: boolean;
  onOpenAuthModal: (mode?: "signin" | "signup") => void;
  onNavigateToFullStudio: () => void;
}

export function LandingInterviewDemo({
  isLoggedIn,
  onOpenAuthModal,
  onNavigateToFullStudio,
}: LandingInterviewDemoProps) {
  const [persisted, setPersisted] = useState<PersistedDemoState>(() => loadDemoState());
  const [selectedPreset, setSelectedPreset] = useState<DemoPreset>(DEMO_PRESETS[0]);

  // Live session state
  const [sessionPhase, setSessionPhase] = useState<
    "idle" | "loading_question" | "answering" | "evaluating" | "evaluated"
  >(() => (loadDemoState().usedCount >= MAX_DEMO_QUESTIONS ? "evaluated" : "idle"));
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [questionTimestamp, setQuestionTimestamp] = useState<string>("14:02:18");
  const [answerText, setAnswerText] = useState<string>("");
  const [answerTimestamp, setAnswerTimestamp] = useState<string>("");
  const [currentEval, setCurrentEval] = useState<InterviewEvaluationResponse | null>(() => {
    const initial = loadDemoState();
    return initial.attempts.length > 0 ? initial.attempts[initial.attempts.length - 1].evaluation : null;
  });
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [statusError, setStatusError] = useState<string>("");
  const [usingOfflineFallback, setUsingOfflineFallback] = useState(false);

  // Audio / Voice state
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(() => getSavedVoiceId());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const stopListenRef = useRef<(() => void) | null>(null);

  const micSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  const effectiveUsed = isLoggedIn ? 0 : persisted.usedCount;
  const remainingQuestions = Math.max(0, MAX_DEMO_QUESTIONS - effectiveUsed);
  const demoExhausted = !isLoggedIn && persisted.usedCount >= MAX_DEMO_QUESTIONS;

  // Cleanup audio/mic on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, []);

  const speakQuestion = (text: string, voiceOverride?: string) => {
    if (!ttsSupported || !voiceEnabled) return;
    stopSpeaking();
    speakText(text, {
      lang: "en-US",
      voiceId: voiceOverride || selectedVoiceId,
      rate: 1.0,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleVoiceChange = (newVoiceId: string) => {
    setSelectedVoiceId(newVoiceId);
    setSavedVoiceId(newVoiceId);
    if (voiceEnabled && currentQuestion && sessionPhase === "answering") {
      speakQuestion(currentQuestion, newVoiceId);
    }
  };

  const handleStartQuestion = async (presetOverride?: DemoPreset) => {
    if (demoExhausted) return;
    const preset = presetOverride || selectedPreset;

    stopListening();
    stopSpeaking();
    setIsListening(false);
    setStatusError("");
    setShowModelAnswer(false);
    setAnswerText("");
    setInterimTranscript("");
    setAnswerTimestamp("");
    setSessionPhase("loading_question");

    try {
      const res = await generateInterviewQuestion({
        interview_type: preset.interviewType,
        role: preset.role,
        experience_level: preset.level,
        language: "english",
      });
      setUsingOfflineFallback(false);
      setCurrentQuestion(res.question);
      setQuestionTimestamp(formatNow());
      setSessionPhase("answering");
      speakQuestion(res.question);
    } catch {
      const fallbackQ = getFallbackQuestion(preset, persisted.usedCount);
      setUsingOfflineFallback(true);
      setCurrentQuestion(fallbackQ);
      setQuestionTimestamp(formatNow());
      setSessionPhase("answering");
      speakQuestion(fallbackQ);
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopListening();
      stopListenRef.current = null;
      setIsListening(false);
      setInterimTranscript("");
      return;
    }

    if (!micSupported) {
      setStatusError("Voice dictation requires Chrome, Edge, or Safari. You can type your answer below.");
      return;
    }

    stopSpeaking();
    setIsSpeaking(false);
    setStatusError("");
    setIsListening(true);

    const stopFn = startListening({
      lang: "en-US",
      continuous: true,
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setAnswerText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
          setInterimTranscript("");
        } else {
          setInterimTranscript(transcript);
        }
      },
      onError: (msg) => {
        setStatusError(msg);
        setIsListening(false);
      },
      onEnd: () => {
        setIsListening(false);
        setInterimTranscript("");
      },
    });
    stopListenRef.current = stopFn;
  };

  const handleSubmitAnswer = async () => {
    const finalAnswer = `${answerText} ${interimTranscript}`.trim();
    if (!finalAnswer) {
      setStatusError("Speak with the mic or type a brief answer first.");
      return;
    }

    if (isListening) {
      stopListening();
      setIsListening(false);
      setInterimTranscript("");
    }
    stopSpeaking();
    setIsSpeaking(false);
    setStatusError("");
    setAnswerText(finalAnswer);
    setAnswerTimestamp(formatNow());
    setSessionPhase("evaluating");

    let evaluation: InterviewEvaluationResponse;
    try {
      evaluation = await evaluateInterviewAnswer({
        question: currentQuestion,
        answer: finalAnswer,
        role: selectedPreset.role,
        experience_level: selectedPreset.level,
        language: "english",
      });
      setUsingOfflineFallback(false);
    } catch {
      evaluation = getFallbackEvaluation(currentQuestion, finalAnswer);
      setUsingOfflineFallback(true);
    }

    const attempt: DemoAttempt = {
      question: currentQuestion,
      answer: finalAnswer,
      presetLabel: selectedPreset.label,
      evaluation,
      timestamp: formatNow(),
    };

    const nextState: PersistedDemoState = isLoggedIn
      ? persisted
      : {
          usedCount: Math.min(MAX_DEMO_QUESTIONS, persisted.usedCount + 1),
          attempts: [...persisted.attempts, attempt].slice(-MAX_DEMO_QUESTIONS),
        };

    if (!isLoggedIn) {
      saveDemoState(nextState);
      setPersisted(nextState);
    }
    setCurrentEval(evaluation);
    setSessionPhase("evaluated");
  };

  const eqActive =
    isSpeaking || isListening || sessionPhase === "loading_question" || sessionPhase === "evaluating";

  const latestSavedAttempt = persisted.attempts[persisted.attempts.length - 1];
  const displayQuestion =
    currentQuestion ||
    latestSavedAttempt?.question ||
    `"If our distributed Redis cluster hits a network partition between US-East and US-West, how do you handle cache invalidation without causing a thundering herd on Postgres?"`;

  const displayAnswer =
    sessionPhase === "answering"
      ? `${answerText}${interimTranscript ? ` ${interimTranscript}` : ""}`
      : answerText ||
        latestSavedAttempt?.answer ||
        `"I would implement probabilistic early expiration with mutex locks on key regeneration. The node seeing the partition serves slightly stale data while a single worker re-fetches."`;

  const isPreviewMode = sessionPhase === "idle" && persisted.attempts.length === 0 && !currentEval;

  const rubric = currentEval || {
    score: 94,
    relevance: 96,
    accuracy: 95,
    communication: 91,
    completeness: 94,
    strengths: ["CAP Theorem Aware", "Thundering Herd Solved", "Zero Hesitation"],
    improvements: ["Mention jittered backoff during leader election."],
    model_answer: "",
  };

  const avgDemoScore =
    persisted.attempts.length > 0
      ? Math.round(
          persisted.attempts.reduce((acc, a) => acc + a.evaluation.score, 0) / persisted.attempts.length
        )
      : rubric.score;

  return (
    <div className="rounded-2xl glass-panel p-4 sm:p-5 md:p-6 border border-slate-200 dark:border-secondary-fixed/30 cobalt-glow relative overflow-hidden bg-white/95 dark:bg-surface-container-lowest/90 shadow-2xl">
      <div className="ambient-orb-lime absolute -top-24 -right-24 w-72 h-72 rounded-full pointer-events-none" />
      <div className="ambient-orb-blue absolute -bottom-24 -left-24 w-72 h-72 rounded-full pointer-events-none" />

      {/* Compact Studio Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-outline-variant/20">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-500/15 dark:bg-secondary-fixed/10 border border-lime-600/30 dark:border-secondary-fixed/30 text-lime-800 dark:text-secondary-fixed font-mono text-[10px] font-semibold">
              <span className="relative flex h-1.5 w-1.5">
                <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-lime-500 dark:bg-secondary-fixed" />
              </span>
              LIVE DEMO • NO LOGIN REQUIRED
            </div>

            {!isLoggedIn && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
                  demoExhausted
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                    : "bg-blue-500/10 text-blue-700 dark:text-primary border-blue-500/25"
                }`}
              >
                {demoExhausted
                  ? "DEMO QUOTA: 2 / 2 USED"
                  : `FREE DEMO: ${remainingQuestions} / ${MAX_DEMO_QUESTIONS} LEFT`}
              </span>
            )}
          </div>

          <h2 className="text-xl md:text-2xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white m-0 leading-tight">
            InterviewIQ: Try the AI Interview Agent Live
          </h2>
          <p className="text-xs md:text-[13px] text-slate-600 dark:text-slate-300 mt-0.5 m-0">
            Pick a track, speak or type your answer to 2 live questions, and get instant rubric telemetry.
          </p>
        </div>

        {/* Session Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
          {ttsSupported && (
            <>
              <select
                aria-label="Select AI interviewer voice"
                value={selectedVoiceId}
                onChange={(e) => handleVoiceChange(e.target.value)}
                className="flex-1 sm:flex-initial min-w-0 max-w-full px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-surface-container-high font-mono text-[11px] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-outline-variant/40 cursor-pointer focus:outline-none focus:border-blue-400"
                title="Choose interviewer voice"
              >
                {NEURAL_VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    🎙 {v.shortLabel}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) stopSpeaking();
                  setVoiceEnabled((v) => !v);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-surface-container-high font-mono text-[11px] text-slate-700 dark:text-slate-200 flex items-center gap-1.5 border border-slate-200 dark:border-outline-variant/40 cursor-pointer hover:border-blue-400 transition-colors"
                title={voiceEnabled ? "Mute AI voice readout" : "Enable AI voice readout"}
              >
                <span className="material-symbols-outlined text-[15px]">
                  {voiceEnabled ? "volume_up" : "volume_off"}
                </span>
                <span>{voiceEnabled ? "Voice On" : "Muted"}</span>
              </button>
            </>
          )}

          {demoExhausted ? (
            <button
              type="button"
              className="lime-glow-btn font-mono text-[11px] font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
              onClick={() => onOpenAuthModal("signup")}
            >
              <span className="material-symbols-outlined text-[15px]">lock_open</span>
              <span>Sign Up Free for Unlimited</span>
            </button>
          ) : sessionPhase === "idle" ? (
            <button
              type="button"
              className="lime-glow-btn font-mono text-[11px] font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer"
              onClick={() => handleStartQuestion()}
            >
              <span className="material-symbols-outlined text-[15px]">mic</span>
              <span>
                {persisted.usedCount === 1 ? "Continue Demo (Q2/2)" : "Start Live Demo (2 Qs)"}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={sessionPhase === "loading_question" || sessionPhase === "evaluating"}
              className="lime-glow-btn font-mono text-[11px] font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              onClick={() => {
                if (sessionPhase === "evaluated") {
                  handleStartQuestion();
                } else if (currentQuestion && voiceEnabled) {
                  speakQuestion(currentQuestion);
                }
              }}
            >
              <span className="material-symbols-outlined text-[15px]">
                {sessionPhase === "evaluated" ? "arrow_forward" : "graphic_eq"}
              </span>
              <span>
                {sessionPhase === "loading_question"
                  ? "Generating..."
                  : sessionPhase === "evaluating"
                  ? "Scoring..."
                  : sessionPhase === "evaluated"
                  ? `Next Question (${remainingQuestions} left)`
                  : "Replay Question"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Track Selector & Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-b border-slate-200 dark:border-outline-variant/15">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
            Track:
          </span>
          {DEMO_PRESETS.map((preset) => {
            const active = selectedPreset.id === preset.id;
            const lockedWhileAnswering =
              sessionPhase === "loading_question" || sessionPhase === "evaluating";
            return (
              <button
                key={preset.id}
                type="button"
                disabled={lockedWhileAnswering}
                onClick={() => {
                  setSelectedPreset(preset);
                  if (sessionPhase === "answering" && !answerText.trim()) {
                    handleStartQuestion(preset);
                  }
                }}
                className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] transition-all cursor-pointer border ${
                  active
                    ? "bg-blue-600 text-white border-blue-600 dark:bg-secondary-fixed dark:text-slate-950 dark:border-secondary-fixed font-bold shadow-sm"
                    : "bg-slate-100 dark:bg-surface-container-high/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-outline-variant/30 hover:border-blue-400"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {!isLoggedIn && (
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500 dark:text-slate-400">
            <span>Progress:</span>
            {[0, 1].map((idx) => {
              const completed = idx < persisted.usedCount;
              const current = !completed && idx === persisted.usedCount && sessionPhase !== "idle";
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${
                    completed
                      ? "bg-lime-500/20 text-lime-700 dark:text-secondary-fixed border-lime-500/40"
                      : current
                      ? "bg-blue-500/20 text-blue-600 dark:text-primary border-blue-500/40 animate-pulse"
                      : "bg-slate-100 dark:bg-surface-container-high text-slate-400 border-slate-200 dark:border-outline-variant/30"
                  }`}
                >
                  Q{idx + 1} {completed ? "✓" : current ? "•" : ""}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact 2-Column Studio Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-stretch">
        {/* Left: Visualizer & Dialogue */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3">
          {/* Compact 12-Bar Audio Visualizer */}
          <div className="h-20 rounded-xl bg-slate-900 dark:bg-surface-container-lowest border border-slate-800 dark:border-outline-variant/30 flex flex-col items-center justify-center relative px-4 py-2 shadow-inner overflow-hidden">
            <div className="flex items-end justify-center gap-1.5 h-9 w-full mb-1.5">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className={`eq-bar w-1.5 rounded-full ${
                    isListening
                      ? "bg-rose-400"
                      : i % 3 === 0
                      ? "bg-lime-400"
                      : i % 3 === 1
                      ? "bg-sky-400"
                      : "bg-blue-500"
                  }`}
                  style={{
                    animationPlayState: eqActive ? "running" : "paused",
                    transform: eqActive ? undefined : "scaleY(0.22)",
                  }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between w-full pt-1 border-t border-slate-800/90 text-[10px] font-mono text-slate-400">
              <span
                className={`flex items-center gap-1.5 font-semibold ${
                  isListening ? "text-rose-400" : "text-lime-400"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isListening
                      ? "bg-rose-400 animate-ping"
                      : eqActive
                      ? "bg-lime-400 animate-ping"
                      : "bg-lime-500/70"
                  }`}
                />
                {isListening
                  ? "Mic Capturing Live Speech..."
                  : isSpeaking
                  ? "AI Interviewer Speaking..."
                  : sessionPhase === "loading_question"
                  ? "Synthesizing Question..."
                  : sessionPhase === "evaluating"
                  ? "Evaluating Telemetry..."
                  : usingOfflineFallback
                  ? "Local Demo Engine Ready"
                  : "InterviewIQ Engine Ready"}
              </span>
              <span className="truncate ml-2">
                {selectedPreset.role} • {selectedPreset.level}
              </span>
            </div>
          </div>

          {/* AI Question Card (height-capped so long prompts never break single-screen fit) */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-surface-container-high/40 border border-slate-200 dark:border-outline-variant/30">
            <div className="flex items-center justify-between font-mono text-[10px] mb-1">
              <span className="text-blue-600 dark:text-primary font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">smart_toy</span>
                AI Interviewer ({selectedPreset.interviewType})
              </span>
              <div className="flex items-center gap-1.5">
                {isPreviewMode && (
                  <span className="px-1.5 py-0.2 rounded bg-slate-200 dark:bg-surface-container-highest text-[9px] text-slate-600 dark:text-slate-300">
                    SAMPLE
                  </span>
                )}
                <span className="text-slate-400">{questionTimestamp}</span>
              </div>
            </div>

            {sessionPhase === "loading_question" ? (
              <div className="py-1.5 flex items-center gap-2 text-slate-500 dark:text-slate-300 font-mono text-xs">
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
                Generating your {selectedPreset.label} question...
              </div>
            ) : (
              <p className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-100 m-0 leading-snug max-h-20 overflow-y-auto pr-1">
                {displayQuestion}
              </p>
            )}
          </div>

          {/* Candidate Response / Active Input / Demo Complete Card */}
          {demoExhausted ? (
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-lime-500/10 via-blue-500/10 to-transparent border border-lime-500/40 dark:border-secondary-fixed/40 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-lime-700 dark:text-secondary-fixed flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]">verified</span>
                  2 / 2 FREE DEMO QUESTIONS COMPLETED
                </span>
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-900/50 text-white border border-white/10">
                  Demo Avg: {avgDemoScore} / 100
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 m-0 leading-snug">
                Unlock unlimited AI voice interviews, full mock sessions, and attempt history with a free LearnOS account.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  className="lime-glow-btn font-mono text-[11px] font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer"
                  onClick={() => onOpenAuthModal("signup")}
                >
                  <span className="material-symbols-outlined text-[14px]">person_add</span>
                  <span>Create Free Account</span>
                </button>
                <button
                  type="button"
                  className="px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold border border-slate-300 dark:border-outline-variant/40 bg-white dark:bg-surface-container-high text-slate-700 dark:text-slate-200 cursor-pointer hover:border-blue-400 transition-colors"
                  onClick={() => onOpenAuthModal("signin")}
                >
                  Sign In
                </button>
              </div>
            </div>
          ) : sessionPhase === "answering" || sessionPhase === "evaluating" ? (
            <div className="p-3 rounded-xl bg-white dark:bg-surface-container-lowest/90 border border-lime-500/50 dark:border-secondary-fixed/40 shadow-sm space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-lime-700 dark:text-secondary-fixed font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">record_voice_over</span>
                  Your Live Response
                </span>
                <span className="text-slate-400">
                  {isListening ? "Recording voice..." : "Type or speak"}
                </span>
              </div>

              <textarea
                rows={2}
                disabled={sessionPhase === "evaluating"}
                value={displayAnswer}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Click 'Speak Answer' to use your mic, or type your response right here..."
                className="w-full rounded-lg border border-slate-200 dark:border-outline-variant/30 bg-slate-50 dark:bg-surface-container-high/50 px-2.5 py-2 text-sm sm:text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 dark:focus:border-secondary-fixed resize-none"
              />

              {statusError && (
                <p className="text-[11px] text-rose-500 dark:text-rose-400 font-mono m-0">{statusError}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={sessionPhase === "evaluating"}
                    onClick={handleToggleMic}
                    className={`px-2.5 py-1.5 rounded-lg font-mono text-[11px] font-semibold flex items-center gap-1 cursor-pointer border transition-all ${
                      isListening
                        ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/50 animate-pulse"
                        : "bg-slate-100 dark:bg-surface-container-high text-slate-700 dark:text-slate-200 border-slate-200 dark:border-outline-variant/40 hover:border-blue-400"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {isListening ? "stop_circle" : "mic"}
                    </span>
                    <span>{isListening ? "Stop Mic" : "Speak Answer"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={sessionPhase === "evaluating"}
                    onClick={() => handleStartQuestion()}
                    className="px-2.5 py-1.5 rounded-lg font-mono text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-transparent border border-slate-200 dark:border-outline-variant/30 cursor-pointer"
                    title="Swap for a different question"
                  >
                    Swap Q
                  </button>
                </div>

                <button
                  type="button"
                  disabled={sessionPhase === "evaluating"}
                  onClick={handleSubmitAnswer}
                  className="lime-glow-btn font-mono text-[11px] font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {sessionPhase === "evaluating" ? "hourglass_top" : "send"}
                  </span>
                  <span>{sessionPhase === "evaluating" ? "Evaluating..." : "Submit & Score"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-white dark:bg-surface-container-lowest/80 border border-lime-500/40 dark:border-secondary-fixed/30 shadow-sm space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-lime-700 dark:text-secondary-fixed font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">record_voice_over</span>
                  You (Candidate Response)
                </span>
                <span className="text-slate-400">
                  {answerTimestamp || latestSavedAttempt?.timestamp || "14:02:29"}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-slate-900 dark:text-slate-100 m-0 leading-snug max-h-16 overflow-y-auto pr-1">
                {displayAnswer}
              </p>

              {sessionPhase === "idle" && (
                <div className="pt-2 border-t border-slate-100 dark:border-outline-variant/20 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Try answering 2 real AI questions right here.
                  </span>
                  <button
                    type="button"
                    className="lime-glow-btn font-mono text-[11px] font-bold px-3 py-1 rounded-md flex items-center gap-1 cursor-pointer"
                    onClick={() => handleStartQuestion()}
                  >
                    <span className="material-symbols-outlined text-[14px]">play_arrow</span>
                    <span>Try Live Demo</span>
                  </button>
                </div>
              )}

              {sessionPhase === "evaluated" && !demoExhausted && (
                <div className="pt-2 border-t border-slate-100 dark:border-outline-variant/20 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-lime-700 dark:text-secondary-fixed font-semibold">
                    Question scored! Ready for Q2.
                  </span>
                  <button
                    type="button"
                    className="lime-glow-btn font-mono text-[11px] font-bold px-3 py-1 rounded-md flex items-center gap-1 cursor-pointer"
                    onClick={() => handleStartQuestion()}
                  >
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                    <span>Next Question ({remainingQuestions} Left)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Compact Live Telemetry Rubric & Full Studio CTA */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-surface-container-lowest/90 border border-slate-200 dark:border-outline-variant/30 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              {/* Rubric Header */}
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-outline-variant/20 pb-2">
                <span className="font-mono text-slate-900 dark:text-white font-semibold text-xs flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] text-lime-600 dark:text-secondary-fixed">
                    analytics
                  </span>
                  {isPreviewMode ? "Sample Telemetry Rubric" : "Live Telemetry Rubric"}
                </span>
                <span
                  className={`font-mono px-2 py-0.5 rounded border font-bold text-[11px] flex items-center gap-1 ${
                    rubric.score >= 70
                      ? "text-lime-700 dark:text-secondary-fixed bg-lime-500/15 dark:bg-secondary-fixed/10 border-lime-600/30"
                      : "text-amber-700 dark:text-amber-300 bg-amber-500/15 border-amber-500/30"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      rubric.score >= 70 ? "bg-lime-500" : "bg-amber-400"
                    }`}
                  />
                  {rubric.score} / 100 {rubric.score >= 70 ? "PASS" : "REVIEW"}
                </span>
              </div>

              {/* 2x2 Grid for Rubric Meters (compact single-screen fit) */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {[
                  { label: "Relevance", value: rubric.relevance, lime: true },
                  { label: "Accuracy", value: rubric.accuracy, lime: false },
                  { label: "Clarity", value: rubric.communication, lime: true },
                  { label: "Completeness", value: rubric.completeness, lime: false },
                ].map((meter) => (
                  <div key={meter.label} className="space-y-1">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-slate-600 dark:text-slate-300 truncate">{meter.label}</span>
                      <span
                        className={`font-bold ${
                          meter.lime
                            ? "text-lime-700 dark:text-secondary-fixed"
                            : "text-blue-600 dark:text-primary"
                        }`}
                      >
                        {meter.value}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          meter.lime ? "bg-lime-500 dark:bg-secondary-fixed" : "bg-blue-600 dark:bg-primary"
                        }`}
                        style={{ width: `${meter.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Strength Tags */}
              <div className="pt-2 border-t border-slate-200 dark:border-outline-variant/20 space-y-1.5">
                <span className="font-mono text-slate-400 dark:text-outline block text-[10px] font-semibold">
                  STRENGTH TAGS DETECTED:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(rubric.strengths || []).slice(0, 3).map((tag, i) => (
                    <span
                      key={i}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono border truncate max-w-full ${
                        i === 2
                          ? "bg-lime-500/20 text-lime-800 dark:text-secondary-fixed border-lime-500/40 font-semibold"
                          : "bg-blue-50 dark:bg-primary-container/30 text-blue-700 dark:text-primary border-blue-200 dark:border-primary/20"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Coaching Tip + Model Answer Toggle */}
            {!isPreviewMode && rubric.improvements?.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-outline-variant/20 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-amber-600 dark:text-amber-300 text-[10px] font-semibold">
                    COACHING TIP:
                  </span>
                  {rubric.model_answer && (
                    <button
                      type="button"
                      onClick={() => setShowModelAnswer((v) => !v)}
                      className="text-[10px] font-mono text-blue-600 dark:text-primary underline bg-transparent border-none p-0 cursor-pointer"
                    >
                      {showModelAnswer ? "Hide Model Answer" : "View Model Answer"}
                    </button>
                  )}
                </div>
                {showModelAnswer && rubric.model_answer ? (
                  <p className="p-2 rounded-lg bg-white dark:bg-surface-container-high/50 border border-slate-200 dark:border-outline-variant/20 text-[11px] text-slate-700 dark:text-slate-200 m-0 leading-snug max-h-16 overflow-y-auto">
                    {rubric.model_answer}
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 m-0 leading-snug line-clamp-2">
                    {rubric.improvements[0]}
                  </p>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="lime-glow-btn font-mono text-xs font-bold px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-md cursor-pointer w-full"
            onClick={() => {
              if (isLoggedIn) {
                onNavigateToFullStudio();
              } else if (demoExhausted) {
                onOpenAuthModal("signup");
              } else {
                onNavigateToFullStudio();
              }
            }}
          >
            <span className="material-symbols-outlined text-[16px]">mic</span>
            <span>
              {demoExhausted && !isLoggedIn
                ? "Sign Up to Unlock Full InterviewIQ Studio"
                : "Practice In Full InterviewIQ Studio"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
