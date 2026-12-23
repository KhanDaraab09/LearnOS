import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Sparkles, Volume2, VolumeX } from "lucide-react";
import {
  evaluateInterviewAnswer,
  generateInterviewQuestion,
  type InterviewEvaluationResponse,
  type InterviewType,
} from "../lib/api";
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  startListening,
  stopListening,
  stopSpeaking,
  unlockAudioPlayback,
} from "../lib/speech";
import { NeonSphereOrb } from "./NeonSphereOrb";
import { PillToggle } from "./PillToggle";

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
      "If a distributed Redis cluster hits a network partition, how do you prevent cache stampedes on Postgres?",
      "How do you choose between token bucket and sliding window rate limiting for a low-latency API gateway?",
    ],
    frontend: [
      "A React dashboard re-renders 60 times a second during live updates. How do you profile and eliminate the jank?",
      "How do you structure optimistic updates and client caching so an app stays instant on shaky mobile networks?",
    ],
    aiml: [
      "Your RAG pipeline fetches high-similarity chunks, yet the LLM still hallucinates figures. How do you fix retrieval and reranking?",
      "When would you choose prompt engineering with structured tool calls over fine-tuning a smaller model?",
    ],
    hr: [
      "Tell me about a time you disagreed with a teammate on a technical decision under a tight deadline. How did you handle it?",
      "Describe a project where scope changed halfway through. How did you reprioritize and deliver cleanly?",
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
    strengths: [hasTechnicalTerms ? "Strong technical depth" : "Direct answer"],
    improvements: [
      words < 25
        ? "Add concrete edge cases or latency trade-offs for an even stronger response."
        : "Include measurable metrics and fallback behavior to polish your delivery.",
    ],
    model_answer: `Summarize the root bottleneck behind "${question.slice(0, 75)}...", compare trade-offs, and finish with edge-case mitigation.`,
    language: "english",
  };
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

  const [sessionPhase, setSessionPhase] = useState<
    "idle" | "loading_question" | "answering" | "evaluating" | "evaluated"
  >(() => (loadDemoState().usedCount >= MAX_DEMO_QUESTIONS ? "evaluated" : "idle"));
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [answerText, setAnswerText] = useState<string>("");
  const [currentEval, setCurrentEval] = useState<InterviewEvaluationResponse | null>(() => {
    const initial = loadDemoState();
    return initial.attempts.length > 0 ? initial.attempts[initial.attempts.length - 1].evaluation : null;
  });
  const [statusError, setStatusError] = useState<string>("");

  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isPreparingSpeech, setIsPreparingSpeech] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const stopListenRef = useRef<(() => void) | null>(null);

  const micSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  const effectiveUsed = isLoggedIn ? 0 : persisted.usedCount;
  const remainingQuestions = Math.max(0, MAX_DEMO_QUESTIONS - effectiveUsed);
  const demoExhausted = !isLoggedIn && persisted.usedCount >= MAX_DEMO_QUESTIONS;

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, []);

  const speakQuestion = (text: string) => {
    if (!ttsSupported || !voiceEnabled) return;
    stopSpeaking();
    setIsPreparingSpeech(true);
    setIsSpeaking(false);
    speakText(text, {
      lang: "en-IN",
      rate: 1.0,
      onPlaying: () => {
        setIsPreparingSpeech(false);
        setIsSpeaking(true);
      },
      onEnd: () => {
        setIsPreparingSpeech(false);
        setIsSpeaking(false);
      },
      onError: () => {
        setIsPreparingSpeech(false);
        setIsSpeaking(false);
      },
    });
  };

  const handleStartQuestion = async (presetOverride?: DemoPreset) => {
    if (demoExhausted) return;
    unlockAudioPlayback();
    const preset = presetOverride || selectedPreset;

    stopListening();
    stopSpeaking();
    setIsListening(false);
    setIsPreparingSpeech(false);
    setIsSpeaking(false);
    setStatusError("");
    setAnswerText("");
    setInterimTranscript("");
    setCurrentEval(null);
    setSessionPhase("loading_question");

    try {
      const res = await generateInterviewQuestion({
        interview_type: preset.interviewType,
        role: preset.role,
        experience_level: preset.level,
        language: "english",
      });
      setCurrentQuestion(res.question);
      setSessionPhase("answering");
      speakQuestion(res.question);
    } catch {
      const fallbackQ = getFallbackQuestion(preset, persisted.usedCount);
      setCurrentQuestion(fallbackQ);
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
      setStatusError("Voice dictation works in Chrome, Edge, or Safari—or type your answer below.");
      return;
    }

    stopSpeaking();
    setIsPreparingSpeech(false);
    setIsSpeaking(false);
    setStatusError("");
    setIsListening(true);

    const stopFn = startListening({
      lang: "en-IN",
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
    setIsPreparingSpeech(false);
    setIsSpeaking(false);
    setStatusError("");
    setAnswerText(finalAnswer);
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
    } catch {
      evaluation = getFallbackEvaluation(currentQuestion, finalAnswer);
    }

    const attempt: DemoAttempt = {
      question: currentQuestion,
      answer: finalAnswer,
      presetLabel: selectedPreset.label,
      evaluation,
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

  const displayAnswer =
    sessionPhase === "answering"
      ? `${answerText}${interimTranscript ? ` ${interimTranscript}` : ""}`
      : answerText;

  const avgDemoScore =
    persisted.attempts.length > 0
      ? Math.round(
          persisted.attempts.reduce((acc, a) => acc + a.evaluation.score, 0) / persisted.attempts.length
        )
      : currentEval?.score ?? 0;

  return (
    <div className="max-w-3xl mx-auto w-full rounded-3xl glass-panel p-4 sm:p-6 border border-sky-400/35 dark:border-sky-400/30 cobalt-glow relative overflow-hidden bg-white/95 dark:bg-[#050b16]/95 shadow-2xl">
      <div className="ambient-orb-blue absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full pointer-events-none opacity-65" />

      {/* Clean Header Strip */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200 dark:border-outline-variant/20">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/12 border border-sky-400/35 text-sky-700 dark:text-sky-300 font-mono text-[10px] font-bold">
              <Sparkles size={11} />
              FREE TRIAL • {!isLoggedIn ? `${remainingQuestions}/${MAX_DEMO_QUESTIONS} QUESTIONS LEFT` : "UNLIMITED"}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white m-0">
            Test Interview<span className="text-lime-600 dark:text-secondary-fixed">IQ.</span> Live
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ttsSupported && (
            <PillToggle
              checked={voiceEnabled}
              onChange={(next) => {
                unlockAudioPlayback();
                if (!next && (isSpeaking || isPreparingSpeech)) {
                  stopSpeaking();
                  setIsPreparingSpeech(false);
                  setIsSpeaking(false);
                }
                setVoiceEnabled(next);
              }}
              onIcon={<Volume2 size={13} />}
              offIcon={<VolumeX size={13} />}
              ariaLabel={voiceEnabled ? "Mute InterviewIQ voice" : "Enable InterviewIQ voice"}
              title={voiceEnabled ? "Voice On — Click to mute" : "Muted — Click to enable voice"}
            />
          )}

          {isLoggedIn && (
            <button
              type="button"
              onClick={onNavigateToFullStudio}
              className="lime-glow-btn font-mono text-[11px] font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer"
            >
              <Mic size={13} />
              <span>Open Full InterviewIQ</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Track Pills */}
      {!demoExhausted && (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-1.5 pt-4">
          {DEMO_PRESETS.map((preset) => {
            const active = selectedPreset.id === preset.id;
            const locked = sessionPhase === "loading_question" || sessionPhase === "evaluating";
            return (
              <button
                key={preset.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  setSelectedPreset(preset);
                  if (sessionPhase === "answering" && !answerText.trim()) {
                    handleStartQuestion(preset);
                  }
                }}
                className={`px-3 py-1 rounded-full font-mono text-[11px] transition-all cursor-pointer border ${
                  active
                    ? "bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-400/60 font-bold"
                    : "bg-slate-100 dark:bg-surface-container-high/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-outline-variant/30 hover:border-sky-400/50"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Centered InterviewIQ Globe Experience (Matches Inside App) */}
      <div className="relative z-10 flex flex-col items-center justify-start pt-2 pb-3 sm:pt-3 sm:pb-4 gap-5 text-center max-w-xl mx-auto">
        {sessionPhase === "idle" && !demoExhausted ? (
          <>
            <button
              type="button"
              onClick={() => handleStartQuestion()}
              aria-label="Click the InterviewIQ sphere to start free test"
              className="group landing-demo-orb-stage rounded-full bg-transparent border-none cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              <span className="landing-orb-waves" aria-hidden="true">
                <span className="landing-wave-ring wave-1" />
                <span className="landing-wave-ring wave-2" />
                <span className="landing-wave-ring wave-3" />
                <span className="landing-wave-ring wave-4" />
              </span>
              <NeonSphereOrb active />
            </button>

            <div className="space-y-1.5 pt-2">
              <p className="font-mono text-xs tracking-widest uppercase font-bold text-lime-700 dark:text-secondary-fixed m-0 flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
                Click the Sphere to Test InterviewIQ
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 m-0">
                Try {remainingQuestions} free voice or text {remainingQuestions === 1 ? "question" : "questions"} directly with the AI Globe — no sign-in required.
              </p>
            </div>
          </>
        ) : demoExhausted ? (
          <>
            <div className="landing-demo-orb-stage is-compact">
              <span className="landing-orb-waves" aria-hidden="true">
                <span className="landing-wave-ring wave-1" />
                <span className="landing-wave-ring wave-2" />
                <span className="landing-wave-ring wave-3" />
                <span className="landing-wave-ring wave-4" />
              </span>
              <NeonSphereOrb active compact />
            </div>

            <div className="w-full mt-2 p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#091224] border border-lime-500/40 dark:border-secondary-fixed/35 space-y-2.5">
              <div className="font-mono text-xs font-bold text-lime-700 dark:text-secondary-fixed">
                2 / 2 FREE TRIAL QUESTIONS COMPLETED · AVG SCORE: {avgDemoScore} / 100
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 m-0">
                Sign in free to unlock unlimited InterviewIQ rounds, Hindi &amp; Hinglish voice interviews, and saved history.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuthModal("signup")}
                  className="lime-glow-btn font-mono text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Create Free Account
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal("signin")}
                  className="px-4 py-2.5 rounded-xl font-mono text-xs font-semibold border border-slate-300 dark:border-outline-variant/40 bg-white dark:bg-surface-container-high text-slate-700 dark:text-slate-200 cursor-pointer hover:border-sky-400 transition-colors"
                >
                  Sign In
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Breathing Voice Globe */}
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (currentQuestion && sessionPhase === "answering") {
                    if (isSpeaking || isPreparingSpeech) {
                      stopSpeaking();
                      setIsPreparingSpeech(false);
                      setIsSpeaking(false);
                    } else {
                      speakQuestion(currentQuestion);
                    }
                  }
                }}
                className={`landing-demo-orb-stage is-compact rounded-full bg-transparent border-none cursor-pointer ${
                  isSpeaking ? "is-speaking" : ""
                }`}
                title={isSpeaking ? "Click to mute question voice" : "Click to replay question voice"}
              >
                <span className="landing-orb-waves" aria-hidden="true">
                  <span className="landing-wave-ring wave-1" />
                  <span className="landing-wave-ring wave-2" />
                  <span className="landing-wave-ring wave-3" />
                  <span className="landing-wave-ring wave-4" />
                </span>
                <NeonSphereOrb
                  speaking={isSpeaking}
                  thinking={sessionPhase === "loading_question" || sessionPhase === "evaluating" || isPreparingSpeech}
                  active
                  compact
                />
              </button>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-sky-400/25 font-mono text-[10.5px] font-bold tracking-wider uppercase text-sky-700 dark:text-sky-300">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSpeaking
                      ? "bg-lime-400 animate-ping"
                      : isListening
                      ? "bg-rose-500 animate-ping"
                      : "bg-sky-400"
                  }`}
                />
                <span>
                  {sessionPhase === "loading_question"
                    ? "Sphere Generating Question..."
                    : isPreparingSpeech
                    ? "Connecting Neerja Voice..."
                    : isSpeaking
                    ? "AI Speaking From Sphere..."
                    : sessionPhase === "evaluating"
                    ? "Scoring Your Answer..."
                    : isListening
                    ? "Listening to Your Answer..."
                    : "Your Turn — Speak or Type"}
                </span>
              </div>
            </div>

            {/* Clean Question Prompt from Sphere */}
            {currentQuestion && (
              <div className="w-full p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#091224] border border-sky-400/35 text-left space-y-3 shadow-lg">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                    <Sparkles size={13} />
                    Question from InterviewIQ Sphere
                  </span>
                  {ttsSupported && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isSpeaking || isPreparingSpeech) {
                          stopSpeaking();
                          setIsPreparingSpeech(false);
                          setIsSpeaking(false);
                        } else {
                          speakQuestion(currentQuestion);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-white dark:bg-surface-container-high font-mono text-[10.5px] text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer hover:border-sky-400"
                    >
                      {isSpeaking || isPreparingSpeech ? <VolumeX size={12} /> : <Volume2 size={12} />}
                      <span>{isSpeaking || isPreparingSpeech ? "Stop" : "Replay"}</span>
                    </button>
                  )}
                </div>

                <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed m-0">
                  {currentQuestion}
                </p>

                {sessionPhase === "evaluated" && currentEval ? (
                  <div className="pt-3 border-t border-slate-200 dark:border-outline-variant/25 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full bg-lime-500/15 border border-lime-500/40 font-mono text-xs font-bold text-lime-700 dark:text-secondary-fixed">
                        Score: {currentEval.score} / 100
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStartQuestion()}
                        className="lime-glow-btn font-mono text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                      >
                        Next Free Question ({remainingQuestions} Left) →
                      </button>
                    </div>
                    {currentEval.improvements?.[0] && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 m-0">
                        <strong className="text-slate-900 dark:text-white">Tip:</strong> {currentEval.improvements[0]}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="pt-2 space-y-2.5">
                    <textarea
                      rows={2}
                      disabled={sessionPhase === "evaluating" || sessionPhase === "loading_question"}
                      value={displayAnswer}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="Click Speak Answer or type your response..."
                      className="w-full rounded-xl border border-slate-200 dark:border-outline-variant/35 bg-white dark:bg-[#050a16] px-3 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-400 resize-none"
                    />

                    {statusError && (
                      <p className="text-xs text-rose-500 dark:text-rose-400 font-mono m-0">{statusError}</p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={sessionPhase === "evaluating"}
                        onClick={handleToggleMic}
                        className={`flex-1 sm:flex-initial justify-center min-h-[40px] px-3.5 py-2 rounded-xl font-mono text-xs font-semibold flex items-center gap-1.5 cursor-pointer border transition-all ${
                          isListening
                            ? "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/50 animate-pulse"
                            : "bg-slate-100 dark:bg-surface-container-high text-slate-700 dark:text-slate-200 border-slate-200 dark:border-outline-variant/40 hover:border-sky-400"
                        }`}
                      >
                        {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                        <span>{isListening ? "Stop Mic" : "Speak Answer"}</span>
                      </button>

                      <button
                        type="button"
                        disabled={sessionPhase === "evaluating"}
                        onClick={handleSubmitAnswer}
                        className="lime-glow-btn flex-1 sm:flex-initial justify-center min-h-[40px] font-mono text-xs font-bold px-5 py-2 rounded-xl cursor-pointer disabled:opacity-60"
                      >
                        {sessionPhase === "evaluating" ? "Scoring..." : "Submit Answer"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
