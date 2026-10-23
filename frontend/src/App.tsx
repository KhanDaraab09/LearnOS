import { useEffect, useState } from "react";
import {
  BookOpen,
  Brain,
  LayoutDashboard,
  Mic,
  Moon,
  Sun,
  GraduationCap,
  Sparkles,
  Play,
  CheckCircle,
  X,
  Target,
  Lightbulb,
  MessageSquare,
  Users,
  Code2,
  Trophy,
  RotateCcw,
  TrendingUp,
  Clock,
  ChevronRight,
  Menu,
  Bell,
  ArrowUpRight,
  Zap,
  CalendarDays,
  Flame,
  Star,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import {
  generateInterviewQuestion,
  evaluateInterviewAnswer,
  type InterviewEvaluationResponse,
  type InterviewType,
} from "./lib/api";

import "./App.css";

type Page =
  | "Overview"
  | "My Syllabus"
  | "AI Tutor"
  | "InterviewIQ"
  | "Career Roadmap"
  | "Achievements";

type InterviewAttempt = {
  id: number;
  type: InterviewType;
  role: string;
  score: number;
  date: string;
};

const interviewTypes: InterviewType[] = [
  "HR Interview",
  "Technical Interview",
  "Mock Interview",
];

const navigation: {
  name: Page;
  icon: typeof LayoutDashboard;
  description: string;
}[] = [
  {
    name: "Overview",
    icon: LayoutDashboard,
    description: "Your learning dashboard",
  },
  {
    name: "My Syllabus",
    icon: BookOpen,
    description: "Subjects and study plans",
  },
  {
    name: "AI Tutor",
    icon: Brain,
    description: "Learn with your AI tutor",
  },
  {
    name: "InterviewIQ",
    icon: Mic,
    description: "Practise for interviews",
  },
  {
    name: "Career Roadmap",
    icon: Target,
    description: "Plan your career",
  },
  {
    name: "Achievements",
    icon: Trophy,
    description: "Your learning milestones",
  },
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

function App() {
  const [dark, setDark] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("learnos-theme");

      if (savedTheme) {
        return savedTheme === "dark";
      }
    } catch {
      // Use the default theme if browser storage is unavailable.
    }

    return true;
  });

  const [page, setPage] = useState<Page>("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [interviewType, setInterviewType] =
    useState<InterviewType>("HR Interview");

  const [role, setRole] = useState("Software Engineer");
  const [level, setLevel] = useState("Fresher");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const [result, setResult] =
    useState<InterviewEvaluationResponse | null>(null);

  const [history, setHistory] = useState<InterviewAttempt[]>([]);

  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.style.colorScheme = dark ? "dark" : "light";

    try {
      localStorage.setItem("learnos-theme", dark ? "dark" : "light");
    } catch {
      // The selected theme still works for the current session.
    }
  }, [dark]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [page]);

  const averageScore =
    history.length > 0
      ? Math.round(
          history.reduce((total, attempt) => total + attempt.score, 0) /
            history.length
        )
      : 0;

  const bestScore =
    history.length > 0
      ? Math.max(...history.map((attempt) => attempt.score))
      : 0;

  async function startInterview() {
    setLoadingQuestion(true);
    setError("");
    setQuestion("");
    setAnswer("");
    setResult(null);

    try {
      const data = await generateInterviewQuestion({
        interview_type: interviewType,
        role: role.trim() || "Software Engineer",
        experience_level: level,
      });

      setQuestion(data.question);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate an interview question."
      );
    } finally {
      setLoadingQuestion(false);
    }
  }

  async function evaluateAnswer() {
    if (!question || !answer.trim()) {
      setError("Please enter your answer first.");
      return;
    }

    setLoadingEvaluation(true);
    setError("");
    setResult(null);

    try {
      const data = await evaluateInterviewAnswer({
        question,
        answer: answer.trim(),
      });

      setResult(data);

      setHistory((previous) => [
        {
          id: Date.now(),
          type: interviewType,
          role: role.trim() || "Software Engineer",
          score: data.score,
          date: new Date().toLocaleDateString(),
        },
        ...previous,
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not evaluate your answer."
      );
    } finally {
      setLoadingEvaluation(false);
    }
  }

  function chooseInterview(type: InterviewType) {
    setInterviewType(type);
    setQuestion("");
    setAnswer("");
    setResult(null);
    setError("");
  }

  function practiceAgain() {
    setQuestion("");
    setAnswer("");
    setResult(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateTo(nextPage: Page) {
    setPage(nextPage);
    setMobileMenuOpen(false);
  }

  return (
    <div className={`app ${dark ? "dark" : "light"}`}>
      <div
        className={`mobile-overlay ${mobileMenuOpen ? "visible" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""} ${
          sidebarCollapsed ? "sidebar-collapsed" : ""
        }`}
      >
        <button
          className="brand"
          onClick={() => navigateTo("Overview")}
          aria-label="Go to LearnOS overview"
        >
          <span className="brand-logo">
            <GraduationCap size={25} strokeWidth={2.2} />
          </span>

          <span className="brand-name">
            Learn<span className="accent">OS</span>
          </span>

          <span className="brand-status" />
        </button>

        <div className="workspace-label">
          <span>WORKSPACE</span>
          <span className="workspace-dot" />
        </div>

        <nav className="navigation" aria-label="Main navigation">
          {navigation.map(({ name, icon: Icon, description }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => navigateTo(name)}
              title={sidebarCollapsed ? name : description}
              aria-current={page === name ? "page" : undefined}
            >
              <span className="nav-icon">
                <Icon size={19} strokeWidth={1.9} />
              </span>

              <span className="nav-text">{name}</span>

              {name === "InterviewIQ" && history.length > 0 && (
                <span className="nav-badge">{history.length}</span>
              )}

              {page === name && <span className="nav-active-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-promo">
          <div className="promo-orb">
            <Sparkles size={21} />
          </div>

          <strong>Learning, upgraded.</strong>

          <p>Your next breakthrough starts with one small step.</p>

          <button
            onClick={() => navigateTo("AI Tutor")}
            className="promo-link"
          >
            Explore AI Tutor <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-streak">
            <div className="streak-icon">
              <Flame size={19} />
            </div>

            <div className="streak-copy">
              <strong>Keep your streak alive</strong>
              <span>Consistency beats intensity.</span>
            </div>
          </div>

          <div className="user-profile">
            <div className="avatar">S</div>

            <div className="user-details">
              <strong>Student account</strong>
              <small>Free learner plan</small>
            </div>

            <button
              className="profile-more"
              title="Student account"
              aria-label="Student account"
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <button
              className="icon-button desktop-sidebar-button"
              onClick={() => setSidebarCollapsed((previous) => !previous)}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen size={19} />
              ) : (
                <PanelLeftClose size={19} />
              )}
            </button>

            <div className="breadcrumb">
              <span className="breadcrumb-root">LearnOS</span>
              <ChevronRight size={15} />
              <span className="breadcrumb-current">{page}</span>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="topbar-date">
              <CalendarDays size={16} />
              <span>
                {new Date().toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className="topbar-divider" />

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              title="Notifications"
              onClick={() =>
                window.alert("You're all caught up! No new notifications.")
              }
            >
              <Bell size={19} />
              <span className="notification-dot" />
            </button>

            <button
              className="theme-toggle"
              onClick={() => setDark((previous) => !previous)}
              aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
              title={`Switch to ${dark ? "light" : "dark"} mode`}
              aria-pressed={!dark}
            >
              <span className="theme-toggle-track">
                <span className="theme-toggle-icon moon-icon">
                  <Moon size={15} />
                </span>

                <span className="theme-toggle-icon sun-icon">
                  <Sun size={15} />
                </span>

                <span className="theme-toggle-thumb">
                  {dark ? (
                    <Moon size={15} />
                  ) : (
                    <Sun size={15} />
                  )}
                </span>
              </span>
            </button>

            <button
              className="topbar-avatar"
              onClick={() => window.alert("You're using your student account.")}
              aria-label="Open student profile"
              title="Student profile"
            >
              S
            </button>
          </div>
        </header>

        <div className="content">
          {page === "Overview" && (
            <div className="overview-page page-enter">
              <section className="welcome">
                <div className="welcome-copy">
                  <div className="eyebrow">
                    <Sparkles size={15} />
                    YOUR PERSONAL LEARNING HUB
                  </div>

                  <h1>
                    Make today <span className="accent">count.</span>
                  </h1>

                  <p className="muted">
                    Every expert was once a beginner. Let's make progress today.
                  </p>
                </div>

                <button
                  className="primary-button welcome-button"
                  onClick={() => navigateTo("InterviewIQ")}
                >
                  <Mic size={17} />
                  Practise interviews
                  <ChevronRight size={17} />
                </button>
              </section>

              <section className="hero">
                <div className="hero-glow hero-glow-one" />
                <div className="hero-glow hero-glow-two" />

                <div className="hero-copy">
                  <div className="hero-label">
                    <span className="hero-label-icon">
                      <Sparkles size={14} />
                    </span>
                    YOUR AI-POWERED LEARNING SPACE
                  </div>

                  <h2>
                    Turn your
                    <br />
                    <span>potential into progress.</span>
                  </h2>

                  <p>
                    Learn at your pace, sharpen your skills, and build the
                    confidence to achieve more.
                  </p>

                  <div className="hero-actions">
                    <button
                      className="hero-button"
                      onClick={() => navigateTo("InterviewIQ")}
                    >
                      <Play size={16} fill="currentColor" />
                      Start learning
                    </button>

                    <button
                      className="hero-secondary-button"
                      onClick={() => navigateTo("Career Roadmap")}
                    >
                      Explore your path <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="hero-trust">
                    <span className="trust-avatars">
                      <span>S</span>
                      <span>L</span>
                      <span>A</span>
                    </span>

                    <span>
                      <strong>Your future</strong> starts with what you learn today.
                    </span>
                  </div>
                </div>

                <div className="hero-art">
                  <div className="hero-art-ring hero-art-ring-one" />
                  <div className="hero-art-ring hero-art-ring-two" />

                  <div className="hero-brain-card">
                    <div className="hero-brain-top">
                      <span className="hero-live-dot" />
                      <span>LEARNING ENGINE</span>
                    </div>

                    <div className="hero-brain">
                      <Brain size={88} strokeWidth={1.2} />
                      <div className="brain-spark brain-spark-one">
                        <Sparkles size={18} />
                      </div>
                      <div className="brain-spark brain-spark-two">
                        <Zap size={17} />
                      </div>
                    </div>

                    <div className="hero-brain-bottom">
                      <div>
                        <strong>LearnOS AI</strong>
                        <span>Your learning companion</span>
                      </div>

                      <span className="brain-status">READY</span>
                    </div>
                  </div>

                  <div className="floating-badge floating-badge-top">
                    <span className="floating-badge-icon">
                      <TrendingUp size={17} />
                    </span>

                    <span>
                      <strong>Keep growing</strong>
                      <small>One step at a time</small>
                    </span>
                  </div>

                  <div className="floating-badge floating-badge-bottom">
                    <span className="floating-star">
                      <Star size={18} fill="currentColor" />
                    </span>

                    <span>
                      <strong>You've got this!</strong>
                      <small>Make it count today</small>
                    </span>
                  </div>
                </div>
              </section>

              <section className="section-heading overview-section-heading">
                <div>
                  <span className="section-kicker">YOUR JOURNEY</span>
                  <h2>Your learning at a glance</h2>
                  <p className="muted">
                    Small wins add up to remarkable progress.
                  </p>
                </div>

                <span className="overview-date">
                  <Clock size={15} /> Your dashboard
                </span>
              </section>

              <section className="stats-grid">
                <article className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon stat-purple">
                      <BookOpen size={20} />
                    </span>

                    <span className="stat-chip">Learning</span>
                  </div>

                  <p>Topics completed</p>
                  <div className="stat-value-row">
                    <h3>12</h3>
                    <span className="stat-note">topics</span>
                  </div>

                  <div className="stat-mini-progress">
                    <span style={{ width: "65%" }} />
                  </div>

                  <small>Keep building your knowledge</small>
                </article>

                <article className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon stat-blue">
                      <Clock size={20} />
                    </span>

                    <span className="stat-chip">Study time</span>
                  </div>

                  <p>Total learning time</p>
                  <div className="stat-value-row">
                    <h3>8.5</h3>
                    <span className="stat-note">hours</span>
                  </div>

                  <div className="stat-mini-progress">
                    <span style={{ width: "48%" }} />
                  </div>

                  <small>Every minute moves you forward</small>
                </article>

                <article className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon stat-green">
                      <Target size={20} />
                    </span>

                    <span className="stat-chip">Performance</span>
                  </div>

                  <p>Quiz accuracy</p>
                  <div className="stat-value-row">
                    <h3>86%</h3>
                    <span className="stat-note">accuracy</span>
                  </div>

                  <div className="stat-mini-progress">
                    <span style={{ width: "86%" }} />
                  </div>

                  <small>Keep sharpening your skills</small>
                </article>

                <article className="stat-card">
                  <div className="stat-card-top">
                    <span className="stat-icon stat-orange">
                      <Trophy size={20} />
                    </span>

                    <span className="stat-chip">Milestones</span>
                  </div>

                  <p>Achievements</p>
                  <div className="stat-value-row">
                    <h3>4</h3>
                    <span className="stat-note">unlocked</span>
                  </div>

                  <div className="stat-mini-progress">
                    <span style={{ width: "40%" }} />
                  </div>

                  <small>More milestones await</small>
                </article>
              </section>

              <section className="dashboard-bottom-grid">
                <article className="panel next-step-card">
                  <div className="panel-heading">
                    <div>
                      <span className="section-kicker">YOUR NEXT MOVE</span>
                      <h3>Ready to level up?</h3>
                    </div>

                    <span className="panel-heading-icon">
                      <Zap size={20} />
                    </span>
                  </div>

                  <p className="muted">
                    Practise real interview questions, get personalised
                    feedback, and become more confident with every attempt.
                  </p>

                  <div className="next-step-features">
                    <div>
                      <CheckCircle size={17} />
                      Realistic questions
                    </div>

                    <div>
                      <CheckCircle size={17} />
                      Instant AI feedback
                    </div>

                    <div>
                      <CheckCircle size={17} />
                      Track your scores
                    </div>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => navigateTo("InterviewIQ")}
                  >
                    Open InterviewIQ <ArrowUpRight size={16} />
                  </button>
                </article>

                <article className="panel quick-actions-card">
                  <div className="panel-heading">
                    <div>
                      <span className="section-kicker">EXPLORE LEARNOS</span>
                      <h3>Quick access</h3>
                    </div>
                  </div>

                  <button
                    className="quick-action-row"
                    onClick={() => navigateTo("AI Tutor")}
                  >
                    <span className="quick-action-icon quick-purple">
                      <Brain size={19} />
                    </span>

                    <span className="quick-action-copy">
                      <strong>AI Tutor</strong>
                      <small>Get help with what you're learning</small>
                    </span>

                    <ChevronRight size={18} />
                  </button>

                  <button
                    className="quick-action-row"
                    onClick={() => navigateTo("My Syllabus")}
                  >
                    <span className="quick-action-icon quick-blue">
                      <BookOpen size={19} />
                    </span>

                    <span className="quick-action-copy">
                      <strong>My Syllabus</strong>
                      <small>Organise your subjects and topics</small>
                    </span>

                    <ChevronRight size={18} />
                  </button>

                  <button
                    className="quick-action-row"
                    onClick={() => navigateTo("Career Roadmap")}
                  >
                    <span className="quick-action-icon quick-orange">
                      <Target size={19} />
                    </span>

                    <span className="quick-action-copy">
                      <strong>Career Roadmap</strong>
                      <small>Explore your next career steps</small>
                    </span>

                    <ChevronRight size={18} />
                  </button>
                </article>
              </section>
            </div>
          )}

          {page === "InterviewIQ" && (
            <section className="page-content interview-page page-enter">
              <div className="eyebrow">
                <Mic size={15} />
                YOUR PERSONAL AI INTERVIEW COACH
              </div>

              <div className="page-title-row">
                <div>
                  <h1>
                    Meet <span className="accent">InterviewIQ.</span>
                  </h1>

                  <p className="muted">
                    Practise interview questions and receive personalised AI feedback.
                  </p>
                </div>

                <div className="powered-badge">
                  <span className="powered-dot" />
                  AI-POWERED PRACTICE
                </div>
              </div>

              <div className="interview-hero">
                <div className="interview-hero-glow" />

                <div className="interview-hero-copy">
                  <span className="interview-badge">
                    <Sparkles size={14} />
                    YOUR NEXT OPPORTUNITY STARTS HERE
                  </span>

                  <h2>
                    Prepare better.
                    <br />
                    <span>Interview confidently.</span>
                  </h2>

                  <p>
                    Build confidence one answer at a time. Practise, learn, and
                    improve with AI-powered feedback.
                  </p>
                </div>

                <div className="interview-hero-icon">
                  <div className="interview-icon-ring" />
                  <Brain size={72} strokeWidth={1.25} />
                  <Sparkles className="interview-sparkle" size={22} />
                </div>
              </div>

              <div className="practice-summary">
                <article className="panel practice-stat">
                  <span className="practice-stat-icon stat-purple">
                    <TrendingUp size={20} />
                  </span>

                  <span>Attempts completed</span>
                  <strong>{history.length}</strong>
                  <small>Your practice sessions</small>
                </article>

                <article className="panel practice-stat">
                  <span className="practice-stat-icon stat-blue">
                    <Target size={20} />
                  </span>

                  <span>Average score</span>
                  <strong>{history.length ? `${averageScore}/100` : "—"}</strong>
                  <small>Across evaluated answers</small>
                </article>

                <article className="panel practice-stat">
                  <span className="practice-stat-icon stat-orange">
                    <Trophy size={20} />
                  </span>

                  <span>Best score</span>
                  <strong>{history.length ? `${bestScore}/100` : "—"}</strong>
                  <small>Your personal best</small>
                </article>
              </div>

              <div className="section-heading interview-section-heading">
                <div>
                  <span className="section-kicker">CHOOSE YOUR SESSION</span>
                  <h2>How would you like to practise?</h2>
                  <p className="muted">
                    Select an interview format to customise your practice.
                  </p>
                </div>
              </div>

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
                      ? "Practise introductions, behavioural questions, and telling your story."
                      : type === "Technical Interview"
                        ? "Test your technical knowledge and problem-solving skills."
                        : "Experience a mix of questions in a realistic mock interview.";

                  return (
                    <article
                      className={`panel interview-option ${
                        interviewType === type ? "interview-option-selected" : ""
                      }`}
                      key={type}
                    >
                      <div className="interview-option-top">
                        <span className="interview-option-icon purple">
                          <Icon size={23} />
                        </span>

                        {interviewType === type && (
                          <span className="selected-check">
                            <CheckCircle size={17} />
                          </span>
                        )}
                      </div>

                      <h3>{type}</h3>
                      <p className="muted">{description}</p>

                      <button
                        className={
                          interviewType === type
                            ? "primary-button"
                            : "secondary-button"
                        }
                        onClick={() => chooseInterview(type)}
                      >
                        {interviewType === type ? "Selected" : "Choose format"}
                        {interviewType !== type && (
                          <ChevronRight size={16} />
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>

              <section className="panel interview-practice">
                <div className="practice-room-heading">
                  <div>
                    <span className="section-kicker">YOUR PRACTICE ROOM</span>
                    <h2>Let's get you ready.</h2>
                    <p className="muted">
                      Personalise your session before generating a question.
                    </p>
                  </div>

                  <div className="practice-room-icon">
                    <Mic size={25} />
                  </div>
                </div>

                <div className="practice-form-grid">
                  <div className="form-field">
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
                  </div>

                  <div className="form-field">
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
                  </div>
                </div>

                <div className="practice-selection-note">
                  <span className="practice-selection-icon">
                    <CheckCircle size={17} />
                  </span>

                  <span>
                    <strong>{interviewType}</strong>
                    <small>
                      Questions tailored for your selected interview format.
                    </small>
                  </span>
                </div>

                <button
                  className="primary-button interview-start"
                  onClick={startInterview}
                  disabled={loadingQuestion || loadingEvaluation}
                >
                  {loadingQuestion ? (
                    <span className="button-spinner" />
                  ) : (
                    <Play size={16} fill="currentColor" />
                  )}

                  {loadingQuestion ? "Generating your question..." : "Generate interview question"}

                  {!loadingQuestion && <ArrowUpRight size={16} />}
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

                {question && (
                  <div className="question-card">
                    <div className="question-card-heading">
                      <span className="question-heading-icon">
                        <MessageSquare size={20} />
                      </span>

                      <div>
                        <strong>Your interview question</strong>
                        <small>
                          Take your time. A thoughtful answer is better than a rushed one.
                        </small>
                      </div>
                    </div>

                    <div className="question-prompt">{question}</div>

                    <div className="form-field">
                      <label className="interview-label" htmlFor="answer">
                        Your answer
                      </label>

                      <textarea
                        id="answer"
                        className="text-input answer-input"
                        rows={6}
                        value={answer}
                        onChange={(event) => {
                          setAnswer(event.target.value);
                          setResult(null);
                          setError("");
                        }}
                        placeholder="Structure your thoughts and write your answer here..."
                        disabled={loadingEvaluation}
                      />

                      <div className="answer-footer">
                        <span>{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span>
                        <span>Be clear, specific, and authentic.</span>
                      </div>
                    </div>

                    <button
                      className="primary-button evaluate-button"
                      onClick={evaluateAnswer}
                      disabled={!answer.trim() || loadingEvaluation}
                    >
                      {loadingEvaluation ? (
                        <span className="button-spinner" />
                      ) : (
                        <Sparkles size={17} />
                      )}

                      {loadingEvaluation
                        ? "Your AI coach is evaluating..."
                        : "Evaluate my answer"}

                      {!loadingEvaluation && <ArrowUpRight size={16} />}
                    </button>

                    {result && (
                      <section className="evaluation-results">
                        <div className="evaluation-header">
                          <div>
                            <span className="interview-tag">
                              <Sparkles size={13} />
                              AI EVALUATION
                            </span>

                            <h3>Your results are in.</h3>

                            <p className="muted">
                              {getPerformance(result.score).message}
                            </p>
                          </div>

                          <div
                            className="score-gauge"
                            style={{
                              background: `conic-gradient(var(--accent) ${
                                Math.max(0, Math.min(100, result.score)) * 3.6
                              }deg, var(--border) 0deg)`,
                            }}
                          >
                            <div className="score-gauge-inner">
                              <strong>{result.score}</strong>
                              <span>/100</span>
                            </div>
                          </div>
                        </div>

                        <div className="performance-label">
                          <Trophy size={18} />
                          <strong>{getPerformance(result.score).label}</strong>
                        </div>

                        <div className="evaluation-metrics">
                          {[
                            ["Relevance", result.relevance],
                            ["Accuracy", result.accuracy],
                            ["Communication", result.communication],
                            ["Completeness", result.completeness],
                          ].map(([label, score]) => (
                            <div className="evaluation-metric" key={label}>
                              <div className="evaluation-metric-heading">
                                <span>{label}</span>
                                <strong>{score}/100</strong>
                              </div>

                              <div className="progress">
                                <span
                                  style={{
                                    width: `${Math.max(
                                      0,
                                      Math.min(100, Number(score) || 0)
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="evaluation-feedback-grid">
                          <div className="evaluation-feedback-card">
                            <div className="evaluation-card-title">
                              <CheckCircle size={19} />
                              <h4>Your strengths</h4>
                            </div>

                            {result.strengths.length > 0 ? (
                              <ul>
                                {result.strengths.map((item, index) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="muted">
                                Keep practising to identify your strengths.
                              </p>
                            )}
                          </div>

                          <div className="evaluation-feedback-card">
                            <div className="evaluation-card-title">
                              <Target size={19} />
                              <h4>Areas to improve</h4>
                            </div>

                            {result.improvements.length > 0 ? (
                              <ul>
                                {result.improvements.map((item, index) => (
                                  <li key={index}>{item}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="muted">
                                No additional improvements were provided.
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="model-answer-card">
                          <div className="evaluation-card-title">
                            <Lightbulb size={20} />
                            <h4>Example answer</h4>
                          </div>

                          <p>{result.model_answer}</p>

                          <button
                            className="secondary-button"
                            onClick={() => {
                              setAnswer(result.model_answer);
                              setResult(null);
                              setError("");
                            }}
                          >
                            Use this answer
                          </button>
                        </div>

                        <button
                          className="primary-button practice-again-button"
                          onClick={practiceAgain}
                        >
                          <RotateCcw size={16} />
                          Practise again
                        </button>
                      </section>
                    )}
                  </div>
                )}
              </section>

              {history.length > 0 && (
                <section className="panel interview-history">
                  <div className="section-heading">
                    <div>
                      <span className="section-kicker">YOUR PROGRESS</span>
                      <h3>Recent interview attempts</h3>
                      <p className="muted">
                        Your results from the current browser session.
                      </p>
                    </div>

                    <span className="history-heading-icon">
                      <Clock size={21} />
                    </span>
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
                <span className="interview-tip-icon">
                  <Lightbulb size={20} />
                </span>

                <div>
                  <strong>A tip from your AI coach</strong>
                  <p>
                    Use real examples and explain what you did, why it mattered,
                    and what you learned. Specific stories make stronger answers.
                  </p>
                </div>
              </div>
            </section>
          )}

          {page !== "Overview" && page !== "InterviewIQ" && (
            <section className="page-content placeholder-page page-enter">
              <div className="eyebrow">
                <GraduationCap size={15} />
                YOUR LEARNOS WORKSPACE
              </div>

              <h1>{page}</h1>

              <p className="muted placeholder-description">
                Your next step towards learning smarter starts here.
              </p>

              <div className="placeholder-hero panel">
                <div className="placeholder-illustration">
                  {page === "My Syllabus" && <BookOpen size={45} />}
                  {page === "AI Tutor" && <Brain size={45} />}
                  {page === "Career Roadmap" && <Target size={45} />}
                  {page === "Achievements" && <Trophy size={45} />}
                </div>

                <span className="section-kicker">COMING TO YOUR WORKSPACE</span>

                <h2>
                  {page === "My Syllabus" && "Your studies, organised."}
                  {page === "AI Tutor" && "Meet your personal AI tutor."}
                  {page === "Career Roadmap" && "Build a future that's yours."}
                  {page === "Achievements" && "Every milestone matters."}
                </h2>

                <p className="muted">
                  {page === "My Syllabus" &&
                    "Organise subjects, track topics, and build a study plan that works for you."}

                  {page === "AI Tutor" &&
                    "Get help understanding difficult concepts, explore ideas, and learn at your own pace."}

                  {page === "Career Roadmap" &&
                    "Explore career paths, identify skills to develop, and plan your next steps."}

                  {page === "Achievements" &&
                    "Celebrate your progress, build consistent habits, and recognise how far you've come."}
                </p>

                <button
                  className="primary-button"
                  onClick={() => navigateTo("InterviewIQ")}
                >
                  <Mic size={17} />
                  Explore InterviewIQ
                  <ChevronRight size={17} />
                </button>
              </div>
            </section>
          )}

          <footer className="app-footer">
            <div className="footer-brand">
              <GraduationCap size={17} />
              <span>Learn<span className="accent">OS</span></span>
            </div>

            <span>Learn smarter. Build confidence. Shape your future.</span>

            <span className="footer-status">
              <span />
              Your learning space
            </span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;