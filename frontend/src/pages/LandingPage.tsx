import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

interface LandingPageProps {
  dark: boolean;
  onToggleTheme: (event?: React.MouseEvent<HTMLButtonElement>) => void;
  onNavigate: (page: "Overview" | "My Syllabus" | "AI Tutor" | "InterviewIQ" | "Career Roadmap" | "Achievements") => void;
}

export function LandingPage({ dark, onToggleTheme, onNavigate }: LandingPageProps) {
  const { user, openAuthModal, logout } = useAuth();
  // 3D Revolving Deck Carousel State
  const [currentDeckIndex, setCurrentDeckIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const totalDeckCards = 3;

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Audio Demo Session State
  const [audioActive, setAudioActive] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Auto-cycle the 3D deck carousel every 4.8 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentDeckIndex((prev) => (prev + 1) % totalDeckCards);
    }, 4800);
    return () => clearInterval(interval);
  }, [isPaused]);

  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => (prev === idx ? null : idx));
  };

  const copySnippet = () => {
    const snippet = `async def hybrid_retrieve(query: str, top_k: int = 5):
    dense_vec = await embed_model.aencode(query)
    docs = await vector_store.similarity_search(dense_vec, k=top_k)
    return reranker.rank(query=query, documents=docs)`;
    navigator.clipboard.writeText(snippet);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className={`learnos-landing ${dark ? "dark" : ""}`}>
      {/* Ambient Atmospheric Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-blue-400 dark:bg-primary-container rounded-full blur-[160px] opacity-25 dark:opacity-30 animate-ambient-1" />
        <div className="absolute top-[700px] -right-32 w-[480px] h-[480px] bg-lime-300 dark:bg-secondary-fixed rounded-full blur-[180px] opacity-20 dark:opacity-20 animate-ambient-2" />
        <div className="absolute top-[1600px] -left-20 w-[520px] h-[520px] bg-blue-400 dark:bg-primary-container rounded-full blur-[190px] opacity-20 dark:opacity-20 animate-ambient-1" />
        <div className="absolute bottom-20 left-1/3 w-[520px] h-[520px] bg-lime-300 dark:bg-secondary-fixed rounded-full blur-[190px] opacity-25 dark:opacity-20 animate-ambient-2" />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-transparent to-lime-50/30 dark:from-primary-container/10 dark:via-transparent dark:to-secondary-fixed/5 pointer-events-none" />
      </div>

      {/* Header / Navigation Bar */}
      <header className="top-0 sticky z-50 bg-white/90 dark:bg-surface/90 backdrop-blur-md border-b border-slate-200 dark:border-outline-variant/30 shadow-sm transition-colors duration-200">
        <div className="flex justify-between items-center w-full px-6 md:px-12 max-w-7xl mx-auto h-16">
          {/* Brand Logo */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-3 group bg-transparent border-none p-0 cursor-pointer text-left"
          >
            <div className="relative h-11 flex items-center justify-center p-0.5 group-hover:scale-105 transition-transform duration-300">
              <img
                alt="LearnOS Logo"
                className="h-10 w-auto max-w-[130px] object-contain drop-shadow"
                src={dark ? "/images/learnos-logo.png" : "/images/learnos-logo-light.png"}
              />
            </div>
            <span className="text-xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white tracking-tight group-hover:text-blue-500 dark:group-hover:text-primary transition-colors">
              LearnOS
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection("features")}
              className="text-blue-600 dark:text-primary font-medium font-mono text-xs border-b-2 border-blue-600 dark:border-primary pb-0.5 bg-transparent border-t-0 border-x-0 cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection("interviewiq")}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white font-mono text-xs transition-colors flex items-center gap-1.5 bg-transparent border-none cursor-pointer"
            >
              <span>InterviewIQ</span>
              <span className="relative flex h-2 w-2">
                <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
              </span>
            </button>
            <button
              onClick={() => scrollToSection("for-students")}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white font-mono text-xs transition-colors bg-transparent border-none cursor-pointer"
            >
              AI Tutor
            </button>
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white font-mono text-xs transition-colors bg-transparent border-none cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection("faq")}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white font-mono text-xs transition-colors bg-transparent border-none cursor-pointer"
            >
              FAQ
            </button>
          </nav>

          {/* Trailing Action Controls */}
          <div className="flex items-center gap-3">
            {/* Light / Dark Theme Toggle Button */}
            <button
              aria-label={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="dynamic-theme-toggle flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-slate-100 hover:bg-slate-200 dark:bg-surface-container-high/60 dark:hover:bg-surface-container-high text-slate-700 dark:text-slate-200 transition-all active:scale-95 text-xs font-mono cursor-pointer shadow-sm"
              onClick={(e) => onToggleTheme(e)}
              title={dark ? "Switch to Light Mode (Sun)" : "Switch to Dark Mode (Moon)"}
            >
              {dark ? (
                <span
                  key="moon-icon"
                  className="theme-icon-animated moon-icon material-symbols-outlined text-[18px] text-blue-300"
                >
                  dark_mode
                </span>
              ) : (
                <span
                  key="sun-icon"
                  className="theme-icon-animated sun-icon material-symbols-outlined text-[18px] text-amber-500"
                >
                  light_mode
                </span>
              )}
              <span className="font-semibold text-[11px] tracking-wide">{dark ? "Dark" : "Light"}</span>
            </button>

            {/* User Profile / Auth Actions */}
            {user ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigate("Overview")}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-white dark:bg-surface-container-high/60 hover:bg-slate-50 dark:hover:bg-surface-container-high text-slate-800 dark:text-slate-100 transition-all font-mono text-xs cursor-pointer shadow-sm"
                  title={`Signed in as ${user.name}`}
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-5 h-5 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[100px] truncate font-medium">
                    {user.name.split(" ")[0]}
                  </span>
                </button>
                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 cursor-pointer"
                  onClick={() => onNavigate("Overview")}
                >
                  <span className="material-symbols-outlined text-[16px]">bolt</span>
                  <span>Workspace</span>
                </button>
                <button
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-slate-100 dark:bg-surface-container-high/40 text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 font-mono text-xs cursor-pointer transition-colors"
                  onClick={() => logout()}
                  title="Sign Out"
                >
                  <span className="material-symbols-outlined text-[16px] leading-none">logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  className="font-mono text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-transparent hover:bg-slate-100 dark:hover:bg-surface-container-high text-slate-700 dark:text-slate-200 transition-all active:scale-95 cursor-pointer"
                  onClick={() => openAuthModal("signin")}
                >
                  Sign In
                </button>
                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 cursor-pointer"
                  onClick={() => openAuthModal("signup")}
                >
                  <span className="material-symbols-outlined text-[16px]">person_add</span>
                  <span>Create Account</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section className="relative pt-14 pb-20 md:pt-20 md:pb-28 px-6 md:px-12 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Value Proposition & CTAs */}
            <div className="lg:col-span-6 flex flex-col items-start space-y-6">
              {/* Next-Gen Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel border border-slate-200 dark:border-outline-variant/40 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
                </span>
                <span className="font-mono text-[11px] font-bold text-lime-700 dark:text-secondary-fixed tracking-wide uppercase">
                  ⚡ Next-Gen AI Learning Workspace
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl md:text-6xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white tracking-tight leading-tight m-0">
                Your Learning.
                <br />
                <span className="inline-flex items-center">
                  <span className="bg-gradient-to-r from-blue-600 via-blue-400 to-lime-500 dark:from-primary-fixed dark:via-primary dark:to-secondary-fixed bg-clip-text text-transparent inline-block overflow-hidden whitespace-nowrap align-bottom typing-reimagined">
                    Reimagined.
                  </span>
                  <span className="typing-caret bg-lime-500 dark:bg-secondary-fixed" />
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed m-0">
                Meet your personal AI-powered learning workspace. Master difficult concepts,
                organize your studies, practice real-time interviews, and build your engineering
                career—all unified into a single cognitive operating system.
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto">
                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-6 py-3.5 rounded-lg flex items-center gap-2.5 shadow-lg active:scale-95 cursor-pointer"
                  onClick={() => {
                    if (user) {
                      onNavigate("Overview");
                    } else {
                      openAuthModal("signup");
                    }
                  }}
                >
                  <span className="material-symbols-outlined text-[20px]">bolt</span>
                  <span>{user ? "Deploy LearnOS Workspace" : "Get Started Free (Google / Email)"}</span>
                </button>
                <button
                  className="glass-panel text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-primary hover:border-blue-400 dark:hover:border-primary-container/80 transition-all font-mono text-xs font-semibold px-6 py-3.5 rounded-lg flex items-center gap-2 cursor-pointer border"
                  onClick={() => scrollToSection("features")}
                >
                  <span className="material-symbols-outlined text-[20px]">explore</span>
                  <span>Explore Features</span>
                </button>
              </div>

              {/* Live Metric Strip */}
              <div className="pt-4 flex items-center gap-6 text-xs font-mono text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-outline-variant/30 w-full">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-lime-500 text-[18px]">verified</span>
                  <span>Gemini 3.5 Flash Powered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500 text-[18px]">graphic_eq</span>
                  <span>Hindi & Hinglish Spoken AI</span>
                </div>
              </div>
            </div>

            {/* Right Column: Dynamic Cycling Showcase / 3D Submerged Deck */}
            <div
              className="lg:col-span-6"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="relative rounded-2xl glass-panel border border-blue-400/40 dark:border-primary/40 shadow-2xl cobalt-glow overflow-hidden bg-white/95 dark:bg-surface-container-lowest/95 backdrop-blur-xl border-lime-500/30">
                {/* Window Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-outline-variant/30 bg-slate-100/80 dark:bg-surface-container-high/50">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                      <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                      <span className="w-3 h-3 rounded-full bg-lime-500 inline-block" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 pl-1">
                      <span className="material-symbols-outlined text-[15px] text-blue-600 dark:text-primary animate-pulse">
                        terminal
                      </span>
                      LearnOS Core // Active Kernel
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-lime-500/15 dark:bg-secondary-fixed/15 border border-lime-600/30 dark:border-secondary-fixed/40 text-lime-700 dark:text-secondary-fixed font-bold flex items-center gap-1.5">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-lime-500 dark:bg-secondary-fixed" />
                      </span>
                      SYNCED
                    </span>
                  </div>
                </div>

                {/* Interactive Navigation Tabs */}
                <div className="flex items-center justify-between px-3 md:px-4 py-2 border-b border-slate-200/80 dark:border-outline-variant/20 bg-slate-50 dark:bg-surface-container-lowest/80 text-[11px] font-mono gap-1.5 overflow-x-auto">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] cursor-pointer ${
                        currentDeckIndex === 0
                          ? "bg-blue-100 dark:bg-primary-container/40 text-blue-700 dark:text-primary-fixed border border-blue-200 dark:border-primary/40 shadow-sm font-semibold"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent bg-transparent"
                      }`}
                      onClick={() => setCurrentDeckIndex(0)}
                    >
                      <span className="material-symbols-outlined text-[14px]">graphic_eq</span>
                      01 Voice Sparring
                    </button>
                    <button
                      className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] cursor-pointer ${
                        currentDeckIndex === 1
                          ? "bg-blue-100 dark:bg-primary-container/40 text-blue-700 dark:text-primary-fixed border border-blue-200 dark:border-primary/40 shadow-sm font-semibold"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent bg-transparent"
                      }`}
                      onClick={() => setCurrentDeckIndex(1)}
                    >
                      <span className="material-symbols-outlined text-[14px]">auto_stories</span>
                      02 AI Syllabus
                    </button>
                    <button
                      className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] cursor-pointer ${
                        currentDeckIndex === 2
                          ? "bg-blue-100 dark:bg-primary-container/40 text-blue-700 dark:text-primary-fixed border border-blue-200 dark:border-primary/40 shadow-sm font-semibold"
                          : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent bg-transparent"
                      }`}
                      onClick={() => setCurrentDeckIndex(2)}
                    >
                      <span className="material-symbols-outlined text-[14px]">monitoring</span>
                      03 Progress Dashboard
                    </button>
                  </div>

                  <div className="hidden sm:flex items-center gap-1 text-slate-500 dark:text-outline text-[10px] shrink-0 font-mono">
                    <button
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-surface-container-high transition-colors text-slate-600 dark:text-slate-300 bg-transparent border-none cursor-pointer"
                      onClick={() =>
                        setCurrentDeckIndex((prev) => (prev - 1 + totalDeckCards) % totalDeckCards)
                      }
                      title="Previous Card"
                    >
                      <span className="material-symbols-outlined text-[14px]">chevron_left</span>
                    </button>
                    <span className="px-1 text-slate-700 dark:text-slate-300 font-semibold">
                      {currentDeckIndex + 1} / {totalDeckCards}
                    </span>
                    <button
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-surface-container-high transition-colors text-slate-600 dark:text-slate-300 bg-transparent border-none cursor-pointer"
                      onClick={() => setCurrentDeckIndex((prev) => (prev + 1) % totalDeckCards)}
                      title="Next Card"
                    >
                      <span className="material-symbols-outlined text-[14px]">chevron_right</span>
                    </button>
                  </div>
                </div>

                {/* 3D Card Stack Container */}
                <div className="deck-viewport relative p-4 md:p-5 min-h-[465px] md:min-h-[445px] overflow-hidden">
                  {/* CARD 0: Voice Sparring & AI Audio Assistant */}
                  <div
                    className={`deck-card absolute inset-x-4 md:inset-x-5 top-4 md:top-5 rounded-xl bg-white dark:bg-surface-container-lowest border border-lime-500/40 dark:border-secondary-fixed/35 p-4 md:p-5 shadow-xl flex flex-col justify-between ${
                      currentDeckIndex === 0
                        ? "card-active"
                        : currentDeckIndex === 1
                        ? "card-submerged-2"
                        : "card-submerged-1"
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-outline-variant/30">
                        <div className="flex items-center gap-2.5">
                          <div className="relative w-9 h-9 rounded-lg bg-lime-500/15 dark:bg-secondary-fixed/15 border border-lime-500/40 flex items-center justify-center text-lime-600 dark:text-secondary-fixed">
                            <span className="mic-ripple-1 absolute inset-0 rounded-lg bg-lime-400/25" />
                            <span className="mic-ripple-2 absolute inset-0 rounded-lg bg-lime-400/20" />
                            <span className="material-symbols-outlined text-[20px] relative z-10">
                              mic
                            </span>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white font-['Space_Grotesk'] flex items-center gap-1.5">
                              InterviewIQ Voice Sparring
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-lime-500/20 text-lime-700 dark:text-secondary-fixed font-bold">
                                FLAGSHIP AUDIO
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              Low-latency duplex voice sparring session
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-blue-100 dark:bg-primary-container/40 text-blue-700 dark:text-primary-fixed border border-blue-200 dark:border-primary/30 font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" /> &lt;180ms latency
                        </span>
                      </div>

                      {/* Active Speech Bubble */}
                      <div className="p-3 rounded-lg bg-blue-50/70 dark:bg-surface-container-high/30 border border-blue-200 dark:border-primary/25 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono text-blue-600 dark:text-primary font-semibold">
                          <span className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-[13px]">smart_toy</span>
                            Senior Staff Distributed Systems Interviewer
                          </span>
                          <span className="text-slate-400">Live Audio Transcribe</span>
                        </div>
                        <p className="text-xs text-slate-900 dark:text-slate-200 font-medium leading-relaxed m-0">
                          "Simulating Senior Staff Distributed Systems interview: Explain Raft consensus partition tolerances."
                        </p>
                      </div>

                      {/* Animated Equalizer Visualizer */}
                      <div className="p-3.5 rounded-lg bg-slate-900 dark:bg-surface-container-lowest text-slate-100 border border-slate-800 dark:border-outline-variant/30 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono pb-1 border-b border-slate-800">
                          <span className="text-lime-400 dark:text-secondary-fixed flex items-center gap-1.5 font-semibold">
                            <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping" />
                            Neural Vocoder: Active 48kHz Stream
                          </span>
                          <span className="text-slate-400">Jitter: &lt;3ms // SNR: 46dB</span>
                        </div>
                        <div className="flex items-end justify-center gap-1.5 h-14 w-full py-1">
                          <div className="eq-bar w-1.5 rounded-full bg-lime-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-lime-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-sky-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-blue-500" />
                          <div className="eq-bar w-1.5 rounded-full bg-lime-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-lime-300" />
                          <div className="eq-bar w-1.5 rounded-full bg-lime-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-sky-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-blue-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-lime-400" />
                          <div className="eq-bar w-1.5 rounded-full bg-lime-500" />
                          <div className="eq-bar w-1.5 rounded-full bg-sky-300" />
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded bg-lime-500/15 dark:bg-secondary-fixed/15 text-lime-700 dark:text-secondary-fixed font-bold border border-lime-500/30">
                          Precision: 96%
                        </span>
                        <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-primary-container/30 text-blue-700 dark:text-primary font-medium border border-blue-200 dark:border-primary/20">
                          Pitch Modulated
                        </span>
                      </div>
                      <button
                        className="lime-glow-btn px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        onClick={() => onNavigate("InterviewIQ")}
                      >
                        Try InterviewIQ
                        <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>

                  {/* CARD 1: AI Engineering Master Class & Adaptive Syllabus */}
                  <div
                    className={`deck-card absolute inset-x-4 md:inset-x-5 top-4 md:top-5 rounded-xl bg-white dark:bg-surface-container-lowest border border-blue-400/40 dark:border-primary/40 p-4 md:p-5 shadow-xl flex flex-col justify-between ${
                      currentDeckIndex === 1
                        ? "card-active"
                        : currentDeckIndex === 2
                        ? "card-submerged-2"
                        : "card-submerged-1"
                    }`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-outline-variant/30">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-blue-600/10 dark:bg-primary-container/30 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-primary">
                            <span className="material-symbols-outlined text-[20px]">
                              account_tree
                            </span>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white font-['Space_Grotesk'] flex items-center gap-1.5">
                              AI Engineering Master Class
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-700 dark:text-primary-fixed font-bold">
                                ADAPTIVE TRACK
                              </span>
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              Dynamic curriculum compiler & spaced recall engine
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-lime-700 dark:text-secondary-fixed text-[11px] font-bold px-2 py-0.5 rounded bg-lime-500/15 border border-lime-500/30">
                          82% Mastery
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div className="p-3 rounded-lg bg-slate-50 dark:bg-surface-container-high/30 border border-slate-200 dark:border-outline-variant/30 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-slate-800 dark:text-slate-200 font-semibold flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px] text-blue-600 dark:text-primary">
                              trending_up
                            </span>
                            Syllabus Velocity
                          </span>
                          <span className="text-lime-700 dark:text-secondary-fixed font-bold">
                            +89% Retention vs Baseline
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-surface-container-high h-2.5 rounded-full overflow-hidden">
                          <div className="bg-gradient-to-r from-blue-600 via-indigo-500 to-lime-400 h-full rounded-full w-[82%] relative" />
                        </div>
                      </div>

                      {/* 4 Module Breakdown */}
                      <div className="space-y-1.5 font-mono text-[11px]">
                        <div className="p-2 rounded bg-slate-50 dark:bg-surface-container-high/40 border border-slate-200 dark:border-outline-variant/20 flex items-center justify-between">
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            M1: Foundations & LLM Architecture
                          </span>
                          <span className="text-lime-600 dark:text-secondary-fixed text-[10px] font-semibold">
                            Mastered ✓
                          </span>
                        </div>
                        <div className="p-2 rounded bg-slate-50 dark:bg-surface-container-high/40 border border-slate-200 dark:border-outline-variant/20 flex items-center justify-between">
                          <span className="text-slate-800 dark:text-slate-200 font-medium">
                            M2: RAG & Vector DBs
                          </span>
                          <span className="text-lime-600 dark:text-secondary-fixed text-[10px] font-semibold">
                            Mastered ✓
                          </span>
                        </div>
                        <div className="p-2 rounded bg-lime-500/10 dark:bg-secondary-fixed/10 border border-lime-500/40 dark:border-secondary-fixed/40 flex items-center justify-between">
                          <span className="text-lime-800 dark:text-secondary-fixed font-semibold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
                            M3: Autonomous Agents & Tool Calling
                          </span>
                          <span className="text-blue-600 dark:text-primary text-[10px] font-semibold">
                            In Progress ⚡
                          </span>
                        </div>
                        <div className="p-2 rounded bg-slate-50 dark:bg-surface-container-high/40 border border-slate-200 dark:border-outline-variant/20 flex items-center justify-between">
                          <span className="text-slate-600 dark:text-slate-400">
                            M4: Production vLLM & KV Cache
                          </span>
                          <span className="text-slate-400 dark:text-outline text-[10px]">
                            Queued
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between text-[10px] font-mono text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[13px] text-amber-500">
                          alarm
                        </span>
                        Exam Countdown: <strong>3d 14h</strong>
                      </span>
                      <button
                        className="lime-glow-btn px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        onClick={() => onNavigate("My Syllabus")}
                      >
                        Open Syllabus
                        <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>

                  {/* CARD 2: Cognitive Velocity & Mastery Analytics */}
                  <div
                    className={`deck-card absolute inset-x-4 md:inset-x-5 top-4 md:top-5 rounded-xl bg-white dark:bg-surface-container-lowest border border-slate-300 dark:border-outline-variant/40 p-4 md:p-5 shadow-xl flex flex-col justify-between ${
                      currentDeckIndex === 2
                        ? "card-active"
                        : currentDeckIndex === 0
                        ? "card-submerged-2"
                        : "card-submerged-1"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-outline-variant/30">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-blue-600/10 dark:bg-primary-container/30 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-primary">
                            <span className="material-symbols-outlined text-[20px]">insights</span>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white font-['Space_Grotesk'] flex items-center gap-1.5">
                              Cognitive Velocity & Mastery Analytics
                            </div>
                            <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              Adaptive spaced retention & weekly milestones
                            </div>
                          </div>
                        </div>
                        <span className="font-mono text-lime-700 dark:text-secondary-fixed text-[10px] font-semibold flex items-center gap-1 px-2 py-0.5 rounded bg-lime-500/15 dark:bg-secondary-fixed/15 border border-lime-500/30 dark:border-secondary-fixed/30">
                          <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
                          94.8% Sync
                        </span>
                      </div>

                      {/* Donut Chart + Weekly Bar Chart */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-stretch">
                        <div className="md:col-span-5 p-2.5 rounded-lg bg-slate-50 dark:bg-surface-container-high/30 border border-slate-200 dark:border-outline-variant/30 flex flex-col justify-between">
                          <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 font-semibold mb-1 flex items-center justify-between">
                            <span>Mastery Breakdown</span>
                            <span className="text-blue-600 dark:text-primary font-bold">Active</span>
                          </div>
                          <div className="flex items-center gap-2.5 my-auto">
                            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                                <path
                                  className="text-slate-200 dark:text-slate-800"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                />
                                <path
                                  className="text-lime-500 dark:text-secondary-fixed"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeDasharray="42, 100"
                                  strokeLinecap="round"
                                  strokeWidth="4"
                                />
                                <path
                                  className="text-blue-600 dark:text-primary"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeDasharray="33, 100"
                                  strokeDashoffset="-42"
                                  strokeLinecap="round"
                                  strokeWidth="4"
                                />
                                <path
                                  className="text-sky-400"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeDasharray="25, 100"
                                  strokeDashoffset="-75"
                                  strokeLinecap="round"
                                  strokeWidth="4"
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-[11px] font-bold font-mono text-slate-950 dark:text-white leading-none">
                                  88%
                                </span>
                                <span className="text-[7px] font-mono text-slate-500 dark:text-slate-400 uppercase leading-none mt-0.5">
                                  Total
                                </span>
                              </div>
                            </div>
                            <div className="space-y-1 font-mono text-[9px] min-w-0 flex-1">
                              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                                <span className="flex items-center gap-1 truncate">
                                  <span className="w-1.5 h-1.5 rounded-full bg-lime-500 shrink-0" />
                                  LLM Kernels
                                </span>
                                <span className="font-bold text-lime-700 dark:text-secondary-fixed ml-1">
                                  42%
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                                <span className="flex items-center gap-1 truncate">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-primary shrink-0" />
                                  Sys Design
                                </span>
                                <span className="font-bold text-blue-600 dark:text-primary ml-1">
                                  33%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="md:col-span-7 p-2.5 rounded-lg bg-slate-50 dark:bg-surface-container-high/30 border border-slate-200 dark:border-outline-variant/30 flex flex-col justify-between">
                          <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                            <span className="text-slate-600 dark:text-slate-300 font-semibold flex items-center gap-1">
                              <span className="material-symbols-outlined text-[12px] text-lime-600 dark:text-secondary-fixed">
                                bar_chart
                              </span>
                              Weekly Study Velocity
                            </span>
                            <span className="text-lime-700 dark:text-secondary-fixed font-bold">
                              +3.8 hrs/day
                            </span>
                          </div>
                          <div className="flex items-end justify-between gap-1.5 h-16 pt-2 pb-1 px-1 border-b border-slate-200 dark:border-outline-variant/20">
                            {[
                              { day: "M", h: "45%" },
                              { day: "T", h: "65%" },
                              { day: "W", h: "75%" },
                              { day: "T", h: "55%" },
                              { day: "F", h: "88%", active: true },
                              { day: "S", h: "95%", active: true },
                              { day: "S", h: "82%" },
                            ].map((bar, idx) => (
                              <div key={idx} className="flex flex-col items-center gap-1 flex-1 h-full justify-end">
                                <div
                                  className={`w-full rounded-t ${
                                    bar.active
                                      ? "bg-lime-400 dark:bg-secondary-fixed shadow-sm"
                                      : "bg-blue-600 dark:bg-primary"
                                  }`}
                                  style={{ height: bar.h }}
                                />
                                <span className="text-[8px] font-mono text-slate-400">{bar.day}</span>
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 dark:text-slate-400 pt-1">
                            <span>Milestone Pace: Optimal</span>
                            <span className="text-lime-700 dark:text-secondary-fixed font-semibold">
                              26.6 hrs logged
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Stat chips */}
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-surface-container-high/30 border border-slate-200 dark:border-outline-variant/30 text-[10px] font-mono grid grid-cols-3 gap-2 text-center">
                        <div className="p-1.5 rounded bg-white dark:bg-surface-container-lowest border border-slate-200 dark:border-outline-variant/20">
                          <div className="text-slate-500 dark:text-slate-400 text-[9px]">Study Streak</div>
                          <div className="font-bold text-lime-700 dark:text-secondary-fixed text-xs flex items-center justify-center gap-1">
                            <span className="material-symbols-outlined text-[13px] text-amber-500">
                              local_fire_department
                            </span>
                            19 Days
                          </div>
                        </div>
                        <div className="p-1.5 rounded bg-white dark:bg-surface-container-lowest border border-slate-200 dark:border-outline-variant/20">
                          <div className="text-slate-500 dark:text-slate-400 text-[9px]">Concepts Retained</div>
                          <div className="font-bold text-blue-600 dark:text-primary text-xs flex items-center justify-center gap-1">
                            <span className="material-symbols-outlined text-[13px]">check_circle</span>
                            142/160
                          </div>
                        </div>
                        <div className="p-1.5 rounded bg-white dark:bg-surface-container-lowest border border-slate-200 dark:border-outline-variant/20">
                          <div className="text-slate-500 dark:text-slate-400 text-[9px]">Avg Recall Speed</div>
                          <div className="font-bold text-slate-900 dark:text-white text-xs flex items-center justify-center gap-1">
                            <span className="material-symbols-outlined text-[13px] text-lime-500">bolt</span>
                            1.2s
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 dark:border-outline-variant/20 flex justify-end">
                      <button
                        className="lime-glow-btn px-2.5 py-1 rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        onClick={() => onNavigate("Overview")}
                      >
                        Open Dashboard
                        <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Dots Indicator */}
                <div className="px-4 py-2 border-t border-slate-200 dark:border-outline-variant/30 bg-slate-100/60 dark:bg-surface-container-high/40 flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2].map((idx) => (
                      <button
                        key={idx}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 border-none cursor-pointer ${
                          currentDeckIndex === idx
                            ? "w-6 bg-blue-600 dark:bg-primary"
                            : "w-2 bg-slate-300 dark:bg-surface-variant"
                        }`}
                        onClick={() => setCurrentDeckIndex(idx)}
                      />
                    ))}
                  </div>
                  <span>Click card or tabs to explore module</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROBLEM VS SOLUTION COMPARISON */}
        <section className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-slate-200 dark:border-outline-variant/20">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs text-lime-700 dark:text-secondary-fixed tracking-widest uppercase font-semibold">
              WHY STUDYING IS HARD
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mt-2 mb-4">
              Why Traditional Studying Stops Working
            </h2>
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 m-0">
              Students juggle too many tools at once—switching between tabs, cramming notes, and stressing
              out during interviews. LearnOS puts everything you need into one connected space.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
            {/* Traditional (Before) */}
            <div className="rounded-2xl glass-panel p-8 border border-rose-300 dark:border-error/30 relative flex flex-col justify-between bg-white dark:bg-surface-container-lowest/80 shadow-lg">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-outline-variant/20 mb-6">
                  <span className="font-mono text-xs text-rose-600 dark:text-error font-bold flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">cancel</span>
                    THE MESSY STUDY HABIT
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-outline font-medium">
                    Without LearnOS
                  </span>
                </div>
                <ul className="space-y-4 text-sm text-slate-600 dark:text-slate-300 p-0 m-0 list-none">
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-rose-500 text-[20px] shrink-0 mt-0.5">
                      tab
                    </span>
                    <span>
                      <strong className="text-slate-900 dark:text-white">42 Open Tabs Everywhere:</strong> Flashcards
                      in one tab, videos in another, and messy notes lost across docs and apps.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-rose-500 text-[20px] shrink-0 mt-0.5">
                      hourglass_disabled
                    </span>
                    <span>
                      <strong className="text-slate-900 dark:text-white">The Illusion of Cramming:</strong> Highlighting
                      notes for hours feels like studying, but 80% is forgotten right after the exam.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-rose-500 text-[20px] shrink-0 mt-0.5">
                      sentiment_dissatisfied
                    </span>
                    <span>
                      <strong className="text-slate-900 dark:text-white">Freezing in Interviews:</strong> Memorizing
                      answers on paper isn't enough when you're asked to explain concepts out loud.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-rose-500 text-[20px] shrink-0 mt-0.5">
                      link_off
                    </span>
                    <span>
                      <strong className="text-slate-900 dark:text-white">No Clear Path:</strong> School courses
                      don't connect clearly to the actual skills companies test in job interviews.
                    </span>
                  </li>
                </ul>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between text-xs text-rose-600 dark:text-error font-medium">
                <span>Average retention rate: 21%</span>
                <span className="font-mono">Status: Overwhelmed</span>
              </div>
            </div>

            {/* The Connected Standard (After) */}
            <div className="rounded-2xl glass-panel p-8 border border-lime-500/50 dark:border-secondary-fixed/40 relative flex flex-col justify-between cobalt-glow bg-white dark:bg-surface-container-lowest/80 shadow-2xl">
              <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-lime-500 dark:bg-secondary-fixed text-slate-950 font-mono text-[11px] font-bold shadow-sm">
                THE CONNECTED STANDARD
              </div>
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-outline-variant/20 mb-6">
                  <span className="font-mono text-xs text-lime-700 dark:text-secondary-fixed font-bold flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    THE ALL-IN-ONE SYSTEM
                  </span>
                  <span className="font-mono text-[11px] text-blue-600 dark:text-primary font-semibold">
                    With LearnOS
                  </span>
                </div>
                <ul className="space-y-4 text-sm text-slate-800 dark:text-slate-100 p-0 m-0 list-none">
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[20px] shrink-0 mt-0.5">
                      hub
                    </span>
                    <span>
                      <strong className="text-slate-950 dark:text-white font-semibold">One Simple Study Space:</strong> Your
                      syllabus, interactive practice code, notes, and prep guides together on one screen.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[20px] shrink-0 mt-0.5">
                      psychology
                    </span>
                    <span>
                      <strong className="text-slate-950 dark:text-white font-semibold">Smart Memory System:</strong> Automatically
                      turns lectures and notes into quick practice drills so concepts actually stick.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[20px] shrink-0 mt-0.5">
                      mic_double
                    </span>
                    <span>
                      <strong className="text-slate-950 dark:text-white font-semibold">Real Voice Interview Practice:</strong> Talk
                      through your answers out loud with an AI mentor that gives instant, friendly feedback.
                    </span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[20px] shrink-0 mt-0.5">
                      military_tech
                    </span>
                    <span>
                      <strong className="text-slate-950 dark:text-white font-semibold">Proof of Your Skills:</strong> Turn
                      what you learn into real projects and scorecards you can show straight to tech recruiters.
                    </span>
                  </li>
                </ul>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between text-xs text-lime-700 dark:text-secondary-fixed font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
                  Average retention rate: 89%
                </span>
                <span className="font-mono">Status: Confident & Ready</span>
              </div>
            </div>
          </div>
        </section>

        {/* 6 CORE MODULAR ENGINES */}
        <section
          className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-slate-200 dark:border-outline-variant/20"
          id="features"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs text-blue-600 dark:text-primary tracking-widest uppercase font-semibold">
              System Architecture
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mt-2 mb-4">
              Six Dedicated Engines. Zero Cognitive Friction.
            </h2>
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 m-0">
              Every component in LearnOS is built as an interconnected micro-engine designed to convert academic
              overload into career leverage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Engine 01: Cognitive Overview */}
            <div
              className="rounded-2xl glass-panel p-6 glass-panel-hover flex flex-col justify-between cursor-pointer"
              onClick={() => onNavigate("Overview")}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-surface-container-high flex items-center justify-center text-blue-600 dark:text-primary border border-blue-200 dark:border-outline-variant/40 shadow-sm">
                    <span className="material-symbols-outlined text-[22px]">dashboard</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-outline font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> ENGINE 01
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  Cognitive Overview
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Central mission control displaying study velocity, retention decay warnings, upcoming exam deadlines,
                  and daily active neural drills.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between font-mono text-xs text-blue-600 dark:text-primary font-semibold">
                <span>telemetry: active_sync</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </div>

            {/* Engine 02: My Syllabus Compiler */}
            <div
              className="rounded-2xl glass-panel p-6 glass-panel-hover flex flex-col justify-between cursor-pointer"
              onClick={() => onNavigate("My Syllabus")}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-lime-50 dark:bg-surface-container-high flex items-center justify-center text-lime-700 dark:text-secondary-fixed border border-lime-200 dark:border-outline-variant/40 shadow-sm">
                    <span className="material-symbols-outlined text-[22px]">account_tree</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-outline font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-lime-500" /> ENGINE 02
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  My Syllabus Compiler
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Drop in any messy PDF syllabus. LearnOS automatically breaks 16 weeks of chaotic lectures into
                  bite-sized concept trees with spaced milestones.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between font-mono text-xs text-lime-700 dark:text-secondary-fixed font-semibold">
                <span>auto-breakdown: enabled</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </div>

            {/* Engine 03: AI Tutor Co-Pilot */}
            <div
              className="rounded-2xl glass-panel p-6 glass-panel-hover flex flex-col justify-between cursor-pointer"
              onClick={() => onNavigate("AI Tutor")}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-surface-container-high flex items-center justify-center text-blue-600 dark:text-primary border border-blue-200 dark:border-outline-variant/40 shadow-sm">
                    <span className="material-symbols-outlined text-[22px]">smart_toy</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-outline font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> ENGINE 03
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  AI Tutor Co-Pilot
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Socratic mental modeling that refrains from handing you cheat answers. Prompts step-by-step reasoning,
                  supports Hindi & Hinglish, and challenges your logic.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between font-mono text-xs text-blue-600 dark:text-primary font-semibold">
                <span>socratic_mode: strict</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </div>

            {/* Engine 04: InterviewIQ Voice Sparring (Flagship) */}
            <div
              className="rounded-2xl glass-panel p-6 border-lime-500/50 dark:border-secondary-fixed/50 relative overflow-hidden flex flex-col justify-between cobalt-glow cursor-pointer"
              onClick={() => onNavigate("InterviewIQ")}
            >
              <div className="absolute top-0 right-0 bg-lime-500 dark:bg-secondary-fixed text-slate-950 font-mono text-[11px] px-3 py-1 rounded-bl-lg font-bold shadow-sm">
                FLAGSHIP
              </div>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-lime-500/20 flex items-center justify-center text-lime-800 dark:text-secondary-fixed border border-lime-500/40 shadow-sm">
                    <span className="material-symbols-outlined text-[22px]">record_voice_over</span>
                  </span>
                  <span className="font-mono text-[11px] text-lime-700 dark:text-secondary-fixed font-bold flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
                    </span>
                    ENGINE 04
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  InterviewIQ Voice Sparring
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Low-latency neural audio simulation. Face rigorous interviewers who probe edge cases, evaluate system
                  architecture, and grade spoken communication.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between font-mono text-xs text-lime-700 dark:text-secondary-fixed font-semibold">
                <span>latency: sub-100ms</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </div>

            {/* Engine 05: Career Roadmap Engine */}
            <div
              className="rounded-2xl glass-panel p-6 glass-panel-hover flex flex-col justify-between cursor-pointer"
              onClick={() => onNavigate("Career Roadmap")}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-surface-container-high flex items-center justify-center text-blue-600 dark:text-primary border border-blue-200 dark:border-outline-variant/40 shadow-sm">
                    <span className="material-symbols-outlined text-[22px]">moving</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-outline font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> ENGINE 05
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  Career Roadmap Engine
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Translates market hiring expectations into tailored technical milestones with curated YouTube video
                  courses for each phase.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between font-mono text-xs text-blue-600 dark:text-primary font-semibold">
                <span>market_index: live</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </div>

            {/* Engine 06: Verifiable Proofs / Achievements */}
            <div
              className="rounded-2xl glass-panel p-6 glass-panel-hover flex flex-col justify-between cursor-pointer"
              onClick={() => onNavigate("Achievements")}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-lime-50 dark:bg-surface-container-high flex items-center justify-center text-lime-700 dark:text-secondary-fixed border border-lime-200 dark:border-outline-variant/40 shadow-sm">
                    <span className="material-symbols-outlined text-[22px]">verified</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 dark:text-outline font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-lime-500" /> ENGINE 06
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  Verifiable Proofs & Badges
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Generate public, tamper-resistant skill credentials backed by code commit diffs and logged mock
                  interview transcripts to impress tech recruiters.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 dark:border-outline-variant/20 flex items-center justify-between font-mono text-xs text-lime-700 dark:text-secondary-fixed font-semibold">
                <span>cryptographic_proofs: ready</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </div>
            </div>
          </div>
        </section>

        {/* FLAGSHIP INTERVIEWIQ STUDIO */}
        <section
          className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-slate-200 dark:border-outline-variant/20"
          id="interviewiq"
        >
          <div className="rounded-2xl glass-panel p-8 md:p-12 border border-slate-200 dark:border-secondary-fixed/30 cobalt-glow relative overflow-hidden bg-white/95 dark:bg-surface-container-lowest/90 shadow-2xl">
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-lime-400/15 dark:bg-secondary-fixed/15 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-blue-500/15 dark:bg-primary-container/20 rounded-full blur-[100px] pointer-events-none" />

            {/* Studio Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-slate-200 dark:border-outline-variant/20">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-lime-500/15 dark:bg-secondary-fixed/10 border border-lime-600/30 dark:border-secondary-fixed/30 text-lime-800 dark:text-secondary-fixed font-mono text-[11px] mb-3 font-semibold">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-lime-500 dark:bg-secondary-fixed" />
                  </span>
                  AUDIO SYNTHESIS PIPELINE
                </div>
                <h2 className="text-2xl md:text-3xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white m-0">
                  InterviewIQ: Real-Time Audio Sparring Studio
                </h2>
                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 max-w-2xl mt-1 m-0">
                  Simulate high-stakes coding, behavioral, and system design interviews with natural voice synthesis and
                  real-time rubric feedback.
                </p>
              </div>

              {/* Session Controls */}
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 rounded bg-slate-100 dark:bg-surface-container-high font-mono text-xs text-slate-800 dark:text-slate-200 flex items-center gap-2 border border-slate-200 dark:border-outline-variant/40">
                  <span className="relative flex h-2 w-2">
                    <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
                  </span>
                  Session: Distributed Cache Design
                </span>
                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-4 py-2 rounded flex items-center gap-1.5 cursor-pointer"
                  onClick={() => setAudioActive(!audioActive)}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {audioActive ? "graphic_eq" : "mic"}
                  </span>
                  <span>{audioActive ? "Live Session Active" : "Launch Session"}</span>
                </button>
              </div>
            </div>

            {/* Studio Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
              {/* Visualizer & Dialogue */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="h-44 rounded-xl bg-slate-900 dark:bg-surface-container-lowest border border-slate-800 dark:border-outline-variant/30 flex flex-col items-center justify-center relative p-6 shadow-inner overflow-hidden">
                  <div className="flex items-end justify-center gap-1.5 sm:gap-2 h-20 w-full mb-3 px-4">
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className={`eq-bar w-1.5 sm:w-2 rounded-full ${
                          i % 3 === 0
                            ? "bg-lime-400"
                            : i % 3 === 1
                            ? "bg-sky-400"
                            : "bg-blue-500"
                        }`}
                        style={{
                          animationPlayState: audioActive ? "running" : "paused",
                          height: audioActive ? undefined : "12px",
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between w-full px-2 pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-400">
                    <span className="flex items-center gap-1.5 text-lime-400 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-ping" />
                      Neural Vocoder: Active 48kHz
                    </span>
                    <span>Latent Loss: 0.0028 // Jitter: &lt;4ms</span>
                  </div>
                </div>

                {/* Dialogue Transcript Snippet */}
                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-surface-container-high/40 border border-slate-200 dark:border-outline-variant/30">
                    <div className="flex items-center justify-between font-mono text-[11px] mb-1">
                      <span className="text-blue-600 dark:text-primary font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">smart_toy</span>
                        AI Interviewer
                      </span>
                      <span className="text-slate-400">14:02:18</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 m-0">
                      "If our distributed Redis cluster hits a network partition between US-East and US-West, how do
                      you handle cache invalidation without causing a thundering herd on Postgres?"
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-white dark:bg-surface-container-lowest/80 border border-lime-500/40 dark:border-secondary-fixed/30 shadow-sm">
                    <div className="flex items-center justify-between font-mono text-[11px] mb-1">
                      <span className="text-lime-700 dark:text-secondary-fixed font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">record_voice_over</span>
                        You (Spoken Candidate)
                      </span>
                      <span className="text-slate-400">14:02:29</span>
                    </div>
                    <p className="text-slate-900 dark:text-slate-100 m-0">
                      "I would implement probabilistic early expiration with mutex locks on key regeneration. The node
                      seeing the partition serves slightly stale data while a single worker re-fetches."
                    </p>
                  </div>
                </div>
              </div>

              {/* Telemetry Rubric & Meters */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                <div className="p-5 rounded-xl bg-slate-50 dark:bg-surface-container-lowest/90 border border-slate-200 dark:border-outline-variant/30 space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-outline-variant/20 pb-3">
                    <span className="font-mono text-slate-900 dark:text-white font-semibold text-xs flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-lime-600 dark:text-secondary-fixed">
                        analytics
                      </span>
                      Live Telemetry Rubric
                    </span>
                    <span className="font-mono text-lime-700 dark:text-secondary-fixed px-2 py-0.5 rounded bg-lime-500/15 dark:bg-secondary-fixed/10 border border-lime-600/30 font-bold text-xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-lime-500" />
                      94 / 100 PASS
                    </span>
                  </div>

                  {/* Rubric 1 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-slate-600 dark:text-slate-300">Technical Precision & Tradeoffs</span>
                      <span className="text-lime-700 dark:text-secondary-fixed font-bold">96%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div className="bg-lime-500 dark:bg-secondary-fixed h-full rounded-full w-[96%]" />
                    </div>
                  </div>

                  {/* Rubric 2 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-slate-600 dark:text-slate-300">Vocal Clarity & Cadence</span>
                      <span className="text-blue-600 dark:text-primary font-bold">91%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 dark:bg-primary h-full rounded-full w-[91%]" />
                    </div>
                  </div>

                  {/* Rubric 3 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-slate-600 dark:text-slate-300">Handling Edge Cases & Partitions</span>
                      <span className="text-lime-700 dark:text-secondary-fixed font-bold">95%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div className="bg-lime-500 dark:bg-secondary-fixed h-full rounded-full w-[95%]" />
                    </div>
                  </div>

                  {/* Strength Badges */}
                  <div className="pt-3 border-t border-slate-200 dark:border-outline-variant/20 space-y-2">
                    <span className="font-mono text-slate-400 dark:text-outline block text-[11px] font-semibold">
                      STRENGTH TAGS DETECTED:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-primary-container/30 text-blue-700 dark:text-primary text-[11px] font-mono border border-blue-200 dark:border-primary/20">
                        CAP Theorem Aware
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-primary-container/30 text-blue-700 dark:text-primary text-[11px] font-mono border border-blue-200 dark:border-primary/20">
                        Thundering Herd Solved
                      </span>
                      <span className="px-2 py-0.5 rounded bg-lime-500/20 text-lime-800 dark:text-secondary-fixed text-[11px] font-mono border border-lime-500/40 font-semibold">
                        Zero Hesitation
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-6 py-3 rounded-lg flex items-center justify-center gap-2 shadow-md cursor-pointer w-full"
                  onClick={() => onNavigate("InterviewIQ")}
                >
                  <span className="material-symbols-outlined text-[18px]">mic</span>
                  <span>Practice In Full InterviewIQ Studio</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3-STEP WORKFLOW */}
        <section
          className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-slate-200 dark:border-outline-variant/20"
          id="how-it-works"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs text-lime-700 dark:text-secondary-fixed tracking-widest uppercase font-semibold">
              HOW IT WORKS
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mt-2 mb-4">
              From Messy Study Notes to Job-Ready in 3 Simple Steps
            </h2>
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 m-0">
              Turn scattered files, lecture slides, and notes into clear daily study plans and real interview skills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 01 */}
            <div className="rounded-2xl glass-panel p-6 border border-slate-200 dark:border-outline-variant/30 flex flex-col justify-between glass-panel-hover">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl md:text-5xl font-bold font-['Space_Grotesk'] text-lime-600 dark:text-secondary-fixed leading-none">
                    01
                  </span>
                  <span className="material-symbols-outlined text-slate-400 dark:text-outline text-[24px]">
                    upload_file
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  Upload Everything
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Drop in your course syllabus, lecture slides, or textbooks. LearnOS organizes everything into clear,
                  easy-to-follow study topics.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-outline-variant/20 font-mono text-[11px] text-slate-500 dark:text-outline font-semibold">
                STEP 01 // ORGANIZE
              </div>
            </div>

            {/* Step 02 */}
            <div className="rounded-2xl glass-panel p-6 border border-blue-300 dark:border-primary/40 flex flex-col justify-between glass-panel-hover">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl md:text-5xl font-bold font-['Space_Grotesk'] text-blue-600 dark:text-primary leading-none">
                    02
                  </span>
                  <span className="material-symbols-outlined text-blue-600 dark:text-primary text-[24px]">
                    model_training
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  Practice With AI
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Review key concepts with quick flashcard quizzes, solve practice coding problems, and do realistic voice
                  practice with an AI tutor that gives instant feedback.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-outline-variant/20 font-mono text-[11px] text-blue-600 dark:text-primary font-semibold">
                STEP 02 // PRACTICE
              </div>
            </div>

            {/* Step 03 */}
            <div className="rounded-2xl glass-panel p-6 border border-lime-500/50 dark:border-secondary-fixed/40 flex flex-col justify-between cobalt-glow glass-panel-hover">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-4xl md:text-5xl font-bold font-['Space_Grotesk'] text-lime-600 dark:text-secondary-fixed leading-none">
                    03
                  </span>
                  <span className="material-symbols-outlined text-lime-700 dark:text-secondary-fixed text-[24px]">
                    work_outline
                  </span>
                </div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-2">
                  Show What You Know
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 m-0">
                  Turn what you've learned into portfolio projects and skill certificates you can share directly with
                  tech recruiters and hiring managers.
                </p>
              </div>
              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-outline-variant/20 font-mono text-[11px] text-lime-700 dark:text-secondary-fixed font-semibold">
                STEP 03 // GET HIRED
              </div>
            </div>
          </div>
        </section>

        {/* TARGET PROFILES */}
        <section
          className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-slate-200 dark:border-outline-variant/20"
          id="for-students"
        >
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs text-blue-600 dark:text-primary tracking-widest uppercase font-semibold">
              Ecosystem Tailoring
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mt-2 mb-4">
              Architected for Builders at Every Stage
            </h2>
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 m-0">
              Whether surviving undergraduate algorithms or prepping for senior engineering rounds, LearnOS adapts to
              your technical objectives.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Profile 1 */}
            <div className="rounded-2xl glass-panel p-8 flex flex-col justify-between glass-panel-hover">
              <div>
                <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-surface-container-high border border-blue-200 dark:border-outline-variant/30 flex items-center justify-center text-blue-600 dark:text-primary mb-6">
                  <span className="material-symbols-outlined text-[26px]">school</span>
                </div>
                <h3 className="text-xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-3">
                  University Students
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 m-0">
                  Struggling with 18 credit hours and complex theoretical exams? Deconstruct demanding curricula into
                  predictable, stress-free daily milestones.
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium p-0 m-0 list-none">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Automatic PDF syllabus parsing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Spaced exam recall schedule</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>GPA safety guardrails</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Profile 2 */}
            <div className="rounded-2xl glass-panel p-8 flex flex-col justify-between border-lime-500/50 dark:border-secondary-fixed/40 cobalt-glow glass-panel-hover">
              <div>
                <div className="w-12 h-12 rounded-lg bg-lime-500/20 border border-lime-500/40 flex items-center justify-center text-lime-700 dark:text-secondary-fixed mb-6">
                  <span className="material-symbols-outlined text-[26px]">terminal</span>
                </div>
                <h3 className="text-xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-3">
                  Aspiring Developers
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 m-0">
                  Break out of tutorial purgatory. Build scalable distributed systems, write clean idiomatic code, and
                  conquer tough technical interviews.
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium p-0 m-0 list-none">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Live terminal & code compiler</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>FAANG rubric mock sparring</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Real-time speech tradeoff coach</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Profile 3 */}
            <div className="rounded-2xl glass-panel p-8 flex flex-col justify-between glass-panel-hover">
              <div>
                <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-surface-container-high border border-blue-200 dark:border-outline-variant/30 flex items-center justify-center text-blue-600 dark:text-primary mb-6">
                  <span className="material-symbols-outlined text-[26px]">explore</span>
                </div>
                <h3 className="text-xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mb-3">
                  Career Explorers
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 m-0">
                  Transition into artificial intelligence, cloud engineering, or systems architecture with dynamic
                  roadmaps anchored in live job market signals.
                </p>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium p-0 m-0 list-none">
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Market-indexed skills gap analysis</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Project portfolio proofs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[16px]">
                      check
                    </span>
                    <span>Tailored recruiter share links</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQS SECTION */}
        <section
          className="py-20 px-6 md:px-12 max-w-4xl mx-auto border-t border-slate-200 dark:border-outline-variant/20"
          id="faq"
        >
          <div className="text-center mb-16">
            <span className="font-mono text-xs text-lime-700 dark:text-secondary-fixed tracking-widest uppercase font-semibold">
              Answers & Clarifications
            </span>
            <h2 className="text-3xl md:text-4xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white mt-2 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 m-0">
              Everything you need to know about the LearnOS architecture and InterviewIQ engine.
            </p>
          </div>

          <div className="space-y-4">
            {/* FAQ 1 */}
            <div className="rounded-2xl glass-panel border border-slate-200 dark:border-outline-variant/30 overflow-hidden shadow-sm">
              <button
                className="w-full p-6 text-left flex justify-between items-center text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
                onClick={() => toggleFaq(1)}
              >
                <span>How does LearnOS differ from ChatGPT or standard flashcard apps?</span>
                <span
                  className="material-symbols-outlined text-slate-400 dark:text-outline transition-transform duration-200"
                  style={{ transform: openFaq === 1 ? "rotate(180deg)" : "rotate(0deg)" }}
                >
                  expand_more
                </span>
              </button>
              {openFaq === 1 && (
                <div className="px-6 pb-6 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-outline-variant/10 pt-4 leading-relaxed">
                  General AI chatbots provide direct answers without reinforcing long-term memory, leading to false
                  confidence. LearnOS is a full cognitive operating system: it turns your raw course materials into
                  structured spaced-retrieval schedules, challenges your mental model through Socratic sparring, and
                  simulates real vocal interviews.
                </div>
              )}
            </div>

            {/* FAQ 2 Interactive Code */}
            <div className="rounded-2xl glass-panel border border-slate-200 dark:border-outline-variant/30 overflow-hidden shadow-sm p-6 border-lime-500/30">
              <div className="flex items-center justify-between pb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-lime-600 dark:text-secondary-fixed text-[18px]">
                    neurology
                  </span>
                  <span className="font-mono text-slate-900 dark:text-white font-semibold text-xs">
                    AI Socratic Synthesis Engine
                  </span>
                </div>
                <button
                  className="font-mono text-lime-700 dark:text-secondary-fixed hover:underline text-[11px] flex items-center gap-1 bg-transparent border-none cursor-pointer"
                  onClick={copySnippet}
                >
                  <span className="material-symbols-outlined text-[13px]">
                    {copiedCode ? "check" : "content_copy"}
                  </span>
                  <span>{copiedCode ? "Copied!" : "Copy Snippet"}</span>
                </button>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 mb-2">
                "Notice how semantic retrieval reranks dense vectors before prompt synthesis. Here is the active hybrid
                search pipeline in Python:"
              </p>
              <div className="p-3 rounded bg-slate-900 dark:bg-surface-container-lowest text-slate-100 border border-slate-800 dark:border-outline-variant/30 font-mono text-[12px] leading-relaxed shadow-inner">
                <div className="flex justify-between items-center text-slate-400 mb-1 text-[10px]">
                  <span>rag_retrieval_pipeline.py</span>
                  <span className="text-lime-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
                    Pipeline Active
                  </span>
                </div>
                <p className="m-0">
                  <span className="text-blue-400 font-semibold">async def</span>{" "}
                  <span className="text-sky-300">hybrid_retrieve</span>(query:{" "}
                  <span className="text-indigo-300">str</span>, top_k:{" "}
                  <span className="text-indigo-300">int</span> = 5):
                </p>
                <p className="pl-4 text-slate-300 m-0">
                  dense_vec = <span className="text-purple-300">await</span> embed_model.aencode(query)
                </p>
                <p className="pl-4 text-slate-300 m-0">
                  docs = <span className="text-purple-300">await</span> vector_store.similarity_search(dense_vec, k=top_k)
                </p>
                <p className="pl-4 text-lime-300 m-0">
                  <span className="text-blue-400 font-semibold">return</span> reranker.rank(query=query, documents=docs)
                  <span className="terminal-cursor text-lime-400 ml-1">_</span>
                </p>
              </div>
            </div>

            {/* FAQ 3 */}
            <div className="rounded-2xl glass-panel border border-slate-200 dark:border-outline-variant/30 overflow-hidden shadow-sm">
              <button
                className="w-full p-6 text-left flex justify-between items-center text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
                onClick={() => toggleFaq(3)}
              >
                <span>Can I upload unstructured course syllabi and lecture slides?</span>
                <span
                  className="material-symbols-outlined text-slate-400 dark:text-outline transition-transform duration-200"
                  style={{ transform: openFaq === 3 ? "rotate(180deg)" : "rotate(0deg)" }}
                >
                  expand_more
                </span>
              </button>
              {openFaq === 3 && (
                <div className="px-6 pb-6 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-outline-variant/10 pt-4 leading-relaxed">
                  Yes. The Syllabus Compiler accepts messy PDFs, Word documents, slide decks, and Canvas exports. It
                  automatically maps out lecture sequences, assignment due dates, and essential concepts, synthesizing
                  them into actionable daily milestones.
                </div>
              )}
            </div>

            {/* FAQ 4 */}
            <div className="rounded-2xl glass-panel border border-slate-200 dark:border-outline-variant/30 overflow-hidden shadow-sm">
              <button
                className="w-full p-6 text-left flex justify-between items-center text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
                onClick={() => toggleFaq(4)}
              >
                <span>Is there a free tier for university students?</span>
                <span
                  className="material-symbols-outlined text-slate-400 dark:text-outline transition-transform duration-200"
                  style={{ transform: openFaq === 4 ? "rotate(180deg)" : "rotate(0deg)" }}
                >
                  expand_more
                </span>
              </button>
              {openFaq === 4 && (
                <div className="px-6 pb-6 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-outline-variant/10 pt-4 leading-relaxed">
                  Yes. Students can use LearnOS for free with up to 3 active semester syllabi, full Socratic text mentor
                  access, and 5 weekly InterviewIQ voice sparring sessions. Academic verification via .edu email is
                  supported.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION BANNER */}
        <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto" id="deploy">
          <div className="relative rounded-3xl glass-panel p-10 md:p-16 border border-lime-500/50 dark:border-secondary-fixed/40 cobalt-glow text-center overflow-hidden bg-white/95 dark:bg-surface-container-lowest/80">
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-blue-500/20 dark:bg-primary-container/25 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-lime-400/20 dark:bg-secondary-fixed rounded-full blur-[140px] opacity-25 dark:opacity-15 pointer-events-none" />
            <div className="relative z-10 max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/15 dark:bg-secondary-fixed/10 border border-lime-600/30 dark:border-secondary-fixed/30 text-lime-800 dark:text-secondary-fixed font-mono text-[11px] font-semibold">
                <span className="relative flex h-2 w-2">
                  <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
                </span>
                WORKSPACE DEPLOYMENT READY
              </div>
              <h2 className="text-3xl md:text-5xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white leading-tight m-0">
                Stop Studying in Pieces.
                <br />
                <span className="text-lime-600 dark:text-secondary-fixed">Master Your Field Today.</span>
              </h2>
              <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto m-0">
                Join thousands of university students and software builders who have transformed their cognitive
                retention and landed dream tech careers.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-8 py-4 rounded-lg flex items-center gap-3 w-full sm:w-auto justify-center shadow-lg active:scale-95 cursor-pointer"
                  onClick={() => {
                    if (user) {
                      onNavigate("Overview");
                    } else {
                      openAuthModal("signup");
                    }
                  }}
                >
                  <span className="material-symbols-outlined text-[20px]">bolt</span>
                  <span>{user ? "LAUNCH LEARN OS" : "CREATE FREE ACCOUNT"}</span>
                </button>
              </div>
              <div className="pt-4 font-mono text-[11px] text-slate-500 dark:text-outline">
                No credit card required. Instant setup. Free for students.
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-100 dark:bg-surface-container-lowest border-t border-slate-200 dark:border-outline-variant/20 transition-colors duration-200">
        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
            <div className="flex items-center gap-2.5">
              <div className="relative h-9 flex items-center justify-center p-0.5">
                <img
                  alt="LearnOS Logo"
                  className="h-8 w-auto max-w-[100px] object-contain drop-shadow"
                  src={dark ? "/images/learnos-logo.png" : "/images/learnos-logo-light.png"}
                />
              </div>
              <span className="text-sm font-bold font-['Space_Grotesk'] text-slate-900 dark:text-white tracking-tight">
                LearnOS
              </span>
            </div>
            <span className="hidden md:inline text-slate-400 dark:text-outline">•</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
              © 2026 LearnOS Cognitive Systems Inc. All rights reserved.
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-surface-container-high/60 px-3 py-1.5 rounded-full border border-slate-200 dark:border-outline-variant/30 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
            </span>
            <span>All Systems Operational (99.98%)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
