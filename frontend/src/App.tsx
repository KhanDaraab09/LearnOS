import { useState } from "react";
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

const navigation: { name: Page; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Syllabus", icon: BookOpen },
  { name: "AI Tutor", icon: Brain },
  { name: "InterviewIQ", icon: Mic },
  { name: "Career Roadmap", icon: Target },
  { name: "Achievements", icon: Trophy },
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
  const [dark, setDark] = useState(false);
  const [page, setPage] = useState<Page>("Overview");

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

  const averageScore =
    history.length > 0
      ? Math.round(
          history.reduce((total, attempt) => total + attempt.score, 0) /
            history.length
        )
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

  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <GraduationCap size={25} />
          </div>

          <span>
            Learn<span className="accent">OS</span>
          </span>
        </div>

        <p className="nav-caption">YOUR LEARNING SPACE</p>

        <nav className="navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "selected" : ""}`}
              onClick={() => setPage(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
              {name === "InterviewIQ" && history.length > 0 && (
                <span className="nav-badge">{history.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-card">
            <strong>🔥 Learning streak</strong>
            <h3>Keep going!</h3>
            <p>Small steps make a big difference.</p>
          </div>

          <div className="user-profile">
            <div className="avatar">S</div>
            <div>
              <strong>Student account</strong>
              <small>LearnOS learner</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            LearnOS <span>/</span> {page}
          </div>

          <button
            className="icon-button"
            onClick={() => setDark((previous) => !previous)}
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>

        <div className="content">
          {page === "Overview" && (
            <>
              <section className="welcome">
                <div>
                  <p className="eyebrow">
                    <Sparkles size={15} />
                    YOUR PERSONAL LEARNING HUB
                  </p>

                  <h1>
                    Make today <span className="accent">count.</span>
                  </h1>

                  <p className="muted">
                    Your learning journey starts with one small step.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setPage("InterviewIQ")}
                >
                  <Mic size={18} />
                  Practise interviews
                </button>
              </section>

              <section className="hero">
                <div className="hero-copy">
                  <span className="hero-label">
                    <Sparkles size={14} />
                    YOUR AI LEARNING COMPANION
                  </span>

                  <h2>
                    Learn smarter.
                    <br />
                    Go further.
                  </h2>

                  <p>
                    Build skills, practise interviews, and prepare for your
                    future with LearnOS.
                  </p>

                  <button
                    className="hero-button"
                    onClick={() => setPage("InterviewIQ")}
                  >
                    Try InterviewIQ
                  </button>
                </div>

                <div className="hero-art">
                  <Brain size={90} strokeWidth={1.3} />
                </div>
              </section>

              <section className="stats-grid">
                {[
                  { icon: "📚", title: "Topics completed", value: "12" },
                  { icon: "⏱️", title: "Study time", value: "8.5 hrs" },
                  { icon: "🎯", title: "Quiz accuracy", value: "86%" },
                  { icon: "🏆", title: "Achievements", value: "4" },
                ].map((stat) => (
                  <article className="stat-card" key={stat.title}>
                    <h3>
                      {stat.icon} {stat.title}
                    </h3>
                    <h2>{stat.value}</h2>
                  </article>
                ))}
              </section>

              <section className="panel">
                <h3>Ready for your next interview?</h3>

                <p className="muted">
                  Get AI feedback on your answers and improve your confidence.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setPage("InterviewIQ")}
                >
                  Start practising
                </button>
              </section>
            </>
          )}

          {page === "InterviewIQ" && (
            <section className="page-content interview-page">
              <p className="eyebrow">
                <Mic size={15} />
                YOUR PERSONAL AI INTERVIEW COACH
              </p>

              <h1>
                Meet <span className="accent">InterviewIQ.</span>
              </h1>

              <p className="muted">
                Practise interview questions and receive personalised AI feedback.
              </p>

              <div className="interview-hero">
                <div>
                  <span className="interview-badge">
                    <Sparkles size={14} />
                    POWERED BY GEMINI
                  </span>

                  <h2>
                    Prepare better.
                    <br />
                    Interview confidently.
                  </h2>

                  <p>
                    Answer a question and let your AI coach evaluate your
                    performance.
                  </p>
                </div>

                <div className="interview-hero-icon">
                  <Brain size={70} />
                </div>
              </div>

              <div className="practice-summary">
                <article className="panel practice-stat">
                  <TrendingUp size={22} />
                  <span>Attempts completed</span>
                  <strong>{history.length}</strong>
                </article>

                <article className="panel practice-stat">
                  <Target size={22} />
                  <span>Average score</span>
                  <strong>{history.length ? `${averageScore}/100` : "—"}</strong>
                </article>

                <article className="panel practice-stat">
                  <Trophy size={22} />
                  <span>Best score</span>
                  <strong>
                    {history.length
                      ? `${Math.max(...history.map((item) => item.score))}/100`
                      : "—"}
                  </strong>
                </article>
              </div>

              <h3 className="interview-section-title">
                Choose your interview
              </h3>

              <div className="interview-options">
                {interviewTypes.map((type) => {
                  const Icon =
                    type === "HR Interview"
                      ? Users
                      : type === "Technical Interview"
                        ? Code2
                        : MessageSquare;

                  return (
                    <article
                      className={`panel interview-option ${
                        interviewType === type ? "interview-option-selected" : ""
                      }`}
                      key={type}
                    >
                      <div className="interview-option-icon purple">
                        <Icon size={24} />
                      </div>

                      <h3>{type}</h3>

                      <p className="muted">
                        {type === "HR Interview"
                          ? "Practise introductions and behavioural questions."
                          : type === "Technical Interview"
                            ? "Test your technical knowledge and problem-solving."
                            : "Simulate an interview and review your answers."}
                      </p>

                      <button
                        className="primary-button"
                        onClick={() => chooseInterview(type)}
                      >
                        {interviewType === type ? "Selected" : "Choose"}
                      </button>
                    </article>
                  );
                })}
              </div>

              <section className="panel interview-practice">
                <h3>Your practice room</h3>
                <p className="muted">{interviewType}</p>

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
                  {loadingQuestion ? "Loading question..." : "Start interview"}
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
                      <MessageSquare size={20} />
                      <strong>Your interview question</strong>
                    </div>

                    <p>{question}</p>

                    <label className="interview-label" htmlFor="answer">
                      Your answer
                    </label>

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
                      placeholder="Write your answer here..."
                      disabled={loadingEvaluation}
                    />

                    <button
                      className="primary-button"
                      onClick={evaluateAnswer}
                      disabled={!answer.trim() || loadingEvaluation}
                    >
                      <Sparkles size={16} />
                      {loadingEvaluation
                        ? "Gemini is evaluating..."
                        : "Evaluate my answer"}
                    </button>

                    {result && (
                      <section className="evaluation-results">
                        <div className="evaluation-header">
                          <div>
                            <span className="interview-tag">
                              AI EVALUATION
                            </span>
                            <h3>Your results</h3>
                            <p className="muted">
                              {getPerformance(result.score).message}
                            </p>
                          </div>

                          <div
                            className="score-gauge"
                            style={{
                              background: `conic-gradient(#7657e8 ${
                                Math.max(0, Math.min(100, result.score)) * 3.6
                              }deg, #ece8f7 0deg)`,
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
                            className="primary-button"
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
                      <h3>Recent interview attempts</h3>
                      <p className="muted">
                        Your scores from this browser session.
                      </p>
                    </div>
                    <Clock size={21} />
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
                    Use real examples and explain what you did and what you
                    learned from the experience.
                  </p>
                </div>
              </div>
            </section>
          )}

          {page !== "Overview" && page !== "InterviewIQ" && (
            <section className="page-content">
              <p className="eyebrow">
                <GraduationCap size={15} /> LEARNOS
              </p>

              <h1>{page}</h1>

              <div className="panel">
                <h3>{page}</h3>
                <p className="muted">
                  This section will be developed in the next phase.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setPage("InterviewIQ")}
                >
                  Try InterviewIQ
                </button>
              </div>
            </section>
          )}

          <footer>
            LearnOS · Learn smarter. Build confidence. Shape your future.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;