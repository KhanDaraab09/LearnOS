import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  CheckCircle,
  Clock,
  Code2,
  GraduationCap,
  Home,
  Languages,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MessageSquare,
  Mic,
  MicOff,
  Moon,
  PanelLeft,
  PanelLeftClose,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

import {
  generateInterviewQuestion,
  evaluateInterviewAnswer,
  type InterviewEvaluationResponse,
  type InterviewType,
} from "./lib/api";

import {
  startListening,
  stopListening,
  speakText,
  stopSpeaking,
  isSpeechRecognitionSupported,
  unlockAudioPlayback,
} from "./lib/speech";

import { SyllabusPage } from "./pages/SyllabusPage";
import { CareerRoadmapPage } from "./pages/CareerRoadmapPage";
import { AITutorPage } from "./pages/AITutorPage";
import { AchievementsPage } from "./pages/AchievementsPage";
import { LandingPage } from "./pages/LandingPage";
import { WaveThemeTransition } from "./components/WaveThemeTransition";
import { NeonSphereOrb } from "./components/NeonSphereOrb";
import { AuthModal } from "./components/AuthModal";
import {
  FlagshipIntroModal,
  type IntroTargetPage,
} from "./components/FlagshipIntroModal";
import { UserAccountDropdown } from "./components/UserAccountDropdown";
import { useAuth } from "./context/AuthContext";
import {
  getLearningStatsSnapshot,
  recordActiveStudySeconds,
} from "./lib/achievements";
import { getDailyQuote, getLocalDateKey } from "./lib/dailyQuotes";
import {
  ensureFreshAccountInitialized,
  getActiveUserId,
  hasSeenFlagshipIntro,
  isIntroSkippedOnLogin,
  markFlagshipIntroSeen,
  scopedStorageKey,
} from "./lib/userStorage";
import "./App.css";

type Page =
  | "Landing"
  | "Overview"
  | "My Syllabus"
  | "AI Tutor"
  | "InterviewIQ"
  | "Career Roadmap"
  | "Achievements";

type Attempt = {
  id: number;
  type: InterviewType;
  role: string;
  score: number;
  date: string;
};

const pages: { name: Page; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Syllabus", icon: BookOpen },
  { name: "AI Tutor", icon: Brain },
  { name: "InterviewIQ", icon: Mic },
  { name: "Career Roadmap", icon: Target },
  { name: "Achievements", icon: Trophy },
];

const interviewTypes: InterviewType[] = [
  "HR Interview",
  "Technical Interview",
  "Mock Interview",
];

const activity = [
  { day: "M", height: 38 },
  { day: "T", height: 60 },
  { day: "W", height: 45 },
  { day: "T", height: 78 },
  { day: "F", height: 54 },
  { day: "S", height: 88 },
  { day: "S", height: 34 },
];

const thoughts = [
  "What makes you unique?",
  "Preparing your next question...",
  "Analysing your strengths",
  "Let's build your confidence",
  "Thinking like an interviewer",
  "Finding room to improve",
  "Turning practice into progress",
  "Your next breakthrough awaits",
];

function getPerformance(score: number) {
  if (score >= 85) {
    return {
      label: "Excellent",
      message: "Excellent work! Keep refining your interview skills.",
    };
  }

  if (score >= 70) {
    return {
      label: "Good",
      message: "Good effort! A few improvements can make your answer stronger.",
    };
  }

  if (score >= 50) {
    return {
      label: "Getting there",
      message: "You're making progress. Focus on the feedback below.",
    };
  }

  return {
    label: "Needs practice",
    message: "Use the feedback below to build a stronger answer.",
  };
}

function readScopedHistory(scope: string): Attempt[] {
  try {
    const stored = localStorage.getItem(
      scopedStorageKey("learnos_interview_history", scope)
    );
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // LocalStorage access or parse error fallback
  }
  return [];
}

function readScopedSyllabusCompleted(scope: string): number {
  try {
    const stored = localStorage.getItem(
      scopedStorageKey("learnos_syllabus_data", scope)
    );
    if (stored) {
      const subjects = JSON.parse(stored);
      let count = 0;
      subjects.forEach((s: any) =>
        s.units?.forEach((u: any) =>
          u.topics?.forEach((t: any) => {
            if (t.status === "completed") count += 1;
          })
        )
      );
      return count;
    }
  } catch {
    // Storage fallback
  }
  return 0;
}

function readAchievementSummary() {
  const snap = getLearningStatsSnapshot();
  return {
    unlockedCount: snap.unlockedCount,
    level: snap.currentLevel.level,
    levelTitle: snap.currentLevel.title,
    studySeconds: snap.studySeconds,
  };
}

function App() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("learnos-theme");
      const isDark = saved
        ? saved === "dark"
        : window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return isDark;
    } catch {
      document.documentElement.classList.add("dark");
      return true;
    }
  });

  const [waveActive, setWaveActive] = useState(false);
  const [waveOrigin, setWaveOrigin] = useState<{ x: number; y: number } | null>(null);
  const [pendingDark, setPendingDark] = useState(dark);

  const handleToggleTheme = (e?: React.MouseEvent) => {
    if (e && typeof e.clientX === "number" && typeof e.clientY === "number") {
      setWaveOrigin({ x: e.clientX, y: e.clientY });
    } else {
      setWaveOrigin(null);
    }
    const nextDark = !dark;
    setPendingDark(nextDark);
    setWaveActive(true);
    // Switch the underlying DOM theme while the wave is expanding and submerging the screen
    window.setTimeout(() => {
      setDark(nextDark);
    }, 240);
  };

  const { user, loading: authLoading } = useAuth();
  const accountScope = user?.id || "guest";
  const syncedScopeRef = useRef<string>(accountScope);
  const authHydratedRef = useRef(false);
  const prevUserIdRef = useRef<string | null>(null);

  const [introOpen, setIntroOpen] = useState(false);
  const [introFreshAccount, setIntroFreshAccount] = useState(false);

  const [page, setPage] = useState<Page>("Landing");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dailyDateKey, setDailyDateKey] = useState(() => getLocalDateKey());
  const [quoteOffset, setQuoteOffset] = useState(0);

  useEffect(() => {
    const syncDailyQuote = () => {
      const todayKey = getLocalDateKey();
      setDailyDateKey((prev) => {
        if (prev !== todayKey) {
          setQuoteOffset(0);
          return todayKey;
        }
        return prev;
      });
    };

    const intervalId = window.setInterval(syncDailyQuote, 60_000);
    document.addEventListener("visibilitychange", syncDailyQuote);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", syncDailyQuote);
    };
  }, []);

  const dailyQuote = getDailyQuote(
    quoteOffset,
    new Date(`${dailyDateKey}T12:00:00`)
  );

  const [interviewType, setInterviewType] =
    useState<InterviewType>("HR Interview");
  const [role, setRole] = useState("Software Engineer");
  const [level, setLevel] = useState("Fresher");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] =
    useState<InterviewEvaluationResponse | null>(null);
  const [history, setHistory] = useState<Attempt[]>(() =>
    readScopedHistory(getActiveUserId())
  );

  const [syllabusCompletedCount, setSyllabusCompletedCount] = useState<number>(
    () => readScopedSyllabusCompleted(getActiveUserId())
  );

  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [error, setError] = useState("");

  const [agentActivated, setAgentActivated] = useState(false);
  const [orbOpening, setOrbOpening] = useState(false);
  const [answerReady, setAnswerReady] = useState(false);
  const interviewStageRef = useRef<HTMLDivElement | null>(null);

  // Interview Voice States (English, Hindi, Hinglish)
  const [interviewLanguage, setInterviewLanguage] = useState<"english" | "hindi" | "hinglish">("english");
  const [autoSpeakQuestion, setAutoSpeakQuestion] = useState(false);
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  const [isSpeakingModelAnswer, setIsSpeakingModelAnswer] = useState(false);
  const [isSpeakingFeedback, setIsSpeakingFeedback] = useState(false);
  const [isRecordingAnswer, setIsRecordingAnswer] = useState(false);
  const [interimVoiceAnswer, setInterimVoiceAnswer] = useState("");

  const getInterviewVoiceLang = (): "en-IN" | "en-US" | "hi-IN" => {
    return interviewLanguage === "hindi" ? "hi-IN" : "en-IN";
  };

  const logo = dark
    ? "/images/learnos-logo.png"
    : "/images/learnos-logo-light.png";

  useEffect(() => {
    try {
      localStorage.setItem("learnos-theme", dark ? "dark" : "light");
    } catch {
      // Theme persistence is optional.
    }
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  // Reset workspace state cleanly whenever active account changes & show flagship intro on login
  useEffect(() => {
    if (authLoading) return;

    const currentId = user?.id || null;
    const isInitialHydration = !authHydratedRef.current;
    const accountChanged = prevUserIdRef.current !== currentId;
    authHydratedRef.current = true;

    let isFresh = false;
    if (currentId) {
      isFresh = ensureFreshAccountInitialized(currentId);
    }

    if (accountChanged || isInitialHydration) {
      syncedScopeRef.current = accountScope;
      setHistory(readScopedHistory(accountScope));
      setSyllabusCompletedCount(readScopedSyllabusCompleted(accountScope));
      setQuestion("");
      setAnswer("");
      setResult(null);
      setError("");
      setAgentActivated(false);
      setAnswerReady(false);
      setAchievementSummary(readAchievementSummary());
    }

    if (currentId) {
      const firstTimeSeen = !hasSeenFlagshipIntro(currentId);
      const loggedInDuringSession = !isInitialHydration && accountChanged;

      if (
        isFresh ||
        firstTimeSeen ||
        (loggedInDuringSession && !isIntroSkippedOnLogin(currentId))
      ) {
        setIntroFreshAccount(isFresh || firstTimeSeen);
        setIntroOpen(true);
        markFlagshipIntroSeen(currentId);
      }
    } else {
      setIntroOpen(false);
    }

    prevUserIdRef.current = currentId;
  }, [authLoading, user?.id, accountScope]);

  useEffect(() => {
    if (syncedScopeRef.current !== accountScope) return;
    try {
      localStorage.setItem(
        scopedStorageKey("learnos_interview_history", accountScope),
        JSON.stringify(history)
      );
    } catch {
      // Storage quota or restriction fallback
    }
  }, [history, accountScope]);

  const [achievementSummary, setAchievementSummary] = useState(() =>
    readAchievementSummary()
  );

  // Track active study time every 15 seconds while the user is actively viewing LearnOS
  useEffect(() => {
    const refreshAchievements = () => {
      setAchievementSummary(readAchievementSummary());
    };

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible" && page !== "Landing") {
        recordActiveStudySeconds(15);
        refreshAchievements();
      }
    }, 15000);

    return () => window.clearInterval(interval);
  }, [page]);

  useEffect(() => {
    setMobileOpen(false);
    // Refresh syllabus & achievement counts when switching pages
    setSyllabusCompletedCount(readScopedSyllabusCompleted(accountScope));
    setAchievementSummary(readAchievementSummary());
  }, [page, history, accountScope]);

  useEffect(() => {
    if (!orbOpening) return;

    const timer = window.setTimeout(() => setOrbOpening(false), 1100);
    return () => window.clearTimeout(timer);
  }, [orbOpening]);

  const averageScore = history.length
    ? Math.round(
        history.reduce((total, attempt) => total + attempt.score, 0) /
          history.length
      )
    : 0;

  const bestScore = history.length
    ? Math.max(...history.map((attempt) => attempt.score))
    : 0;

  function navigateTo(nextPage: Page) {
    setPage(nextPage);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetPractice() {
    stopSpeaking();
    stopListening();
    setIsSpeakingQuestion(false);
    setIsSpeakingModelAnswer(false);
    setIsSpeakingFeedback(false);
    setIsRecordingAnswer(false);
    setInterimVoiceAnswer("");
    setQuestion("");
    setAnswer("");
    setResult(null);
    setError("");
    setAnswerReady(false);
  }

  function handleSkipVoiceAndAnswer() {
    stopSpeaking();
    setIsSpeakingQuestion(false);
    setAnswerReady(true);
  }

  function handleToggleSpeakQuestion() {
    if (isSpeakingQuestion) {
      handleSkipVoiceAndAnswer();
      return;
    }
    if (!question) return;
    stopSpeaking();
    setIsSpeakingQuestion(true);
    setIsSpeakingModelAnswer(false);
    setIsSpeakingFeedback(false);
    speakText(question, {
      lang: getInterviewVoiceLang(),
      rate: 1.0,
      onEnd: () => {
        setIsSpeakingQuestion(false);
        setAnswerReady(true);
      },
      onError: () => {
        setIsSpeakingQuestion(false);
        setAnswerReady(true);
      },
    });
  }

  function handleToggleSpeakModelAnswer() {
    if (isSpeakingModelAnswer) {
      stopSpeaking();
      setIsSpeakingModelAnswer(false);
      return;
    }
    if (!result?.model_answer) return;
    stopSpeaking();
    setIsSpeakingModelAnswer(true);
    setIsSpeakingQuestion(false);
    setIsSpeakingFeedback(false);
    speakText(result.model_answer, {
      lang: getInterviewVoiceLang(),
      rate: 1.0,
      onEnd: () => setIsSpeakingModelAnswer(false),
      onError: () => setIsSpeakingModelAnswer(false),
    });
  }

  function handleToggleSpeakFeedback() {
    if (isSpeakingFeedback) {
      stopSpeaking();
      setIsSpeakingFeedback(false);
      return;
    }
    if (!result) return;
    stopSpeaking();
    setIsSpeakingFeedback(true);
    setIsSpeakingQuestion(false);
    setIsSpeakingModelAnswer(false);

    const feedbackText =
      interviewLanguage === "hindi"
        ? `आपका इंटरव्यू स्कोर 100 में से ${result.score} है। मुख्य ताकतें: ${result.strengths.slice(0, 2).join("। ")}। सुधार के बिंदु: ${result.improvements.slice(0, 2).join("। ")}`
        : `Your overall interview score is ${result.score} out of 100. Key strengths: ${result.strengths.slice(0, 2).join(". ")}. Key areas for improvement: ${result.improvements.slice(0, 2).join(". ")}`;

    speakText(feedbackText, {
      lang: getInterviewVoiceLang(),
      rate: 1.0,
      onEnd: () => setIsSpeakingFeedback(false),
      onError: () => setIsSpeakingFeedback(false),
    });
  }

  function handleToggleRecordAnswer() {
    if (isRecordingAnswer) {
      stopListening();
      setIsRecordingAnswer(false);
      setInterimVoiceAnswer("");
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      alert("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }
    stopSpeaking();
    setIsSpeakingQuestion(false);
    setIsSpeakingModelAnswer(false);
    setIsSpeakingFeedback(false);
    setIsRecordingAnswer(true);
    setInterimVoiceAnswer("");
    setError("");

    startListening({
      lang: getInterviewVoiceLang(),
      continuous: true,
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          setAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setInterimVoiceAnswer("");
        } else {
          setInterimVoiceAnswer(transcript);
        }
      },
      onError: (err) => {
        setError(err);
        setIsRecordingAnswer(false);
        setInterimVoiceAnswer("");
      },
      onEnd: () => {
        setIsRecordingAnswer(false);
        setInterimVoiceAnswer("");
      },
    });
  }

  async function startInterview() {
    if (loadingQuestion || loadingEvaluation) return;

    unlockAudioPlayback();
    setAgentActivated(true);
    resetPractice();
    setLoadingQuestion(true);

    window.setTimeout(() => {
      interviewStageRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);

    try {
      const response = await generateInterviewQuestion({
        interview_type: interviewType,
        role: role.trim() || "Software Engineer",
        experience_level: level,
        language: interviewLanguage,
      });
      setQuestion(response.question);

      if (autoSpeakQuestion) {
        setAnswerReady(false);
        setIsSpeakingQuestion(true);
        speakText(response.question, {
          lang: getInterviewVoiceLang(),
          rate: 1.0,
          onEnd: () => {
            setIsSpeakingQuestion(false);
            setAnswerReady(true);
          },
          onError: () => {
            setIsSpeakingQuestion(false);
            setAnswerReady(true);
          },
        });
      } else {
        setAnswerReady(true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate an interview question."
      );
    } finally {
      setLoadingQuestion(false);
    }
  }

  function activateInterviewAgent() {
    if (orbOpening || loadingQuestion || loadingEvaluation) return;

    unlockAudioPlayback();
    setOrbOpening(true);

    window.setTimeout(() => {
      setAgentActivated(true);
    }, 850);
  }

  async function evaluateAnswer() {
    if (!question || !answer.trim()) {
      setError("Please enter your answer first.");
      return;
    }

    if (isRecordingAnswer) {
      stopListening();
      setIsRecordingAnswer(false);
      setInterimVoiceAnswer("");
    }
    stopSpeaking();

    setLoadingEvaluation(true);
    setError("");
    setResult(null);

    try {
      const evaluation = await evaluateInterviewAnswer({
        question,
        answer: answer.trim(),
        role: role.trim() || "Software Engineer",
        experience_level: level,
        language: interviewLanguage,
      });

      setResult(evaluation);
      setHistory((previous) => [
        {
          id: Date.now(),
          type: interviewType,
          role: role.trim() || "Software Engineer",
          score: evaluation.score,
          date: new Date().toLocaleDateString(),
        },
        ...previous,
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not evaluate your answer."
      );
    } finally {
      setLoadingEvaluation(false);
    }
  }

  function selectInterview(type: InterviewType) {
    setInterviewType(type);
    resetPractice();
  }


  function renderInterviewBrain() {
    const heroClasses = [
      "interview-hero",
      "ai-hero",
      agentActivated ? "ai-hero-activated" : "",
      orbOpening ? "ai-orb-opening" : "",
      loadingQuestion || loadingEvaluation ? "agent-thinking" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={heroClasses}>
        <div className="interview-hero-copy">
          <span className="interview-badge">
            <Sparkles size={15} />
            YOUR PERSONAL GEMINI AI AGENT
          </span>
          <h2>Your AI mind. Your next breakthrough.</h2>
          <p>
            Meet your personal interview coach. Practise smarter, discover
            your strengths, and grow with every answer.
          </p>
        </div>

        <div className="ai-orb-stage">
          <div className="ai-energy-field" aria-hidden="true" />

          <div className="ai-orb-rings" aria-hidden="true">
            <span className="ai-ring ai-ring-one" />
            <span className="ai-ring ai-ring-two" />
            <span className="ai-ring ai-ring-three" />
            <span className="ai-ring ai-ring-four" />
          </div>

          <div className="ai-thought-clouds" aria-hidden="true">
            {thoughts.map((thought, index) => {
              const thoughtNames = [
                "one",
                "two",
                "three",
                "four",
                "five",
                "six",
                "seven",
                "eight",
              ];

              return (
                <div
                  className={`ai-thought thought-${thoughtNames[index]}`}
                  key={thought}
                >
                  <span className="thought-dot" />
                  <span>{thought}</span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="ai-brain-button"
            onClick={activateInterviewAgent}
            disabled={orbOpening || loadingQuestion || loadingEvaluation}
            aria-label="Activate your AI interview coach"
            title={
              loadingQuestion || loadingEvaluation
                ? "Your AI coach is thinking..."
                : agentActivated
                  ? "Configure your interview details below"
                  : "Click the sphere to begin"
            }
          >
            <span className="ai-brain-aura" aria-hidden="true" />
            <span className="ai-brain-core">
              <NeonSphereOrb
                thinking={loadingQuestion || loadingEvaluation}
                awakening={orbOpening}
                speaking={isSpeakingQuestion}
                active={agentActivated}
              />
            </span>
            <span className="ai-brain-pulse" aria-hidden="true" />
            <span className="ai-opening-burst" aria-hidden="true" />
            <span
              className="ai-opening-burst ai-opening-burst-two"
              aria-hidden="true"
            />
          </button>

          <div className="ai-orb-caption" aria-live="polite">
            <span className="ai-status-dot" />
            <span>
              {orbOpening
                ? "AWAKENING YOUR AI AGENT"
                : loadingQuestion
                  ? "GENERATING YOUR QUESTION"
                  : loadingEvaluation
                    ? "ANALYSING YOUR ANSWER"
                    : agentActivated
                      ? "SELECT YOUR DETAILS BELOW & START"
                      : "CLICK THE SPHERE TO BEGIN"}
            </span>
          </div>
        </div>

        <div className="ai-hero-footer">
          <span>
            <CheckCircle size={15} />
            Personalised interview practice
          </span>
          <span>
            <Sparkles size={15} />
            Powered by Gemini
          </span>
        </div>
      </div>
    );
  }

  function renderInterviewResults() {
    if (!result) return null;

    const score = Math.max(0, Math.min(100, Number(result.score) || 0));
    const performance = getPerformance(score);

    const metrics = [
      ["Relevance", result.relevance],
      ["Accuracy", result.accuracy],
      ["Communication", result.communication],
      ["Completeness", result.completeness],
    ] as const;

    const feedback = [
      {
        title: "Your strengths",
        icon: CheckCircle,
        items: result.strengths,
        empty: "Keep practising to identify your strengths.",
      },
      {
        title: "Areas to improve",
        icon: Target,
        items: result.improvements,
        empty: "No additional improvements were provided.",
      },
    ];

    return (
      <section className="evaluation-results">
        <div className="evaluation-header">
          <div>
            <span className="interview-tag">AI EVALUATION ({interviewLanguage.toUpperCase()})</span>
            <h3>Your results</h3>
            <p className="muted">{performance.message}</p>
            <button
              type="button"
              className={`voice-action-btn ${isSpeakingFeedback ? "speaking" : ""}`}
              onClick={handleToggleSpeakFeedback}
              title="Listen to AI feedback analysis read aloud in English or Hindi"
              style={{ marginTop: "10px" }}
            >
              {isSpeakingFeedback ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{isSpeakingFeedback ? "Stop voice" : "Listen AI feedback"}</span>
            </button>
          </div>
          <div
            className="score-gauge"
            style={{
              background: `conic-gradient(#83caff ${score * 3.6}deg, var(--surface-hover) 0deg)`,
            }}
            role="img"
            aria-label={`Score ${score} out of 100`}
          >
            <div className="score-gauge-inner">
              <strong>{score}</strong>
              <span>/100</span>
            </div>
          </div>
        </div>

        <div className="performance-label">
          <Trophy size={18} />
          <strong>{performance.label}</strong>
        </div>

        <div className="evaluation-metrics">
          {metrics.map(([label, value]) => {
            const safeValue = Math.max(0, Math.min(100, Number(value) || 0));

            return (
              <div className="evaluation-metric" key={label}>
                <div className="evaluation-metric-heading">
                  <span>{label}</span>
                  <strong>{safeValue}/100</strong>
                </div>
                <div className="progress">
                  <span style={{ width: `${safeValue}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="evaluation-feedback-grid">
          {feedback.map(({ title, icon: Icon, items, empty }) => (
            <div className="evaluation-feedback-card" key={title}>
              <div className="evaluation-card-title">
                <Icon size={19} />
                <h4>{title}</h4>
              </div>
              {items?.length ? (
                <ul>
                  {items.map((item, index) => (
                    <li key={`${title}-${index}`}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{empty}</p>
              )}
            </div>
          ))}
        </div>

        <div className="model-answer-card">
          <div className="evaluation-card-title">
            <Lightbulb size={20} />
            <h4>Example answer</h4>
          </div>
          <div className="model-answer-actions">
            <button
              className="primary-button"
              onClick={() => {
                setAnswer(result.model_answer);
                setResult(null);
                setError("");
              }}
            >
              Use this answer
            </button>
            <button
              type="button"
              className={`voice-action-btn ${isSpeakingModelAnswer ? "speaking" : ""}`}
              onClick={handleToggleSpeakModelAnswer}
              title="Listen to model answer read aloud in English or Hindi"
            >
              {isSpeakingModelAnswer ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{isSpeakingModelAnswer ? "Stop voice" : "Listen model answer"}</span>
            </button>
          </div>
        </div>

        <div className="practice-actions-row">
          <button
            className="primary-button"
            onClick={resetPractice}
          >
            <RotateCcw size={16} />
            Practise again
          </button>
          <button
            className="primary-button"
            onClick={startInterview}
            disabled={loadingQuestion}
          >
            <Play size={16} />
            {loadingQuestion ? "Generating..." : "Next question"}
          </button>
        </div>
      </section>
    );
  }

  function renderInterviewPage() {
    const interviewInSession = loadingQuestion || Boolean(question);

    return (
      <section className="page-content interview-page" ref={interviewStageRef}>
        <p className="eyebrow">
          <Mic size={15} />
          YOUR PERSONAL AI INTERVIEW COACH
        </p>

        <h1 className="interview-title-typewriter">
          <span>Interview</span>
          <span className="accent">IQ.</span>
        </h1>

        <p className="muted">
          Practise interview questions and receive personalised feedback to
          help you communicate with confidence.
        </p>

        {!interviewInSession && renderInterviewBrain()}

        {/* Active Live Interview Stage: Re-appears the rotating neon sphere as the voice interviewer */}
        {interviewInSession && (
          <section className="sphere-interview-stage">
            <div className="sphere-stage-topbar">
              <div className="sphere-stage-meta">
                <span className="sphere-session-pill">{interviewType}</span>
                <span className="sphere-session-tag">
                  {role.trim() || "Software Engineer"} • {level}
                </span>
                <span className="sphere-session-lang">
                  {interviewLanguage === "hindi"
                    ? "हिन्दी"
                    : interviewLanguage === "hinglish"
                      ? "Hinglish"
                      : "English"}
                </span>
              </div>

              <button
                type="button"
                className="sphere-change-setup-btn"
                onClick={resetPractice}
                disabled={loadingQuestion || loadingEvaluation}
              >
                <RotateCcw size={13} />
                <span>Change role / setup</span>
              </button>
            </div>

            <div className="sphere-interviewer-center">
              <div
                className={`sphere-voice-emitter ${
                  isSpeakingQuestion ? "is-speaking" : ""
                } ${loadingQuestion || loadingEvaluation ? "is-thinking" : ""}`}
              >
                <NeonSphereOrb
                  speaking={isSpeakingQuestion}
                  thinking={loadingQuestion || loadingEvaluation}
                  active
                  compact
                />
              </div>

              <div className="sphere-voice-status" aria-live="polite">
                <span
                  className={`sphere-live-dot ${
                    isSpeakingQuestion ? "speaking" : ""
                  }`}
                />
                <span>
                  {loadingQuestion
                    ? "NEURAL SPHERE PREPARING YOUR QUESTION..."
                    : isSpeakingQuestion
                      ? "AI INTERVIEWER SPEAKING FROM SPHERE..."
                      : loadingEvaluation
                        ? "ANALYSING YOUR RESPONSE..."
                        : "YOUR TURN — ANSWER BELOW"}
                </span>
              </div>

              {/* Luminous conduit connecting the sphere down to the prompted question */}
              <div
                className={`sphere-voice-conduit ${
                  isSpeakingQuestion ? "is-speaking" : ""
                }`}
                aria-hidden="true"
              />
            </div>

            {loadingQuestion && !question && (
              <div className="sphere-question-prompt is-loading">
                <div className="sphere-loading-shimmer" />
                <p>Calibrating an interview prompt for {role.trim() || "your role"}...</p>
              </div>
            )}

            {question && (
              <div className="sphere-question-prompt">
                <div className="question-card-heading">
                  <div className="question-heading-left">
                    <Sparkles size={17} />
                    <strong>Question from InterviewIQ Sphere</strong>
                  </div>
                  <button
                    type="button"
                    className={`voice-action-btn ${
                      isSpeakingQuestion ? "speaking" : ""
                    }`}
                    onClick={handleToggleSpeakQuestion}
                    title="Listen to question read aloud from the sphere"
                  >
                    {isSpeakingQuestion ? (
                      <VolumeX size={14} />
                    ) : (
                      <Volume2 size={14} />
                    )}
                    <span>
                      {isSpeakingQuestion ? "Stop voice" : "Replay voice"}
                    </span>
                  </button>
                </div>

                <p className="sphere-question-text">{question}</p>

                {/* Wait indicator while AI finishes speaking before revealing answer section */}
                {!answerReady && (
                  <div className="sphere-listening-gate">
                    <div className="sphere-listening-eq" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="sphere-listening-copy">
                      <strong>Listen to your AI interviewer</strong>
                      <span>
                        Your answer box will appear automatically once the question finishes speaking.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="sphere-skip-voice-btn"
                      onClick={handleSkipVoiceAndAnswer}
                    >
                      Answer now
                    </button>
                  </div>
                )}

                {/* Answer section fades/slides in after the AI finishes speaking */}
                {answerReady && (
                  <div className="sphere-answer-reveal">
                    <div className="answer-header-row">
                      <label
                        className="interview-label"
                        htmlFor="answer"
                        style={{ margin: 0 }}
                      >
                        Your answer
                      </label>
                      <div className="voice-answer-controls">
                        <button
                          type="button"
                          className={`mic-answer-btn ${
                            isRecordingAnswer ? "recording" : ""
                          }`}
                          onClick={handleToggleRecordAnswer}
                          title={
                            isRecordingAnswer
                              ? "Stop speaking"
                              : "Speak your answer using microphone"
                          }
                        >
                          {isRecordingAnswer ? (
                            <MicOff size={14} />
                          ) : (
                            <Mic size={14} />
                          )}
                          <span>
                            {isRecordingAnswer
                              ? "Done Speaking"
                              : `Voice Answer (${
                                  interviewLanguage === "hindi"
                                    ? "हिन्दी"
                                    : "English"
                                })`}
                          </span>
                        </button>
                      </div>
                    </div>

                    {isRecordingAnswer && (
                      <div className="voice-interview-active-banner">
                        <div className="rec-pulse-ring">
                          <span className="rec-dot" />
                        </div>
                        <div className="voice-transcribing-info">
                          <strong>
                            Listening in{" "}
                            {interviewLanguage === "hindi"
                              ? "Hindi (हिन्दी)"
                              : "English / Hinglish"}
                            ...
                          </strong>
                          <p className="interim-voice-text">
                            {interimVoiceAnswer
                              ? `"${interimVoiceAnswer}"`
                              : "Speak into your microphone..."}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="done-speaking-btn"
                          onClick={handleToggleRecordAnswer}
                        >
                          Done speaking
                        </button>
                      </div>
                    )}

                    <textarea
                      id="answer"
                      className="text-input answer-input"
                      rows={5}
                      value={answer}
                      onChange={(event) => {
                        setAnswer(event.target.value);
                        setResult(null);
                        setError("");
                      }}
                      placeholder={
                        interviewLanguage === "hindi"
                          ? "अपना उत्तर यहाँ टाइप करें या 'Voice Answer' बटन दबाकर बोलें..."
                          : interviewLanguage === "hinglish"
                            ? "Apna answer yahan likhein ya 'Voice Answer' button se bolein..."
                            : "Type your answer here or click 'Voice Answer' to speak using your microphone..."
                      }
                      disabled={loadingEvaluation}
                    />

                    <div className="sphere-answer-actions">
                      <button
                        className="primary-button"
                        onClick={evaluateAnswer}
                        disabled={!answer.trim() || loadingEvaluation}
                      >
                        <Sparkles size={16} />
                        {loadingEvaluation
                          ? "Evaluating your answer..."
                          : "Evaluate my answer"}
                      </button>
                    </div>

                    {renderInterviewResults()}
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="interview-feedback" role="alert">
                <X size={20} />
                <div>
                  <strong>Something went wrong</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {agentActivated && !interviewInSession && (
          <div className="ai-unlocked-content">
            <div className="practice-summary">
              {[
                {
                  label: "Attempts completed",
                  value: String(history.length),
                  icon: TrendingUp,
                },
                {
                  label: "Average score",
                  value: history.length ? `${averageScore}/100` : "—",
                  icon: Target,
                },
                {
                  label: "Best score",
                  value: history.length ? `${bestScore}/100` : "—",
                  icon: Trophy,
                },
              ].map(({ label, value, icon: Icon }) => (
                <article className="panel practice-stat" key={label}>
                  <Icon size={22} />
                  <span>{label}</span>
                  <strong>{value}</strong>
                </article>
              ))}
            </div>

            <h3 className="interview-section-title">Choose your interview</h3>

            <div className="interview-options">
              {interviewTypes.map((type) => {
                const Icon =
                  type === "HR Interview"
                    ? Users
                    : type === "Technical Interview"
                      ? Code2
                      : MessageSquare;

                const description =
                  type === "HR Interview"
                    ? "Practise introductions and behavioural questions."
                    : type === "Technical Interview"
                      ? "Test technical knowledge and problem-solving."
                      : "Simulate an interview and review your answers.";

                return (
                  <article
                    className={`panel interview-option ${
                      interviewType === type ? "interview-option-selected" : ""
                    }`}
                    key={type}
                  >
                    <div className="interview-option-icon purple">
                      <Icon size={22} />
                    </div>
                    <h3>{type}</h3>
                    <p className="muted">{description}</p>
                    <button
                      className="primary-button"
                      onClick={() => selectInterview(type)}
                    >
                      {interviewType === type ? "Selected" : "Choose"}
                    </button>
                  </article>
                );
              })}
            </div>

            <section className="panel interview-practice">
              <div className="practice-room-top">
                <div>
                  <h3>Your practice room</h3>
                  <p className="muted">{interviewType}</p>
                </div>

                {/* Interview Language Selector */}
                <div className="interview-lang-selector-card">
                  <div className="interview-lang-label-row">
                    <Languages size={15} />
                    <span>Language:</span>
                  </div>
                  <div className="interview-lang-buttons">
                    <button
                      type="button"
                      className={`lang-pill-btn ${interviewLanguage === "english" ? "active" : ""}`}
                      onClick={() => setInterviewLanguage("english")}
                      title="Practice interview in English"
                    >
                      🇬🇧 English
                    </button>
                    <button
                      type="button"
                      className={`lang-pill-btn ${interviewLanguage === "hindi" ? "active" : ""}`}
                      onClick={() => setInterviewLanguage("hindi")}
                      title="हिन्दी में इंटरव्यू का अभ्यास करें"
                    >
                      🇮🇳 हिन्दी
                    </button>
                    <button
                      type="button"
                      className={`lang-pill-btn ${interviewLanguage === "hinglish" ? "active" : ""}`}
                      onClick={() => setInterviewLanguage("hinglish")}
                      title="Practice in conversational Hinglish"
                    >
                      🇮🇳 Hinglish
                    </button>
                  </div>
                </div>
              </div>

              <div className="practice-voice-row">
                <label className="voice-autospeak-toggle">
                  <input
                    type="checkbox"
                    checked={autoSpeakQuestion}
                    onChange={(e) => setAutoSpeakQuestion(e.target.checked)}
                  />
                  <span>Auto-read question aloud with interviewer's voice</span>
                </label>
              </div>

              <label className="interview-label" htmlFor="role">
                Target job role
              </label>
              <input
                id="role"
                className="text-input"
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="e.g. Junior Software Engineer"
              />

              <label className="interview-label" htmlFor="level">
                Experience level
              </label>
              <select
                id="level"
                className="text-input"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
              >
                <option value="Fresher">Fresher / Student</option>
                <option value="Entry-level">Entry level</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Experienced">Experienced</option>
              </select>

              <button
                className="primary-button interview-start"
                onClick={startInterview}
                disabled={loadingQuestion || loadingEvaluation}
              >
                <Play size={16} />
                {loadingQuestion
                  ? "Generating question..."
                  : `Start interview (${interviewLanguage === "hindi" ? "हिन्दी" : interviewLanguage === "hinglish" ? "Hinglish" : "English"})`}
              </button>

              {error && (
                <div className="interview-feedback" role="alert">
                  <X size={20} />
                  <div>
                    <strong>Something went wrong</strong>
                    <p>{error}</p>
                  </div>
                </div>
              )}
            </section>

            {history.length > 0 && (
              <section className="panel interview-history">
                <div className="section-heading">
                  <div>
                    <h3>Recent interview attempts</h3>
                    <p className="muted">
                      Your scores saved in this browser session.
                    </p>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <button
                      type="button"
                      className="clear-history-btn"
                      onClick={() => {
                        if (window.confirm("Clear all interview history?")) {
                          setHistory([]);
                        }
                      }}
                    >
                      Clear history
                    </button>
                    <Clock size={21} />
                  </div>
                </div>
                {history.map((attempt) => (
                  <div className="history-row" key={attempt.id}>
                    <div className="history-icon">
                      <Mic size={19} />
                    </div>
                    <div className="history-details">
                      <strong>{attempt.type}</strong>
                      <span>{attempt.role}</span>
                      <small>{attempt.date}</small>
                    </div>
                    <strong className="history-score">
                      {attempt.score}/100
                    </strong>
                  </div>
                ))}
              </section>
            )}

            <div className="interview-tip">
              <Lightbulb size={20} />
              <div>
                <strong>Interview tip</strong>
                <p>
                  Use real examples and explain what you did, why you did it,
                  and what you learned from the experience.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  const handleCloseIntro = (targetPage?: IntroTargetPage) => {
    setIntroOpen(false);
    if (targetPage) {
      navigateTo(targetPage);
    } else if (page === "Landing" && user) {
      navigateTo("Overview");
    }
  };

  const sharedGlobalOverlays = (
    <>
      <WaveThemeTransition
        active={waveActive}
        toDark={pendingDark}
        origin={waveOrigin}
        onComplete={() => setWaveActive(false)}
      />
      <AuthModal />
      {user && (
        <FlagshipIntroModal
          open={introOpen}
          userId={user.id}
          userName={user.name}
          isFreshAccount={introFreshAccount}
          onClose={handleCloseIntro}
        />
      )}
    </>
  );

  if (page === "Landing") {
    return (
      <>
        <LandingPage
          dark={dark}
          onToggleTheme={handleToggleTheme}
          onNavigate={(next) => navigateTo(next)}
        />
        {sharedGlobalOverlays}
      </>
    );
  }

  return (
    <div className={`app ${dark ? "dark" : ""} ${collapsed ? "sidebar-collapsed" : ""}`}>
      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`sidebar ${mobileOpen ? "mobile-open" : ""} ${
          collapsed ? "sidebar-icon-only" : ""
        }`}
      >
        <button
          className="brand brand-button"
          onClick={() => navigateTo("Landing")}
          aria-label="LearnOS landing page"
          title="Back to Landing Page"
        >
          <span className="brand-logo">
            <img src={logo} alt="" />
          </span>
          <span className="brand-name">
            Learn<span className="accent">OS</span>
          </span>
        </button>

        <div className="workspace-switcher">
          <div className="workspace-avatar">
            <GraduationCap size={19} />
          </div>
          <div className="workspace-info">
            <strong>LearnOS Workspace</strong>
            <small>Personal learning</small>
          </div>
          <ArrowUpRight size={15} className="workspace-arrow" />
        </div>

        <p className="nav-caption">WORKSPACE</p>
        <nav className="navigation" aria-label="Workspace navigation">
          {pages.slice(0, 4).map(({ name, icon: Icon }) => (
            <button
              key={name}
              data-tab={name}
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => navigateTo(name)}
              title={collapsed ? name : undefined}
              aria-label={name}
              aria-current={page === name ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{name}</span>
              {name === "InterviewIQ" && history.length > 0 && (
                <span className="nav-badge">{history.length}</span>
              )}
            </button>
          ))}
        </nav>

        <p className="nav-caption personal-caption">PERSONAL</p>
        <nav className="navigation" aria-label="Personal navigation">
          {pages.slice(4).map(({ name, icon: Icon }) => (
            <button
              key={name}
              data-tab={name}
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => navigateTo(name)}
              title={collapsed ? name : undefined}
              aria-label={name}
              aria-current={page === name ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{name}</span>
              {name === "Achievements" && achievementSummary.unlockedCount > 0 && (
                <span className="nav-badge">{achievementSummary.unlockedCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-card-top">
              <span className="streak-label">
                <Sparkles size={11} />
                DAILY SPARK
              </span>
              <div className="streak-card-meta">
                <span className="streak-tag">{dailyQuote.tag}</span>
                <button
                  type="button"
                  className="streak-refresh-btn"
                  onClick={() => setQuoteOffset((prev) => prev + 1)}
                  title="Shuffle quote"
                  aria-label="Show another daily quote"
                >
                  <RotateCcw size={11} />
                </button>
              </div>
            </div>
            <h3>{dailyQuote.title}</h3>
            <p>{dailyQuote.body}</p>
            <button
              type="button"
              className="streak-link"
              onClick={() => navigateTo("My Syllabus")}
            >
              <span>Explore your studies</span>
              <ArrowUpRight size={15} />
            </button>
          </div>

          <UserAccountDropdown
            collapsed={collapsed}
            onOpenFeatureTour={() => {
              setIntroFreshAccount(false);
              setIntroOpen(true);
            }}
          />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button sidebar-toggle"
              onClick={() => {
                if (window.innerWidth <= 800) {
                  setMobileOpen((open) => !open);
                } else {
                  setCollapsed((value) => !value);
                }
              }}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              {mobileOpen ? (
                <Menu size={18} />
              ) : collapsed ? (
                <PanelLeft size={18} />
              ) : (
                <PanelLeftClose size={18} />
              )}
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <span className="breadcrumb-separator">›</span>
              <strong>{page}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className="landing-nav-btn"
              onClick={() => navigateTo("Landing")}
              title="Return to Landing Page"
            >
              <Home size={15} />
              <span>Landing Page</span>
            </button>
            <div className="connection-status">
              <span className="online-indicator" />
              <span>Workspace active</span>
            </div>
            <button
              className="icon-button theme-toggle"
              onClick={(e) => handleToggleTheme(e)}
              aria-label={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={dark ? "Switch to Light Mode (Sun)" : "Switch to Dark Mode (Moon)"}
            >
              {dark ? (
                <Moon size={18} className="theme-icon-animated moon-icon" />
              ) : (
                <Sun size={18} className="theme-icon-animated sun-icon" />
              )}
            </button>
          </div>
        </header>

        <div className="content">
          {page === "Overview" && (
            <div className="page-content">
              <section className="welcome">
                <div>
                  <p className="eyebrow">
                    <span className="online-indicator" />
                    YOUR LEARNING WORKSPACE
                  </p>
                  <h1>Good afternoon, {user?.name ? user.name.split(" ")[0] : "learner"}.</h1>
                  <p className="muted">
                    What would you like to make progress on today?
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => navigateTo("My Syllabus")}
                >
                  <Plus size={17} />
                  Plan a study session
                </button>
              </section>

              <section className="dashboard-grid">
                <article className="hero dashboard-hero">
                  <div className="hero-copy">
                    <span className="hero-label">
                      <BookOpen size={15} />
                      PICK UP WHERE YOU LEFT OFF
                    </span>
                    <h2>Make room for your next breakthrough.</h2>
                    <p>
                      Continue building your knowledge, practise new skills,
                      and turn today's effort into tomorrow's confidence.
                    </p>
                    <button
                      className="primary-button"
                      onClick={() => navigateTo("My Syllabus")}
                    >
                      Explore your syllabus
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                  <div className="hero-footer">
                    <span>
                      <CheckCircle size={16} />
                      Your personal learning workspace
                    </span>
                  </div>
                </article>

                <article className="panel activity-card">
                  <div className="activity-card-heading">
                    <span className="eyebrow">YOUR ACTIVITY</span>
                    <TrendingUp size={18} />
                  </div>
                  <h3>Weekly overview</h3>
                  <div className="activity-summary">
                    <div>
                      <strong>
                        {(achievementSummary.studySeconds / 3600).toFixed(1)}
                      </strong>
                      <span>hrs</span>
                    </div>
                    <p>Active study time tracked</p>
                  </div>
                  <div
                    className="activity-chart"
                    role="img"
                    aria-label="Illustrative study activity for the last seven days"
                  >
                    {activity.map((item, index) => (
                      <div
                        className="activity-bar-column"
                        key={`${item.day}-${index}`}
                      >
                        <div className="activity-bar-track">
                          <div
                            className={`activity-bar ${
                              index === 5 ? "activity-bar-active" : ""
                            }`}
                            style={{ height: `${item.height}%` }}
                          />
                        </div>
                        <span>{item.day}</span>
                      </div>
                    ))}
                  </div>
                  <div className="activity-card-footer">
                    <span>
                      <span className="chart-legend-dot" />
                      Learning activity
                    </span>
                    <span>Last 7 days</span>
                  </div>
                </article>
              </section>

              <section className="stats-grid">
                {[
                  {
                    label: "Topics completed",
                    value: String(syllabusCompletedCount),
                    note: "Tracked in My Syllabus",
                    icon: BookOpen,
                    color: "blue",
                  },
                  {
                    label: "Interview score",
                    value: history.length > 0 ? `${averageScore}%` : "0%",
                    note:
                      history.length > 0
                        ? "Average across sessions"
                        : "Complete an interview to score",
                    icon: Target,
                    color: "green",
                  },
                  {
                    label: "Achievements",
                    value: String(achievementSummary.unlockedCount),
                    note: `Lvl ${achievementSummary.level} • ${achievementSummary.levelTitle}`,
                    icon: Trophy,
                    color: "gold",
                  },
                  {
                    label: "Interview attempts",
                    value: String(history.length),
                    note: "Saved in local practice session",
                    icon: Mic,
                    color: "purple",
                  },
                ].map(({ label, value, note, icon: Icon, color }) => (
                  <article className="stat-card" key={label}>
                    <div className="stat-card-top">
                      <div className={`stat-icon stat-icon-${color}`}>
                        <Icon size={20} />
                      </div>
                      <span>{label}</span>
                    </div>
                    <h2>{value}</h2>
                    <p>{note}</p>
                  </article>
                ))}
              </section>

              <section className="panel continue-section">
                <div>
                  <p className="eyebrow">YOUR NEXT STEP</p>
                  <h3>Ready to build your confidence?</h3>
                  <p className="muted">
                    Practise real interview questions and get structured
                    feedback on your answers.
                  </p>
                </div>
                <button
                  className="primary-button"
                  onClick={() => navigateTo("InterviewIQ")}
                >
                  Open InterviewIQ
                  <ArrowUpRight size={16} />
                </button>
              </section>
            </div>
          )}

          {page === "InterviewIQ" && renderInterviewPage()}

          {page === "My Syllabus" && (
            <SyllabusPage
              key={`syllabus-${accountScope}`}
              onNavigateToTutor={() => navigateTo("AI Tutor")}
              onNavigateToInterview={() => navigateTo("InterviewIQ")}
            />
          )}

          {page === "AI Tutor" && (
            <AITutorPage
              key={`tutor-${accountScope}`}
              initialSubject={role ? `${role} Core` : "Computer Science"}
            />
          )}

          {page === "Career Roadmap" && (
            <CareerRoadmapPage
              key={`roadmap-${accountScope}`}
              onNavigateToInterview={(targetRole) => {
                setRole(targetRole);
                navigateTo("InterviewIQ");
              }}
              onNavigateToSyllabus={() => navigateTo("My Syllabus")}
            />
          )}

          {page === "Achievements" && (
            <AchievementsPage
              key={`achievements-${accountScope}`}
              onNavigateToInterview={() => navigateTo("InterviewIQ")}
              onNavigateToSyllabus={() => navigateTo("My Syllabus")}
            />
          )}

          <footer>
            <span>LearnOS</span>
            <span>Made for curious minds.</span>
            <span>
              <span className="online-indicator" />
              Your learning workspace
            </span>
          </footer>
        </div>
      </main>

      {sharedGlobalOverlays}
    </div>
  );
}

export default App;
