import { useState } from "react";
import {
  BookOpen,
  Brain,
  LayoutDashboard,
  Map,
  Moon,
  Sun,
  Trophy,
  Clock,
  Flame,
  Plus,
  Sparkles,
  GraduationCap,
  Menu,
  X,
  Target,
  ArrowRight,
  CheckCircle,
  Mic,
  MessageSquare,
  Play,
  ChevronRight,
  Send,
  Code2,
  Users,
  Award,
  Lightbulb,
} from "lucide-react";

import { generateInterviewQuestion } from "./lib/api";
import "./App.css";

type Page =
  | "Overview"
  | "My Syllabus"
  | "AI Tutor"
  | "InterviewIQ"
  | "Career Roadmap"
  | "Achievements";

type InterviewType =
  | "HR Interview"
  | "Technical Interview"
  | "Mock Interview";

type InterviewAnswer = {
  question: string;
  answer: string;
};

const navigation: {
  name: Page;
  icon: typeof LayoutDashboard;
}[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Syllabus", icon: BookOpen },
  { name: "AI Tutor", icon: Brain },
  { name: "InterviewIQ", icon: Mic },
  { name: "Career Roadmap", icon: Map },
  { name: "Achievements", icon: Trophy },
];

const topics = [
  {
    name: "Introduction to Machine Learning",
    category: "Artificial Intelligence",
    progress: 75,
  },
  {
    name: "Python Data Structures",
    category: "Programming",
    progress: 45,
  },
  {
    name: "Probability & Statistics",
    category: "Mathematics",
    progress: 30,
  },
];

const careers = [
  {
    icon: "🤖",
    title: "AI Engineer",
    skills: "Python · Machine Learning · Deep Learning",
    description: "Build intelligent applications and AI-powered products.",
  },
  {
    icon: "📊",
    title: "Data Analyst",
    skills: "SQL · Python · Data Visualization",
    description: "Turn data into insights that support better decisions.",
  },
  {
    icon: "💻",
    title: "Web Developer",
    skills: "HTML · CSS · JavaScript · React",
    description: "Build useful and accessible web applications.",
  },
  {
    icon: "☁️",
    title: "Cloud Engineer",
    skills: "Cloud · Networking · DevOps",
    description: "Build and maintain reliable cloud infrastructure.",
  },
];

function App() {
  const [dark, setDark] = useState(false);
  const [activePage, setActivePage] = useState<Page>("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [goal, setGoal] = useState("");
  const [question, setQuestion] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);

  const [interviewType, setInterviewType] =
    useState<InterviewType | "">("");

  const [interviewRole, setInterviewRole] = useState("");
  const [interviewLevel, setInterviewLevel] = useState("Fresher");

  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewLoading, setInterviewLoading] = useState(false);
  const [interviewError, setInterviewError] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [answerHistory, setAnswerHistory] = useState<InterviewAnswer[]>([]);

  function navigate(page: Page) {
    setActivePage(page);
    setMenuOpen(false);
  }

  function askQuestion() {
    const value = question.trim();

    if (!value) return;

    setQuestions((previous) => [...previous, value]);
    setQuestion("");
  }

  function selectInterview(type: InterviewType) {
    setInterviewType(type);
    setInterviewStarted(false);
    setCurrentQuestion("");
    setInterviewError("");
    setAnswer("");
  }

  async function loadInterviewQuestion() {
    setInterviewLoading(true);
    setInterviewError("");
    setCurrentQuestion("");
    setAnswer("");
    setInterviewStarted(true);

    try {
      const result = await generateInterviewQuestion({
        interview_type: interviewType || "Mock Interview",
        role: interviewRole.trim() || "Software Engineer",
        experience_level: interviewLevel,
      });

      setCurrentQuestion(result.question);
    } catch (error: unknown) {
      setInterviewError(
        error instanceof Error
          ? error.message
          : "Could not connect to the interview server."
      );
    } finally {
      setInterviewLoading(false);
    }
  }

  function saveAnswer() {
    if (!answer.trim() || !currentQuestion) return;

    setAnswerHistory((previous) => [
      ...previous,
      {
        question: currentQuestion,
        answer: answer.trim(),
      },
    ]);

    setAnswer("");
    setInterviewError(
      "Your answer was saved in this browser session. AI evaluation is not connected yet."
    );
  }

  return (
    <div className={`app ${dark ? "dark" : ""}`}>
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">
            <GraduationCap size={25} />
          </div>

          <span>
            Learn<span className="accent">OS</span>
          </span>

          <button
            className="icon-button close-menu"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="nav-caption">YOUR LEARNING SPACE</p>

        <nav className="navigation">
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                activePage === name ? "selected" : ""
              }`}
              onClick={() => navigate(name)}
            >
              <Icon size={19} />
              <span>{name}</span>

              {name === "InterviewIQ" && (
                <span className="nav-badge">NEW</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="streak-card">
            <div className="streak-heading">
              <Flame size={19} />
              Learning streak
            </div>

            <h3>7 days 🔥</h3>
            <p>Small steps make a big difference.</p>

            <div className="week">
              {["M", "T", "W", "T", "F", "S", "S"].map(
                (day, index) => (
                  <span
                    className={index < 5 ? "day done" : "day"}
                    key={index}
                  >
                    {index < 5 ? "✓" : day}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="user-profile">
            <div className="avatar">S</div>

            <div>
              <strong>Student account</strong>
              <small>Free plan</small>
            </div>
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            LearnOS <span>/</span> {activePage}
          </div>

          <button
            className="icon-button"
            onClick={() => setDark((previous) => !previous)}
            aria-label="Toggle theme"
            title="Toggle light and dark mode"
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </header>

        <div className="content">
          {/* OVERVIEW */}
          {activePage === "Overview" && (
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
                    Every small step gets you closer to your goals.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => navigate("My Syllabus")}
                >
                  <Plus size={18} />
                  Add syllabus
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
                    Turn your syllabus into achievable goals with your
                    personal learning companion.
                  </p>

                  <button
                    className="hero-button"
                    onClick={() => navigate("AI Tutor")}
                  >
                    Meet your AI tutor
                    <ArrowRight size={17} />
                  </button>
                </div>

                <div className="hero-art" aria-hidden="true">
                  <Brain size={94} strokeWidth={1.3} />
                </div>
              </section>

              <section className="stats-grid">
                <article className="stat-card">
                  <div className="stat-icon purple">
                    <BookOpen size={21} />
                  </div>
                  <p>Topics completed</p>
                  <h2>12 <small>/ 30</small></h2>
                  <div className="progress">
                    <span style={{ width: "40%" }} />
                  </div>
                  <small>40% of your study plan</small>
                </article>

                <article className="stat-card">
                  <div className="stat-icon blue">
                    <Clock size={21} />
                  </div>
                  <p>Study time</p>
                  <h2>8.5 <small>hrs</small></h2>
                  <small>This week</small>
                </article>

                <article className="stat-card">
                  <div className="stat-icon orange">
                    <Target size={21} />
                  </div>
                  <p>Quiz accuracy</p>
                  <h2>86<small>%</small></h2>
                  <small>Great progress!</small>
                </article>

                <article className="stat-card">
                  <div className="stat-icon green">
                    <Trophy size={21} />
                  </div>
                  <p>Achievements</p>
                  <h2>4 <small>earned</small></h2>
                  <small>Keep reaching milestones</small>
                </article>
              </section>

              <section className="panel">
                <div className="section-heading">
                  <div>
                    <h3>Pick up where you left off</h3>
                    <p className="muted">
                      Your learning plan at a glance.
                    </p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => navigate("My Syllabus")}
                  >
                    View all <ChevronRight size={15} />
                  </button>
                </div>

                {topics.map((topic) => (
                  <div className="topic-row" key={topic.name}>
                    <div className="topic-icon">
                      <BookOpen size={20} />
                    </div>

                    <div className="topic-info">
                      <strong>{topic.name}</strong>
                      <small>{topic.category}</small>

                      <div className="progress">
                        <span style={{ width: `${topic.progress}%` }} />
                      </div>
                    </div>

                    <strong className="percentage">
                      {topic.progress}%
                    </strong>
                  </div>
                ))}
              </section>

              <section className="panel focus-panel">
                <div className="section-heading">
                  <div>
                    <h3>Today's focus</h3>
                    <p className="muted">
                      Set a small, achievable learning goal.
                    </p>
                  </div>
                  <Target size={22} />
                </div>

                <input
                  className="text-input"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  placeholder="e.g. Complete two Python lessons"
                />

                <p className="goal-status">
                  {goal
                    ? `Your goal: ${goal}`
                    : "What would you like to learn today?"}
                </p>
              </section>

              <section className="panel quick-interview">
                <div className="quick-interview-icon">
                  <Mic size={25} />
                </div>

                <div>
                  <h3>Ready for your next interview?</h3>
                  <p className="muted">
                    Practice with InterviewIQ, your personal interview coach.
                  </p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => navigate("InterviewIQ")}
                >
                  Try InterviewIQ <ArrowRight size={16} />
                </button>
              </section>
            </>
          )}

          {/* SYLLABUS */}
          {activePage === "My Syllabus" && (
            <section className="page-content">
              <p className="eyebrow">
                <BookOpen size={15} /> YOUR STUDY MATERIAL
              </p>

              <h1>
                My <span className="accent">syllabus.</span>
              </h1>

              <p className="muted">
                Organize your subjects and track your learning.
              </p>

              <div className="panel upload-panel">
                <div className="upload-icon">
                  <Plus size={28} />
                </div>

                <h3>Bring your syllabus to life</h3>

                <p className="muted">
                  Upload functionality will be connected to the backend
                  in a future phase.
                </p>

                <button
                  className="primary-button"
                  onClick={() =>
                    window.alert(
                      "Syllabus upload is planned for a future phase."
                    )
                  }
                >
                  <Plus size={18} /> Upload syllabus
                </button>
              </div>

              <div className="panel">
                <h3>Sample learning plan</h3>

                {topics.map((topic) => (
                  <div className="topic-row" key={topic.name}>
                    <div className="topic-icon">
                      <BookOpen size={20} />
                    </div>
                    <div className="topic-info">
                      <strong>{topic.name}</strong>
                      <small>{topic.category}</small>
                    </div>
                    <strong className="percentage">
                      {topic.progress}%
                    </strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* AI TUTOR */}
          {activePage === "AI Tutor" && (
            <section className="page-content">
              <p className="eyebrow">
                <Brain size={15} /> YOUR PERSONAL AI COMPANION
              </p>

              <h1>
                Your AI <span className="accent">tutor.</span>
              </h1>

              <p className="muted">
                Ask questions and explore new concepts.
              </p>

              <div className="panel chat-panel">
                <div className="chat-welcome">
                  <div className="upload-icon">
                    <Brain size={30} />
                  </div>

                  <h3>Hi there, learner! 👋</h3>

                  <p className="muted">
                    Your AI tutor interface is ready. We'll connect the
                    AI engine next.
                  </p>
                </div>

                {questions.map((item, index) => (
                  <div className="question-bubble" key={index}>
                    {item}
                  </div>
                ))}

                <div className="chat-input">
                  <input
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") askQuestion();
                    }}
                    placeholder="Ask a learning question..."
                  />

                  <button
                    className="primary-button"
                    onClick={askQuestion}
                  >
                    <Send size={16} /> Send
                  </button>
                </div>

                <p className="muted chat-note">
                  AI responses are not connected yet.
                </p>
              </div>
            </section>
          )}

          {/* INTERVIEWIQ */}
          {activePage === "InterviewIQ" && (
            <section className="page-content interview-page">
              <p className="eyebrow">
                <Mic size={15} /> YOUR PERSONAL AI INTERVIEW COACH
              </p>

              <h1>
                Meet <span className="accent">InterviewIQ.</span>
              </h1>

              <p className="muted">
                Practice with purpose. Build confidence. Prepare for your
                next opportunity.
              </p>

              <div className="interview-hero">
                <div>
                  <span className="interview-badge">
                    <Sparkles size={14} /> YOUR CAREER ADVANTAGE
                  </span>

                  <h2>
                    Big interview.
                    <br />
                    Calm confidence.
                  </h2>

                  <p>
                    Practice interview questions, improve your answers,
                    and prepare for your dream role.
                  </p>
                </div>

                <div className="interview-hero-icon">
                  <Brain size={76} strokeWidth={1.3} />
                </div>
              </div>

              <h3 className="interview-section-title">
                Choose your interview
              </h3>

              <div className="interview-options">
                <article className="panel interview-option">
                  <div className="interview-option-icon purple">
                    <Users size={24} />
                  </div>

                  <span className="interview-tag">FOR EVERY CAREER</span>
                  <h3>HR Interview</h3>

                  <p className="muted">
                    Practice introductions, strengths, teamwork, and recruiter
                    questions.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => selectInterview("HR Interview")}
                  >
                    Prepare for HR <ArrowRight size={16} />
                  </button>
                </article>

                <article className="panel interview-option">
                  <div className="interview-option-icon blue">
                    <Code2 size={24} />
                  </div>

                  <span className="interview-tag">TEST YOUR KNOWLEDGE</span>
                  <h3>Technical Interview</h3>

                  <p className="muted">
                    Practice programming, technical concepts, and role-specific
                    questions.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => selectInterview("Technical Interview")}
                  >
                    Practice technical <ArrowRight size={16} />
                  </button>
                </article>

                <article className="panel interview-option">
                  <div className="interview-option-icon orange">
                    <MessageSquare size={24} />
                  </div>

                  <span className="interview-tag">BUILD CONFIDENCE</span>
                  <h3>Mock Interview</h3>

                  <p className="muted">
                    Practice a simulated interview and review your answers.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => selectInterview("Mock Interview")}
                  >
                    Start practice <ArrowRight size={16} />
                  </button>
                </article>
              </div>

              <div className="panel interview-practice">
                <div className="section-heading">
                  <div>
                    <h3>Your practice room</h3>

                    <p className="muted">
                      {interviewType
                        ? `Selected: ${interviewType}`
                        : "Choose an interview type to personalize your practice."}
                    </p>
                  </div>

                  <Mic size={23} />
                </div>

                <label className="interview-label" htmlFor="interview-role">
                  Target job role
                </label>

                <input
                  id="interview-role"
                  className="text-input"
                  value={interviewRole}
                  onChange={(event) => setInterviewRole(event.target.value)}
                  placeholder="e.g. Junior Software Engineer"
                />

                <label className="interview-label" htmlFor="interview-level">
                  Experience level
                </label>

                <select
                  id="interview-level"
                  className="text-input"
                  value={interviewLevel}
                  onChange={(event) => setInterviewLevel(event.target.value)}
                >
                  <option value="Fresher">Fresher / Student</option>
                  <option value="Entry-level">Entry level</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Experienced">Experienced</option>
                </select>

                <button
                  className="primary-button interview-start"
                  onClick={loadInterviewQuestion}
                  disabled={interviewLoading}
                >
                  <Play size={16} />
                  {interviewLoading
                    ? "Preparing question..."
                    : "Start interview session"}
                </button>

                {interviewError && (
                  <div className="interview-feedback" role="alert">
                    <X size={20} />
                    <div>
                      <strong>Interview status</strong>
                      <p>{interviewError}</p>
                    </div>
                  </div>
                )}

                {interviewStarted &&
                  !interviewLoading &&
                  !interviewError && (
                    <div className="interview-feedback">
                      <CheckCircle size={20} />
                      <div>
                        <strong>Practice session started</strong>
                        <p>
                          {interviewType || "Mock Interview"} ·{" "}
                          {interviewRole.trim() || "Software Engineer"} ·{" "}
                          {interviewLevel}
                        </p>
                      </div>
                    </div>
                  )}

                {currentQuestion && (
                  <div className="question-card">
                    <div className="question-card-heading">
                      <MessageSquare size={20} />
                      <strong>Your interview question</strong>
                    </div>

                    <p>{currentQuestion}</p>

                    <label
                      className="interview-label"
                      htmlFor="interview-answer"
                    >
                      Your answer
                    </label>

                    <textarea
                      id="interview-answer"
                      className="text-input answer-input"
                      value={answer}
                      onChange={(event) => setAnswer(event.target.value)}
                      placeholder="Write your answer here..."
                      rows={5}
                    />

                    <button
                      className="primary-button"
                      onClick={saveAnswer}
                      disabled={!answer.trim()}
                    >
                      Save answer <CheckCircle size={16} />
                    </button>

                    <p className="muted chat-note">
                      AI answer evaluation will be added next.
                    </p>
                  </div>
                )}

                {answerHistory.length > 0 && (
                  <div className="answer-history">
                    <h3>Answers in this session</h3>

                    {answerHistory.map((item, index) => (
                      <div className="answer-history-item" key={index}>
                        <strong>Question {index + 1}</strong>
                        <p>{item.question}</p>
                        <small>{item.answer}</small>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="interview-tip">
                <Lightbulb size={20} />

                <div>
                  <strong>Interview tip</strong>
                  <p>
                    Use specific examples when describing your experience.
                    Explain the situation, your actions, and the result.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* CAREER ROADMAP */}
          {activePage === "Career Roadmap" && (
            <section className="page-content">
              <p className="eyebrow">
                <Map size={15} /> YOUR FUTURE, MAPPED OUT
              </p>

              <h1>
                Build your <span className="accent">future.</span>
              </h1>

              <p className="muted">
                Explore career paths and the skills they require.
              </p>

              <div className="career-grid">
                {careers.map((career) => (
                  <article className="panel career-card" key={career.title}>
                    <div className="career-emoji">{career.icon}</div>
                    <h3>{career.title}</h3>
                    <p className="muted">{career.description}</p>
                    <div className="career-skills">{career.skills}</div>

                    <button
                      className="text-button"
                      onClick={() => setGoal(career.title)}
                    >
                      Explore pathway <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
              </div>

              {goal && (
                <div className="panel">
                  <h3>Selected career goal</h3>
                  <p className="muted">{goal}</p>
                </div>
              )}
            </section>
          )}

          {/* ACHIEVEMENTS */}
          {activePage === "Achievements" && (
            <section className="page-content">
              <p className="eyebrow">
                <Trophy size={15} /> YOUR PROGRESS
              </p>

              <h1>
                Your <span className="accent">achievements.</span>
              </h1>

              <p className="muted">
                Celebrate every step of your learning journey.
              </p>

              <div className="panel achievements-panel">
                {[
                  {
                    icon: "🌱",
                    name: "First Steps",
                    description: "Started your learning journey",
                  },
                  {
                    icon: "🔥",
                    name: "On a Roll",
                    description: "Built a seven-day streak",
                  },
                  {
                    icon: "🎯",
                    name: "Focused Learner",
                    description: "Completed your first quiz",
                  },
                  {
                    icon: "📚",
                    name: "Knowledge Seeker",
                    description: "Explored multiple topics",
                  },
                ].map((badge) => (
                  <div className="badge-row" key={badge.name}>
                    <span>{badge.icon}</span>

                    <div>
                      <strong>{badge.name}</strong>
                      <small>{badge.description}</small>
                    </div>

                    <Award size={19} />
                  </div>
                ))}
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