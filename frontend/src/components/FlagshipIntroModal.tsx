import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  LayoutDashboard,
  Mic,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import {
  isIntroSkippedOnLogin,
  setIntroSkippedOnLogin,
} from "../lib/userStorage";
import { PillToggle } from "./PillToggle";
import "./FlagshipIntroModal.css";

export type IntroTargetPage =
  | "Overview"
  | "My Syllabus"
  | "AI Tutor"
  | "InterviewIQ"
  | "Career Roadmap"
  | "Achievements";

interface FlagshipFeature {
  id: IntroTargetPage;
  badge: string;
  title: string;
  tagline: string;
  description: string;
  highlights: string[];
  accent: "cyan" | "emerald" | "violet" | "lime" | "gold";
  icon: typeof LayoutDashboard;
  ctaLabel: string;
}

const FLAGSHIP_FEATURES: FlagshipFeature[] = [
  {
    id: "Overview",
    badge: "01 • COMMAND CENTER",
    title: "Unified Overview & Daily Spark",
    tagline: "Your cognitive dashboard, freshly calibrated.",
    description:
      "Track active study time, weekly consistency, completed syllabus milestones, and daily rotating engineering sparks from one clear cockpit.",
    highlights: [
      "Per-account isolated progress & streaks",
      "Real-time mastery & attempt telemetry",
      "Daily Spark insights refreshed every morning",
    ],
    accent: "cyan",
    icon: LayoutDashboard,
    ctaLabel: "Open Overview",
  },
  {
    id: "My Syllabus",
    badge: "02 • SMART CURRICULUM",
    title: "Interactive Syllabus Tracker",
    tagline: "Turn exam syllabi into daily momentum.",
    description:
      "Organize subjects by units and exam deadlines, unlock Gemini-generated topic breakdowns with sub-tasks, and watch curated video lectures inline.",
    highlights: [
      "AI topic breakdowns & interactive checklists",
      "Integrated curated lecture video discovery",
      "Priority tagging & deadline awareness",
    ],
    accent: "emerald",
    icon: BookOpen,
    ctaLabel: "Explore Syllabus",
  },
  {
    id: "AI Tutor",
    badge: "03 • 24/7 VOICE MENTOR",
    title: "Bilingual AI Voice Tutor",
    tagline: "Learn faster in English, Hindi, or Hinglish.",
    description:
      "Ask any tricky algorithm, system design concept, or bug using voice or text—get clear step-by-step explanations and spoken walkthroughs.",
    highlights: [
      "Voice input & instant neural speech playback",
      "Real-world analogies & code walkthroughs",
      "Private conversation history per account",
    ],
    accent: "violet",
    icon: Brain,
    ctaLabel: "Launch AI Tutor",
  },
  {
    id: "InterviewIQ",
    badge: "04 • 3D NEURAL COACH",
    title: "InterviewIQ Sparring Studio",
    tagline: "Practise high-stakes interviews with live rubric scoring.",
    description:
      "Activate the glowing 3D neural core for realistic HR, Technical, or Behavioral rounds with natural voice synthesis (Neerja) and structured scorecards.",
    highlights: [
      "Real-time Neerja neural voice interviewer",
      "4-dimension rubric telemetry & model answers",
      "Role & difficulty calibration from Fresher to Senior",
    ],
    accent: "lime",
    icon: Mic,
    ctaLabel: "Try InterviewIQ",
  },
  {
    id: "Career Roadmap",
    badge: "05 • ROADMAP & CREDENTIALS",
    title: "AI Career Roadmaps & Certificates",
    tagline: "Chart your role blueprint and earn verified credentials.",
    description:
      "Generate phased skill roadmaps tailored to your target engineering role, track skill mastery, and download verified LearnOS badges & certificates.",
    highlights: [
      "Custom phased blueprints for any tech role",
      "XP leveling, streak milestones & badges",
      "Downloadable LearnOS Member Certificates",
    ],
    accent: "gold",
    icon: Trophy,
    ctaLabel: "View Roadmaps & Badges",
  },
];

interface FlagshipIntroModalProps {
  open: boolean;
  userId: string;
  userName: string;
  isFreshAccount: boolean;
  onClose: (targetPage?: IntroTargetPage) => void;
}

export function FlagshipIntroModal({
  open,
  userId,
  userName,
  isFreshAccount,
  onClose,
}: FlagshipIntroModalProps) {
  const [step, setStep] = useState(0);
  const [skipFuture, setSkipFuture] = useState(() =>
    isIntroSkippedOnLogin(userId)
  );

  useEffect(() => {
    if (open) {
      setStep(0);
      setSkipFuture(isIntroSkippedOnLogin(userId));
    }
  }, [open, userId]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        setStep((prev) => Math.min(prev + 1, FLAGSHIP_FEATURES.length - 1));
      } else if (e.key === "ArrowLeft") {
        setStep((prev) => Math.max(prev - 1, 0));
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

  if (!open) return null;

  const firstName = userName?.trim().split(/\s+/)[0] || "Learner";
  const current = FLAGSHIP_FEATURES[step];
  const Icon = current.icon;
  const isLast = step === FLAGSHIP_FEATURES.length - 1;

  const handleToggleSkipFuture = (checked: boolean) => {
    setSkipFuture(checked);
    setIntroSkippedOnLogin(userId, checked);
  };

  return (
    <div
      className="flagship-intro-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flagship-intro-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flagship-intro-shell">
        <div className="flagship-intro-glow" aria-hidden="true" />
        <div className="flagship-intro-card">
          {/* Header */}
          <div className="flagship-intro-header">
            <div className="flagship-intro-brand">
              <span className="flagship-pill">
                <Sparkles size={12} />
                {isFreshAccount
                  ? "FRESH WORKSPACE INITIALIZED"
                  : "LEARNOS FLAGSHIP TOUR"}
              </span>
              <h2 id="flagship-intro-title">
                Welcome to LearnOS, {firstName}
              </h2>
              <p>
                {isFreshAccount
                  ? "Your account has been reset to a clean slate. Here is a quick walkthrough of your flagship AI tools."
                  : "Quick overview of the flagship studios ready in your workspace."}
              </p>
            </div>
            <button
              type="button"
              className="flagship-close-btn"
              onClick={() => onClose()}
              aria-label="Close introduction"
              title="Skip tour"
            >
              <X size={16} />
            </button>
          </div>

          {/* Interactive Stepper + Spotlight */}
          <div className="flagship-intro-body">
            <div className="flagship-nav-list" role="tablist">
              {FLAGSHIP_FEATURES.map((feat, idx) => {
                const NavIcon = feat.icon;
                const active = idx === step;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`flagship-nav-item accent-${feat.accent} ${
                      active ? "active" : ""
                    }`}
                    onClick={() => setStep(idx)}
                  >
                    <span className="flagship-nav-icon">
                      <NavIcon size={16} />
                    </span>
                    <span className="flagship-nav-text">
                      <strong>{feat.title}</strong>
                      <small>{feat.badge}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              key={current.id}
              className={`flagship-spotlight accent-${current.accent}`}
            >
              <div className="flagship-spotlight-top">
                <div className="flagship-spotlight-icon">
                  <Icon size={26} strokeWidth={1.8} />
                </div>
                <span className="flagship-spotlight-badge">{current.badge}</span>
              </div>

              <h3>{current.title}</h3>
              <p className="flagship-spotlight-tagline">{current.tagline}</p>
              <p className="flagship-spotlight-desc">{current.description}</p>

              <ul className="flagship-highlights">
                {current.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flagship-spotlight-actions">
                <button
                  type="button"
                  className="flagship-jump-btn"
                  onClick={() => onClose(current.id)}
                >
                  <Compass size={15} />
                  <span>{current.ctaLabel}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="flagship-intro-footer">
            <div className="flagship-skip-toggle">
              <PillToggle
                checked={skipFuture}
                onChange={handleToggleSkipFuture}
                label="Skip on future logins"
                ariaLabel="Skip flagship intro on future logins"
              />
            </div>

            <div className="flagship-dots" aria-hidden="true">
              {FLAGSHIP_FEATURES.map((feat, idx) => (
                <button
                  key={feat.id}
                  type="button"
                  tabIndex={-1}
                  className={`flagship-dot ${idx === step ? "active" : ""}`}
                  onClick={() => setStep(idx)}
                />
              ))}
            </div>

            <div className="flagship-footer-buttons">
              {step > 0 ? (
                <button
                  type="button"
                  className="flagship-btn-ghost"
                  onClick={() => setStep((prev) => Math.max(0, prev - 1))}
                >
                  Previous
                </button>
              ) : (
                <button
                  type="button"
                  className="flagship-btn-ghost"
                  onClick={() => onClose()}
                >
                  Skip Tour
                </button>
              )}

              {isLast ? (
                <button
                  type="button"
                  className="flagship-btn-primary"
                  onClick={() => onClose("Overview")}
                >
                  <span>Enter Workspace</span>
                  <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className="flagship-btn-primary"
                  onClick={() =>
                    setStep((prev) =>
                      Math.min(FLAGSHIP_FEATURES.length - 1, prev + 1)
                    )
                  }
                >
                  <span>Next Feature</span>
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
