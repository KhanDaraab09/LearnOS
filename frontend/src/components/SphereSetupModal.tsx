import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Code2,
  Languages,
  MessageSquare,
  Play,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { InterviewType } from "../lib/api";
import { speakText, stopSpeaking, unlockAudioPlayback } from "../lib/speech";
import { NeonSphereOrb } from "./NeonSphereOrb";
import { PillToggle } from "./PillToggle";
import "./SphereSetupModal.css";

export type InterviewLanguage = "english" | "hindi" | "hinglish";

export interface SphereInterviewConfig {
  interviewType: InterviewType;
  role: string;
  level: string;
  language: InterviewLanguage;
  autoSpeakQuestion: boolean;
}

interface SphereSetupModalProps {
  open: boolean;
  userName?: string;
  initialConfig: SphereInterviewConfig;
  onClose: () => void;
  onStartInterview: (config: SphereInterviewConfig) => void;
}

const PRESET_CAREER_ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full-Stack Developer",
  "AI / ML Engineer",
  "Data Analyst",
  "Cloud & DevOps Engineer",
  "Product Manager",
];

const EXPERIENCE_LEVELS = [
  {
    value: "Fresher",
    label: "Fresher / Student",
    desc: "Campus placements, internships & core fundamentals",
  },
  {
    value: "Entry-level",
    label: "Entry Level",
    desc: "0–2 years shipping real-world features",
  },
  {
    value: "Intermediate",
    label: "Intermediate",
    desc: "2–5 years owning systems & engineering tradeoffs",
  },
  {
    value: "Experienced",
    label: "Experienced / Senior",
    desc: "Architecture, scale, mentorship & technical leadership",
  },
];

const INTERVIEW_ROUNDS: {
  type: InterviewType;
  title: string;
  desc: string;
  icon: typeof Users;
}[] = [
  {
    type: "HR Interview",
    title: "HR Interview",
    desc: "Introductions, strengths, mindset & culture alignment",
    icon: Users,
  },
  {
    type: "Technical Interview",
    title: "Technical Interview",
    desc: "Coding depth, debugging, architecture & system tradeoffs",
    icon: Code2,
  },
  {
    type: "Mock Interview",
    title: "Mock Interview",
    desc: "Complete realistic simulation mixing behavioural & tech",
    icon: MessageSquare,
  },
];

export function SphereSetupModal({
  open,
  userName,
  initialConfig,
  onClose,
  onStartInterview,
}: SphereSetupModalProps) {
  const [step, setStep] = useState(0);
  const [interviewType, setInterviewType] = useState<InterviewType>(
    initialConfig.interviewType
  );
  const [role, setRole] = useState(initialConfig.role);
  const [level, setLevel] = useState(initialConfig.level);
  const [language, setLanguage] = useState<InterviewLanguage>(
    initialConfig.language
  );
  const [autoSpeakQuestion, setAutoSpeakQuestion] = useState(
    initialConfig.autoSpeakQuestion
  );
  const [voicePrompts, setVoicePrompts] = useState(true);
  const [speakingPrompt, setSpeakingPrompt] = useState(false);

  const wasOpenRef = useRef(false);
  const initialConfigRef = useRef(initialConfig);
  initialConfigRef.current = initialConfig;

  const firstName = userName?.trim().split(/\s+/)[0] || "there";

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      const cfg = initialConfigRef.current;
      setStep(0);
      setInterviewType(cfg.interviewType);
      setRole(cfg.role);
      setLevel(cfg.level);
      setLanguage(cfg.language);
      setAutoSpeakQuestion(cfg.autoSpeakQuestion);
    } else if (!open && wasOpenRef.current) {
      stopSpeaking();
      setSpeakingPrompt(false);
    }
    wasOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const prompts = [
    `Hey ${firstName}! I am your AI interview coach. Which interview round would you like to practise today?`,
    `Nice choice! Which target job role or career path should I tailor this ${interviewType} for?`,
    `Got it, preparing for ${role.trim() || "Software Engineer"}. Are you a fresher or experienced candidate?`,
    `Perfect! Lastly, which language should I speak and evaluate your interview in?`,
  ];

  // Read the current conversational step aloud if voicePrompts is enabled
  useEffect(() => {
    if (!open || !voicePrompts) {
      if (!voicePrompts) {
        stopSpeaking();
        setSpeakingPrompt(false);
      }
      return;
    }

    const line = prompts[step];
    if (!line) return;

    speakText(line, {
      lang: "en-IN",
      rate: 1.04,
      onPlaying: () => setSpeakingPrompt(true),
      onEnd: () => setSpeakingPrompt(false),
      onError: () => setSpeakingPrompt(false),
    });

    return () => {
      stopSpeaking();
      setSpeakingPrompt(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, step, voicePrompts]);

  if (!open) return null;

  const handleClose = () => {
    stopSpeaking();
    setSpeakingPrompt(false);
    onClose();
  };

  const handleLaunch = () => {
    unlockAudioPlayback();
    stopSpeaking();
    setSpeakingPrompt(false);
    onStartInterview({
      interviewType,
      role: role.trim() || "Software Engineer",
      level,
      language,
      autoSpeakQuestion,
    });
  };

  const handleSelectRound = (type: InterviewType) => {
    unlockAudioPlayback();
    setInterviewType(type);
    setStep(1);
  };

  const handleSelectLevel = (val: string) => {
    unlockAudioPlayback();
    setLevel(val);
    setStep(3);
  };

  return (
    <div
      className="sphere-setup-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sphere-setup-prompt"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="sphere-setup-shell">
        <div className="sphere-setup-glow" aria-hidden="true" />
        <div className="sphere-setup-card">
          {/* Top Conversational AI Avatar + Speech Prompt */}
          <div className="sphere-dialog-top">
            <div className="sphere-dialog-agent">
              <div className="sphere-dialog-mini-orb">
                <NeonSphereOrb
                  compact
                  speaking={speakingPrompt}
                  active
                />
              </div>

              <div className="sphere-dialog-bubble">
                <div className="sphere-dialog-meta">
                  <span className="sphere-dialog-badge">
                    <Sparkles size={11} />
                    INTERVIEWIQ AGENT • STEP {step + 1} OF 4
                  </span>
                </div>
                <p id="sphere-setup-prompt" className="sphere-dialog-question">
                  {prompts[step]}
                </p>
              </div>
            </div>

            <div className="sphere-dialog-top-actions">
              <button
                type="button"
                className={`sphere-dialog-icon-btn ${voicePrompts ? "active" : ""}`}
                onClick={() => {
                  unlockAudioPlayback();
                  setVoicePrompts((v) => !v);
                }}
                title={voicePrompts ? "Mute AI voice prompts" : "Unmute AI voice prompts"}
                aria-label={voicePrompts ? "Mute AI voice prompts" : "Unmute AI voice prompts"}
              >
                {voicePrompts ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                type="button"
                className="sphere-dialog-icon-btn"
                onClick={handleClose}
                aria-label="Close setup"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Step 1: Interview Track */}
          {step === 0 && (
            <div className="sphere-step-body" key="step-0">
              <div className="sphere-choice-grid">
                {INTERVIEW_ROUNDS.map(({ type, title, desc, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    className={`sphere-choice-card ${
                      interviewType === type ? "selected" : ""
                    }`}
                    onClick={() => handleSelectRound(type)}
                  >
                    <div className="sphere-choice-icon">
                      <Icon size={20} />
                    </div>
                    <div className="sphere-choice-copy">
                      <strong>{title}</strong>
                      <span>{desc}</span>
                    </div>
                    <ArrowRight size={15} className="sphere-choice-arrow" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Job Role / Career Path */}
          {step === 1 && (
            <div className="sphere-step-body" key="step-1">
              <div className="sphere-role-pills">
                {PRESET_CAREER_ROLES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={`sphere-role-pill ${
                      role.trim().toLowerCase() === preset.toLowerCase()
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => {
                      setRole(preset);
                    }}
                  >
                    <Briefcase size={13} />
                    <span>{preset}</span>
                  </button>
                ))}
              </div>

              <div className="sphere-custom-role-field">
                <label htmlFor="sphere-role-input">
                  Or type your exact target role / career
                </label>
                <input
                  id="sphere-role-input"
                  type="text"
                  className="sphere-role-input"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && role.trim()) {
                      e.preventDefault();
                      setStep(2);
                    }
                  }}
                  placeholder="e.g. Junior Software Engineer, Data Scientist..."
                  autoFocus
                />
              </div>
            </div>
          )}

          {/* Step 3: Experience Level */}
          {step === 2 && (
            <div className="sphere-step-body" key="step-2">
              <div className="sphere-level-grid">
                {EXPERIENCE_LEVELS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`sphere-level-card ${
                      level === item.value ? "selected" : ""
                    }`}
                    onClick={() => handleSelectLevel(item.value)}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Language & Voice Delivery */}
          {step === 3 && (
            <div className="sphere-step-body" key="step-3">
              <div className="sphere-lang-grid">
                {(
                  [
                    {
                      id: "english",
                      label: "English",
                      sub: "Global standard interview",
                      flag: "🇬🇧",
                    },
                    {
                      id: "hindi",
                      label: "हिन्दी (Hindi)",
                      sub: "हिन्दी में इंटरव्यू अभ्यास",
                      flag: "🇮🇳",
                    },
                    {
                      id: "hinglish",
                      label: "Hinglish",
                      sub: "Natural conversational mix",
                      flag: "🇮🇳",
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`sphere-lang-card ${
                      language === item.id ? "selected" : ""
                    }`}
                    onClick={() => setLanguage(item.id)}
                  >
                    <span className="sphere-lang-flag">{item.flag}</span>
                    <strong>{item.label}</strong>
                    <small>{item.sub}</small>
                  </button>
                ))}
              </div>

              <div className="sphere-autospeak-row">
                <Languages size={15} />
                <span style={{ flex: 1 }}>
                  Have the AI Sphere speak questions aloud with Neerja voice
                </span>
                <PillToggle
                  checked={autoSpeakQuestion}
                  onChange={setAutoSpeakQuestion}
                  onIcon={<Volume2 size={12} />}
                  offIcon={<VolumeX size={12} />}
                  ariaLabel="Toggle AI Sphere voice readout"
                />
              </div>

              <div className="sphere-summary-strip">
                <span>{interviewType}</span>
                <span>•</span>
                <span>{role.trim() || "Software Engineer"}</span>
                <span>•</span>
                <span>{level}</span>
                <span>•</span>
                <span>
                  {language === "hindi"
                    ? "हिन्दी"
                    : language === "hinglish"
                      ? "Hinglish"
                      : "English"}
                </span>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="sphere-setup-footer">
            <button
              type="button"
              className="sphere-footer-back"
              onClick={() => {
                if (step === 0) handleClose();
                else setStep((prev) => prev - 1);
              }}
            >
              <ArrowLeft size={14} />
              <span>{step === 0 ? "Cancel" : "Back"}</span>
            </button>

            <div className="sphere-step-dots" aria-hidden="true">
              {[0, 1, 2, 3].map((dot) => (
                <button
                  key={dot}
                  type="button"
                  tabIndex={-1}
                  className={`sphere-step-dot ${step === dot ? "active" : ""}`}
                  onClick={() => setStep(dot)}
                />
              ))}
            </div>

            {step < 3 ? (
              <button
                type="button"
                className="sphere-footer-next"
                onClick={() => setStep((prev) => Math.min(3, prev + 1))}
              >
                <span>Continue</span>
                <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="sphere-footer-launch"
                onClick={handleLaunch}
              >
                <Play size={15} />
                <span>Start Live Interview</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
