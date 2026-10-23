import { useEffect, useState } from "react";
import {
  BookOpen, Brain, LayoutDashboard, Mic, Moon, Sun,
  GraduationCap, Sparkles, Play, CheckCircle, X, Target,
  Lightbulb, MessageSquare, Users, Code2, Trophy, RotateCcw,
  TrendingUp, Clock, ArrowUpRight, Plus, Menu,
  PanelLeftClose, PanelLeft,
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

const getPerformance = (score: number) => {
  if (score >= 85)
    return { label: "Excellent", message: "Excellent work! Keep refining your interview skills." };
  if (score >= 70)
    return { label: "Good", message: "Good effort! A few improvements can make your answer stronger." };
  if (score >= 50)
    return { label: "Getting there", message: "You're making progress. Focus on the feedback below." };
  return { label: "Needs practice", message: "Use the feedback below to build a stronger answer." };
};

function App() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem("learnos-theme");
      return saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    } catch {
      return false;
    }
  });

  const [page, setPage] = useState<Page>("Overview");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [interviewType, setInterviewType] = useState<InterviewType>("HR Interview");
  const [role, setRole] = useState("Software Engineer");
  const [level, setLevel] = useState("Fresher");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<InterviewEvaluationResponse | null>(null);
  const [history, setHistory] = useState<Attempt[]>([]);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [error, setError] = useState("");

  const logo = dark
    ? "/images/learnos-logo.png"
    : "/images/learnos-logo-light.png";

  useEffect(() => {
    try {
      localStorage.setItem("learnos-theme", dark ? "dark" : "light");
    } catch {
      // Storage is optional.
    }
  }, [dark]);

  useEffect(() => {
    setMobileOpen(false);
  }, [page]);

  const averageScore = history.length
    ? Math.round(history.reduce((sum, item) => sum + item.score, 0) / history.length)
    : 0;

  const bestScore = history.length
    ? Math.max(...history.map((item) => item.score))
    : 0;

  function navigateTo(next: Page) {
    setPage(next);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetPractice() {
    setQuestion("");
    setAnswer("");
    setResult(null);
    setError("");
  }

  async function startInterview() {
    setLoadingQuestion(true);
    resetPractice();

    try {
      const data = await generateInterviewQuestion({
        interview_type: interviewType,
        role: role.trim() || "Software Engineer",
        experience_level: level,
      });
      setQuestion(data.question);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate an interview question.");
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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not evaluate your answer.");
    } finally {
      setLoadingEvaluation(false);
    }
  }

  function selectInterview(type: InterviewType) {
    setInterviewType(type);
    resetPractice();
  }

  const renderPlaceholder = (
    title: string,
    eyebrow: string,
    description: string,
    icon: typeof Brain,
    buttonText: string,
    destination: Page
  ) => {
    const Icon = icon;

    return (
      <section className="page-content placeholder-page">
        <p className="eyebrow"><Icon size={15} /> {eyebrow}</p>
        <h1>{title}</h1>
        <p className="muted">{description}</p>

        <div className="placeholder-card panel">
          <div className="placeholder-icon"><Icon size={35} /></div>
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <h2>{title === "My Syllabus" ? "Your studies, organised." : title === "AI Tutor" ? "Make difficult concepts clearer." : title === "Career Roadmap" ? "Build towards your next opportunity." : "Your progress deserves recognition."}</h2>
          <p className="muted">{description}</p>
          <button className="primary-button" onClick={() => navigateTo(destination)}>
            {buttonText} <ArrowUpRight size={16} />
          </button>
        </div>
      </section>
    );
  };

  return (
    <div className={`app ${dark ? "dark" : ""} ${collapsed ? "sidebar-collapsed" : ""}`}>
      {mobileOpen && (
        <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""} ${collapsed ? "sidebar-icon-only" : ""}`}>
        <button className="brand brand-button" onClick={() => navigateTo("Overview")} aria-label="LearnOS home">
          <span className="brand-logo"><img src={logo} alt="" /></span>
          <span className="brand-name">Learn<span className="accent">OS</span></span>
        </button>

        <div className="workspace-switcher">
          <div className="workspace-avatar"><GraduationCap size={19} /></div>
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
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => navigateTo(name)}
              title={collapsed ? name : undefined}
              aria-label={name}
              aria-current={page === name ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-card">
            <span className="streak-label">YOUR DAILY REMINDER</span>
            <h3>Progress over perfection.</h3>
            <p>Small, consistent steps lead to meaningful results.</p>
            <button className="streak-link" onClick={() => navigateTo("My Syllabus")}>
              Explore your studies <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="user-profile">
            <div className="avatar">S</div>
            <div className="user-info">
              <strong>Student account</strong>
              <small>LearnOS learner</small>
            </div>
            <span className="online-indicator" title="Workspace active" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button sidebar-toggle"
              onClick={() => {
                if (window.innerWidth <= 800) setMobileOpen((value) => !value);
                else setCollapsed((value) => !value);
              }}
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              {mobileOpen ? <Menu size={18} /> : collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <span className="breadcrumb-separator">›</span>
              <strong>{page}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="connection-status">
              <span className="online-indicator" />
              <span>Workspace active</span>
            </div>

            <button
              className="icon-button theme-toggle"
              onClick={() => setDark((value) => !value)}
              aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
              title={`Switch to ${dark ? "light" : "dark"} mode`}
            >
              {dark ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </header>

        <div className="content">
          {page === "Overview" && (
            <div className="page-content">
              <section className="welcome">
                <div>
                  <p className="eyebrow"><span className="online-indicator" /> YOUR LEARNING WORKSPACE</p>
                  <h1>Good afternoon, learner.</h1>
                  <p className="muted">What would you like to make progress on today?</p>
                </div>
                <button className="primary-button" onClick={() => navigateTo("My Syllabus")}>
                  <Plus size={17} /> Plan a study session
                </button>
              </section>

              <section className="dashboard-grid">
                <article className="hero dashboard-hero">
                  <div className="hero-copy">
                    <span className="hero-label"><BookOpen size={15} /> PICK UP WHERE YOU LEFT OFF</span>
                    <h2>Make room for your next breakthrough.</h2>
                    <p>Continue building your knowledge, practise new skills, and turn today's effort into tomorrow's confidence.</p>
                    <button className="primary-button" onClick={() => navigateTo("My Syllabus")}>
                      Explore your syllabus <ArrowUpRight size={16} />
                    </button>
                  </div>
                  <div className="hero-footer">
                    <span><CheckCircle size={16} /> Your personal learning workspace</span>
                  </div>
                </article>

                <article className="panel activity-card">
                  <div className="activity-card-heading">
                    <span className="eyebrow">YOUR ACTIVITY</span>
                    <TrendingUp size={18} />
                  </div>
                  <h3>Weekly overview</h3>
                  <div className="activity-summary">
                    <div><strong>8.5</strong><span>hrs</span></div>
                    <p>Study time this week</p>
                  </div>
                  <div className="activity-chart" role="img" aria-label="Illustrative study activity for the last seven days">
                    {activity.map((item, index) => (
                      <div className="activity-bar-column" key={`${item.day}-${index}`}>
                        <div className="activity-bar-track">
                          <div className={`activity-bar ${index === 5 ? "activity-bar-active" : ""}`} style={{ height: `${item.height}%` }} />
                        </div>
                        <span>{item.day}</span>
                      </div>
                    ))}
                  </div>
                  <div className="activity-card-footer">
                    <span><span className="chart-legend-dot" /> Learning activity</span>
                    <span>Last 7 days</span>
                  </div>
                </article>
              </section>

              <section className="stats-grid">
                {[
                  { label: "Topics completed", value: "12", note: "Sample dashboard data", icon: BookOpen, color: "blue" },
                  { label: "Quiz accuracy", value: "86%", note: "Sample dashboard data", icon: Target, color: "green" },
                  { label: "Achievements", value: "4", note: "Sample dashboard data", icon: Trophy, color: "gold" },
                  { label: "Interview attempts", value: String(history.length), note: "Current browser session", icon: Mic, color: "purple" },
                ].map(({ label, value, note, icon: Icon, color }) => (
                  <article className="stat-card" key={label}>
                    <div className="stat-card-top">
                      <div className={`stat-icon stat-icon-${color}`}><Icon size={20} /></div>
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
                  <p className="muted">Practise real interview questions and get structured feedback on your answers.</p>
                </div>
                <button className="primary-button" onClick={() => navigateTo("InterviewIQ")}>
                  Open InterviewIQ <ArrowUpRight size={16} />
                </button>
              </section>
            </div>
          )}

          {page === "InterviewIQ" && (
            <section className="page-content interview-page">
              <p className="eyebrow"><Mic size={15} /> YOUR PERSONAL AI INTERVIEW COACH</p>
              <h1>Interview<span className="accent">IQ.</span></h1>
              <p className="muted">Practise interview questions and receive personalised feedback to help you communicate with confidence.</p>

              <div className="interview-hero">
                <div>
                  <span className="interview-badge"><Sparkles size={14} /> GEMINI-POWERED PRACTICE</span>
                  <h2>Prepare better.<br />Interview confidently.</h2>
                  <p>Work through interview questions, understand your strengths, and learn how to improve your answers.</p>
                </div>
                <div className="interview-hero-icon"><Brain size={55} strokeWidth={1.4} /></div>
              </div>

              <div className="practice-summary">
                {[
                  { label: "Attempts completed", value: String(history.length), icon: TrendingUp },
                  { label: "Average score", value: history.length ? `${averageScore}/100` : "—", icon: Target },
                  { label: "Best score", value: history.length ? `${bestScore}/100` : "—", icon: Trophy },
                ].map(({ label, value, icon: Icon }) => (
                  <article className="panel practice-stat" key={label}>
                    <Icon size={22} /><span>{label}</span><strong>{value}</strong>
                  </article>
                ))}
              </div>

              <h3 className="interview-section-title">Choose your interview</h3>

              <div className="interview-options">
                {interviewTypes.map((type) => {
                  const Icon = type === "HR Interview" ? Users : type === "Technical Interview" ? Code2 : MessageSquare;
                  const description = type === "HR Interview"
                    ? "Practise introductions and behavioural questions."
                    : type === "Technical Interview"
                      ? "Test technical knowledge and problem-solving."
                      : "Simulate an interview and review your answers.";

                  return (
                    <article className={`panel interview-option ${interviewType === type ? "interview-option-selected" : ""}`} key={type}>
                      <div className="interview-option-icon purple"><Icon size={22} /></div>
                      <h3>{type}</h3>
                      <p className="muted">{description}</p>
                      <button className="primary-button" onClick={() => selectInterview(type)}>
                        {interviewType === type ? "Selected" : "Choose"}
                      </button>
                    </article>
                  );
                })}
              </div>

              <section className="panel interview-practice">
                <h3>Your practice room</h3>
                <p className="muted">{interviewType}</p>

                <label className="interview-label" htmlFor="role">Target job role</label>
                <input id="role" className="text-input" value={role} onChange={(event) => setRole(event.target.value)} placeholder="e.g. Junior Software Engineer" />

                <label className="interview-label" htmlFor="level">Experience level</label>
                <select id="level" className="text-input" value={level} onChange={(event) => setLevel(event.target.value)}>
                  <option value="Fresher">Fresher / Student</option>
                  <option value="Entry-level">Entry level</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Experienced">Experienced</option>
                </select>

                <button className="primary-button interview-start" onClick={startInterview} disabled={loadingQuestion || loadingEvaluation}>
                  <Play size={16} /> {loadingQuestion ? "Loading question..." : "Start interview"}
                </button>

                {error && (
                  <div className="interview-feedback" role="alert">
                    <X size={20} /><div><strong>Something went wrong</strong><p>{error}</p></div>
                  </div>
                )}

                {question && (
                  <div className="question-card">
                    <div className="question-card-heading"><MessageSquare size={20} /><strong>Your interview question</strong></div>
                    <p>{question}</p>

                    <label className="interview-label" htmlFor="answer">Your answer</label>
                    <textarea id="answer" className="text-input answer-input" rows={5} value={answer} onChange={(event) => { setAnswer(event.target.value); setResult(null); setError(""); }} placeholder="Write your answer here..." disabled={loadingEvaluation} />

                    <button className="primary-button" onClick={evaluateAnswer} disabled={!answer.trim() || loadingEvaluation}>
                      <Sparkles size={16} /> {loadingEvaluation ? "Evaluating your answer..." : "Evaluate my answer"}
                    </button>

                    {result && (
                      <section className="evaluation-results">
                        <div className="evaluation-header">
                          <div>
                            <span className="interview-tag">AI EVALUATION</span>
                            <h3>Your results</h3>
                            <p className="muted">{getPerformance(result.score).message}</p>
                          </div>
                          <div className="score-gauge" style={{ background: `conic-gradient(#83caff ${Math.max(0, Math.min(100, result.score)) * 3.6}deg, var(--surface-hover) 0deg)` }}>
                            <div className="score-gauge-inner"><strong>{result.score}</strong><span>/100</span></div>
                          </div>
                        </div>

                        <div className="performance-label"><Trophy size={18} /><strong>{getPerformance(result.score).label}</strong></div>

                        <div className="evaluation-metrics">
                          {[
                            ["Relevance", result.relevance],
                            ["Accuracy", result.accuracy],
                            ["Communication", result.communication],
                            ["Completeness", result.completeness],
                          ].map(([label, score]) => (
                            <div className="evaluation-metric" key={label}>
                              <div className="evaluation-metric-heading"><span>{label}</span><strong>{score}/100</strong></div>
                              <div className="progress"><span style={{ width: `${Math.max(0, Math.min(100, Number(score) || 0))}%` }} /></div>
                            </div>
                          ))}
                        </div>

                        <div className="evaluation-feedback-grid">
                          {[
                            { title: "Your strengths", icon: CheckCircle, items: result.strengths, empty: "Keep practising to identify your strengths." },
                            { title: "Areas to improve", icon: Target, items: result.improvements, empty: "No additional improvements were provided." },
                          ].map(({ title, icon: Icon, items, empty }) => (
                            <div className="evaluation-feedback-card" key={title}>
                              <div className="evaluation-card-title"><Icon size={19} /><h4>{title}</h4></div>
                              {items.length ? <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p className="muted">{empty}</p>}
                            </div>
                          ))}
                        </div>

                        <div className="model-answer-card">
                          <div className="evaluation-card-title"><Lightbulb size={20} /><h4>Example answer</h4></div>
                          <p>{result.model_answer}</p>
                          <button className="primary-button" onClick={() => { setAnswer(result.model_answer); setResult(null); setError(""); }}>Use this answer</button>
                        </div>

                        <button className="primary-button practice-again-button" onClick={resetPractice}>
                          <RotateCcw size={16} /> Practise again
                        </button>
                      </section>
                    )}
                  </div>
                )}
              </section>

              {history.length > 0 && (
                <section className="panel interview-history">
                  <div className="section-heading">
                    <div><h3>Recent interview attempts</h3><p className="muted">Your scores from this browser session.</p></div>
                    <Clock size={21} />
                  </div>
                  {history.map((attempt) => (
                    <div className="history-row" key={attempt.id}>
                      <div className="history-icon"><Mic size={19} /></div>
                      <div className="history-details"><strong>{attempt.type}</strong><span>{attempt.role}</span><small>{attempt.date}</small></div>
                      <strong className="history-score">{attempt.score}/100</strong>
                    </div>
                  ))}
                </section>
              )}

              <div className="interview-tip">
                <Lightbulb size={20} />
                <div><strong>Interview tip</strong><p>Use real examples and explain what you did, why you did it, and what you learned from the experience.</p></div>
              </div>
            </section>
          )}

          {page === "My Syllabus" && renderPlaceholder(
            "My Syllabus",
            "YOUR LEARNING WORKSPACE",
            "Organise subjects, track topics and create a study plan that works for you.",
            GraduationCap,
            "Explore AI Tutor",
            "AI Tutor"
          )}

          {page === "AI Tutor" && renderPlaceholder(
            "AI Tutor",
            "YOUR PERSONAL STUDY COMPANION",
            "Understand concepts, ask questions and learn at your own pace.",
            Brain,
            "Practise with InterviewIQ",
            "InterviewIQ"
          )}

          {page === "Career Roadmap" && renderPlaceholder(
            "Career Roadmap",
            "PLAN YOUR FUTURE",
            "Turn your career ambitions into achievable learning milestones.",
            Target,
            "Improve interview skills",
            "InterviewIQ"
          )}

          {page === "Achievements" && renderPlaceholder(
            "Achievements",
            "RECOGNISE YOUR PROGRESS",
            "Celebrate your learning milestones and recognise how far you've come.",
            Trophy,
            "Start a practice session",
            "InterviewIQ"
          )}

          <footer>
            <span>LearnOS</span>
            <span>Made for curious minds.</span>
            <span><span className="online-indicator" /> Your learning workspace</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;