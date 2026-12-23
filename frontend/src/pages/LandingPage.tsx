import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LandingInterviewDemo } from "../components/LandingInterviewDemo";
import { NeonSphereOrb } from "../components/NeonSphereOrb";
import { ThemeToggleSwitch } from "../components/ThemeToggleSwitch";
import { useAuth } from "../context/AuthContext";
import "./LandingPage.css";

const FAQ_ITEMS = [
  {
    q: "How does LearnOS differ from general AI chatbots or flashcard apps?",
    a: "Instead of isolated chat threads, LearnOS combines your structured syllabus, Socratic AI voice tutor, live InterviewIQ mock rounds, career roadmaps, and progress credentials into one connected study workspace.",
  },
  {
    q: "How does the InterviewIQ AI Globe work?",
    a: "Click the glowing InterviewIQ sphere to choose your round (HR, Technical, or Mock), target role, experience level, and preferred language. The AI interviewer speaks questions aloud with Neerja neural voice, waits while you speak or type your answer, and grades relevance, accuracy, clarity, and completeness with an example answer.",
  },
  {
    q: "Does LearnOS support English, Hindi, and Hinglish?",
    a: "Yes. Both InterviewIQ and the Scholar AI Tutor support English, Hindi, and Hinglish with voice input (speech-to-text) and neural spoken explanations so you can practise comfortably in your preferred style.",
  },
  {
    q: "How does My Syllabus help me track my courses and lectures?",
    a: "In My Syllabus you can add academic subjects, units, and topics, break complex topics down with AI study steps, mark completion status, and search or attach relevant YouTube university lectures right inside each topic.",
  },
  {
    q: "What do Career Roadmap and Achievements include?",
    a: "Career Roadmap generates phased role roadmaps with curated learning topics and direct jumps into InterviewIQ or My Syllabus. Achievements tracks study time, milestones, and lets you download your LearnOS member badge and certificate.",
  },
  {
    q: "Can I try InterviewIQ before creating a free account?",
    a: "Yes! You can test 2 live InterviewIQ questions right on this landing page without logging in. Sign up with Google or Email anytime to unlock the full workspace with your own saved history and progress.",
  },
] as const;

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
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Mobile Header Drawer State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Continuous Fade & Sweep Scroll Reveal Root Ref
  const landingRootRef = useRef<HTMLDivElement>(null);

  // Auto-cycle the 3D deck carousel every 4.8 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentDeckIndex((prev) => (prev + 1) % totalDeckCards);
    }, 4800);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Continuous Fade & Sweep IntersectionObserver (replays every time elements enter viewport)
  useEffect(() => {
    const root = landingRootRef.current;
    if (!root) return;

    const revealTargets = Array.from(
      root.querySelectorAll<HTMLElement>("[data-reveal]")
    );

    const setRevealed = (el: HTMLElement, visible: boolean) => {
      if (visible) {
        el.setAttribute("data-revealed", "true");
      } else {
        el.removeAttribute("data-revealed");
      }
    };

    const viewportH = window.innerHeight || 800;
    revealTargets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      setRevealed(el, rect.top < viewportH * 0.94 && rect.bottom > 0);
    });

    let revealObserver: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== "undefined") {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            setRevealed(entry.target as HTMLElement, entry.isIntersecting);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      revealTargets.forEach((el) => revealObserver?.observe(el));
    } else {
      revealTargets.forEach((el) => setRevealed(el, true));
    }

    return () => {
      revealObserver?.disconnect();
    };
  }, []);

  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => (prev === idx ? null : idx));
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div ref={landingRootRef} className={`learnos-landing ${dark ? "dark" : ""}`}>
      {/* Lightweight GPU-Friendly Ambient Atmospheric Glows (no heavy CSS filter:blur pass) */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="ambient-orb-blue absolute -top-32 left-1/4 w-[420px] sm:w-[560px] h-[420px] sm:h-[560px] rounded-full animate-ambient-1" />
        <div className="ambient-orb-lime absolute top-[620px] -right-32 w-[400px] sm:w-[520px] h-[400px] sm:h-[520px] rounded-full animate-ambient-2" />
        <div className="ambient-orb-blue hidden md:block absolute top-[1500px] -left-24 w-[540px] h-[540px] rounded-full animate-ambient-1" />
        <div className="ambient-orb-lime hidden md:block absolute bottom-10 left-1/3 w-[540px] h-[540px] rounded-full animate-ambient-2" />
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-transparent to-lime-50/30 dark:from-primary-container/10 dark:via-transparent dark:to-secondary-fixed/5 pointer-events-none" />
      </div>

      {/* Header / Navigation Bar */}
      <header className="top-0 sticky z-50 bg-white/95 dark:bg-surface/95 md:backdrop-blur-md border-b border-slate-200 dark:border-outline-variant/30 shadow-sm transition-colors duration-200">
        <div className="flex justify-between items-center w-full px-3.5 sm:px-6 md:px-12 max-w-7xl mx-auto h-14 sm:h-16 gap-2">
          {/* Brand Logo */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 sm:gap-3 group bg-transparent border-none p-0 cursor-pointer text-left shrink-0"
          >
            <div className="relative h-9 sm:h-11 flex items-center justify-center p-0.5 group-hover:scale-105 transition-transform duration-300">
              <img
                alt="LearnOS Logo"
                className="h-8 sm:h-10 w-auto max-w-[110px] sm:max-w-[130px] object-contain drop-shadow"
                src={dark ? "/images/learnos-logo.png" : "/images/learnos-logo-light.png"}
              />
            </div>
            <span className="text-lg sm:text-xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white tracking-tight group-hover:text-blue-500 dark:group-hover:text-primary transition-colors">
              LearnOS
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-3 lg:gap-5">
            <button
              onClick={() => scrollToSection("features")}
              className="landing-nav-pill text-blue-600 dark:text-primary font-semibold font-mono text-xs bg-blue-500/10 dark:bg-primary/10 border-blue-500/35 dark:border-primary/35 cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => scrollToSection("interviewiq")}
              className="landing-nav-pill text-slate-600 dark:text-slate-300 font-mono text-xs flex items-center gap-1.5 bg-transparent cursor-pointer"
            >
              <span>InterviewIQ</span>
              <span className="relative flex h-2 w-2">
                <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
              </span>
            </button>
            <button
              onClick={() => scrollToSection("for-students")}
              className="landing-nav-pill text-slate-600 dark:text-slate-300 font-mono text-xs bg-transparent cursor-pointer"
            >
              AI Tutor
            </button>
            <button
              onClick={() => scrollToSection("how-it-works")}
              className="landing-nav-pill text-slate-600 dark:text-slate-300 font-mono text-xs bg-transparent cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection("faq")}
              className="landing-nav-pill text-slate-600 dark:text-slate-300 font-mono text-xs bg-transparent cursor-pointer"
            >
              FAQ
            </button>
          </nav>

          {/* Trailing Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Tactile Purple Pill Light / Dark Theme Toggle */}
            <ThemeToggleSwitch dark={dark} onToggle={onToggleTheme} />

            {/* User Profile / Auth Actions */}
            {user ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={() => onNavigate("Overview")}
                  className="landing-header-btn hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-white dark:bg-surface-container-high/60 hover:bg-slate-50 dark:hover:bg-surface-container-high text-slate-800 dark:text-slate-100 font-mono text-xs cursor-pointer shadow-sm"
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
                  <span className="max-w-[90px] truncate font-medium">
                    {user.name.split(" ")[0]}
                  </span>
                </button>
                <button
                  className="lime-glow-btn font-mono text-[11px] sm:text-xs font-bold px-2.5 sm:px-3.5 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 cursor-pointer"
                  onClick={() => onNavigate("Overview")}
                >
                  <span className="material-symbols-outlined text-[16px]">bolt</span>
                  <span className="hidden sm:inline">Workspace</span>
                  <span className="sm:hidden">App</span>
                </button>
                <button
                  className="landing-header-btn is-logout px-2 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-slate-100 dark:bg-surface-container-high/40 text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 font-mono text-xs cursor-pointer"
                  onClick={() => logout()}
                  title="Sign Out"
                >
                  <span className="material-symbols-outlined text-[16px] leading-none">logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  className="landing-header-btn font-mono text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-transparent hover:bg-slate-100 dark:hover:bg-surface-container-high text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
                  onClick={() => openAuthModal("signin")}
                >
                  Sign In
                </button>
                <button
                  className="lime-glow-btn font-mono text-[11px] sm:text-xs font-bold px-2.5 sm:px-3.5 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 cursor-pointer whitespace-nowrap"
                  onClick={() => openAuthModal("signup")}
                >
                  <span className="material-symbols-outlined text-[15px] sm:text-[16px]">person_add</span>
                  <span className="hidden sm:inline">Create Account</span>
                  <span className="sm:hidden">Join</span>
                </button>
              </div>
            )}

            {/* Mobile Nav Menu Toggle */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="landing-header-btn md:hidden flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-outline-variant/40 bg-slate-100 dark:bg-surface-container-high/60 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-outline-variant/20 bg-white dark:bg-surface-container-lowest px-4 py-3 space-y-1.5">
            {[
              { id: "features", label: "Features" },
              { id: "interviewiq", label: "InterviewIQ Live Demo" },
              { id: "for-students", label: "AI Tutor" },
              { id: "how-it-works", label: "How It Works" },
              { id: "faq", label: "FAQ" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-2 rounded-lg font-mono text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-surface-container-high bg-transparent border-none cursor-pointer flex items-center justify-between"
              >
                <span>{item.label}</span>
                <span className="material-symbols-outlined text-[15px] text-slate-400">
                  chevron_right
                </span>
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="relative z-10">
        {/* HERO SECTION */}
        <section
          id="hero"
          className="landing-hero-screen relative py-8 sm:py-12 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Value Proposition & CTAs */}
            <div
              data-reveal="sweep-left"
              data-revealed="true"
              className="lg:col-span-6 flex flex-col items-start space-y-5 sm:space-y-6"
            >
              {/* Next-Gen Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel border border-slate-200 dark:border-outline-variant/40 shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500 dark:bg-secondary-fixed" />
                </span>
                <span className="font-mono text-[10px] sm:text-[11px] font-bold text-lime-700 dark:text-secondary-fixed tracking-wide uppercase">
                  ⚡ Next-Gen AI Learning Workspace
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white tracking-tight leading-tight m-0">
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
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2 w-full">
                <button
                  className="lime-glow-btn font-mono text-xs font-bold px-5 sm:px-6 py-3.5 rounded-lg flex items-center justify-center gap-2.5 shadow-lg active:scale-95 cursor-pointer w-full sm:w-auto"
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
                  className="glass-panel text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-primary hover:border-blue-400 dark:hover:border-primary-container/80 transition-all font-mono text-xs font-semibold px-5 sm:px-6 py-3.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer border w-full sm:w-auto"
                  onClick={() => scrollToSection("features")}
                >
                  <span className="material-symbols-outlined text-[20px]">explore</span>
                  <span>Explore Features</span>
                </button>
              </div>

              {/* Live Metric Strip */}
              <div className="pt-4 flex flex-wrap items-center gap-3 sm:gap-6 text-xs font-mono text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-outline-variant/30 w-full">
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
              data-reveal="sweep-right"
              data-revealed="true"
              style={{ "--reveal-delay": "90ms" } as CSSProperties}
              className="lg:col-span-6"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="relative rounded-2xl glass-panel border border-blue-400/40 dark:border-primary/40 shadow-2xl cobalt-glow overflow-hidden bg-white/95 dark:bg-surface-container-lowest/95 md:backdrop-blur-xl">
                {/* Mirror of Real LearnOS In-App Top Bar */}
                <div className="flex items-center justify-between px-3.5 sm:px-4 py-2.5 border-b border-slate-200 dark:border-outline-variant/30 bg-slate-100/90 dark:bg-[#091121]/90">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center overflow-hidden shrink-0">
                      <img
                        src={dark ? "/images/learnos-logo.png" : "/images/learnos-logo-light.png"}
                        alt="LearnOS"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-bold font-['Space_Grotesk'] text-xs sm:text-sm text-slate-900 dark:text-white tracking-tight shrink-0">
                      Learn<span className="text-sky-600 dark:text-sky-400">OS</span>
                    </span>
                    <span className="text-slate-300 dark:text-slate-600 text-xs hidden sm:inline">|</span>
                    <span className="font-mono text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
                      Workspace ›{" "}
                      <strong className="text-slate-800 dark:text-slate-100">
                        {currentDeckIndex === 0
                          ? "InterviewIQ"
                          : currentDeckIndex === 1
                          ? "AI Tutor"
                          : "Overview"}
                      </strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-lime-500/15 dark:bg-secondary-fixed/15 border border-lime-600/30 dark:border-secondary-fixed/40 text-lime-700 dark:text-secondary-fixed font-bold flex items-center gap-1.5">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="radar-ring absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-lime-500 dark:bg-secondary-fixed" />
                      </span>
                      LIVE APP
                    </span>
                    <div className="hidden sm:flex items-center gap-0.5 font-mono text-[10px] text-slate-500 dark:text-slate-300 pl-1">
                      <button
                        className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-surface-container-high bg-transparent border-none text-inherit cursor-pointer"
                        onClick={() =>
                          setCurrentDeckIndex((prev) => (prev - 1 + totalDeckCards) % totalDeckCards)
                        }
                        aria-label="Previous feature view"
                      >
                        <span className="material-symbols-outlined text-[15px]">chevron_left</span>
                      </button>
                      <span className="px-0.5 font-semibold">
                        {currentDeckIndex + 1}/{totalDeckCards}
                      </span>
                      <button
                        className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-surface-container-high bg-transparent border-none text-inherit cursor-pointer"
                        onClick={() => setCurrentDeckIndex((prev) => (prev + 1) % totalDeckCards)}
                        aria-label="Next feature view"
                      >
                        <span className="material-symbols-outlined text-[15px]">chevron_right</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Full-Format Feature Views Mirroring the Real Workspace */}
                <div className="deck-viewport relative p-3.5 sm:p-4 min-h-[405px] overflow-hidden">
                  {/* VIEW 0: Real InterviewIQ AI Globe Voice Stage */}
                  <div
                    className={`deck-card absolute inset-3.5 sm:inset-4 rounded-2xl bg-white dark:bg-[#070d1c] border border-lime-500/45 dark:border-secondary-fixed/40 p-4 sm:p-5 shadow-xl flex flex-col justify-between ${
                      currentDeckIndex === 0
                        ? "card-active"
                        : currentDeckIndex === 1
                        ? "card-submerged-2"
                        : "card-submerged-1"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-outline-variant/25">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/40 text-sky-700 dark:text-sky-300 font-mono text-[10px] font-bold">
                          Technical Round
                        </span>
                        <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          SDE · Systems
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-lime-500/15 border border-lime-500/35 text-lime-700 dark:text-secondary-fixed font-mono text-[10px] font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-ping" />
                        Neerja Speaking
                      </span>
                    </div>

                    {/* Centered AI Globe + Speech Prompt */}
                    <div className="py-3 flex flex-col sm:flex-row items-center gap-4">
                      <div className="landing-orb-preview shrink-0 is-speaking">
                        <span className="landing-orb-waves" aria-hidden="true">
                          <span className="landing-wave-ring wave-1" />
                          <span className="landing-wave-ring wave-2" />
                          <span className="landing-wave-ring wave-3" />
                          <span className="landing-wave-ring wave-4" />
                        </span>
                        <NeonSphereOrb speaking={currentDeckIndex === 0} active compact />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-400/30 font-mono text-[10px] font-bold text-sky-600 dark:text-sky-300">
                          <span className="material-symbols-outlined text-[13px]">graphic_eq</span>
                          REAL-TIME VOICE AGENT
                        </div>
                        <div className="p-3 rounded-xl bg-white dark:bg-[#0c1428] border border-sky-400/30 shadow-sm text-left">
                          <p className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug m-0">
                            "Walk me through how Raft handles network partitions and prevents split-brain leader election."
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 font-mono text-[10px]">
                          <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
                            EN / HI / Hinglish
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-lime-500/15 text-lime-700 dark:text-secondary-fixed font-semibold">
                            Mic Ready
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 dark:border-outline-variant/25 flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="text-slate-500 dark:text-slate-400">
                        4-axis rubric + AI model answer
                      </span>
                      <button
                        className="lime-glow-btn px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        onClick={() => onNavigate("InterviewIQ")}
                      >
                        Launch InterviewIQ
                        <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>

                  {/* VIEW 1: Real Scholar AI Tutor Chatbot + Graduation Cap Orb */}
                  <div
                    className={`deck-card absolute inset-3.5 sm:inset-4 rounded-2xl bg-white dark:bg-[#070d1c] border border-purple-400/45 dark:border-purple-500/40 p-4 sm:p-5 shadow-xl flex flex-col justify-between ${
                      currentDeckIndex === 1
                        ? "card-active"
                        : currentDeckIndex === 2
                        ? "card-submerged-2"
                        : "card-submerged-1"
                    }`}
                  >
                    {/* Header matching AITutorPage */}
                    <div className="flex items-center gap-3 pb-2.5 border-b border-slate-200 dark:border-outline-variant/25">
                      <div className="landing-tutor-mini-orb">
                        <NeonSphereOrb
                          variant="tutor"
                          showGradCap
                          speaking={currentDeckIndex === 1}
                          compact
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white font-['Space_Grotesk'] truncate">
                            Scholar AI Tutor
                          </strong>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                            Voice ON
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 m-0 truncate">
                          AI / ML & CS Core · Auto Neerja Readout
                        </p>
                      </div>
                    </div>

                    {/* Real Chat Bubbles */}
                    <div className="py-3 space-y-2">
                      <div className="flex justify-end">
                        <div className="px-3 py-1.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[11px] font-medium shadow">
                          Explain bias-variance tradeoff with an exam tip!
                        </div>
                      </div>
                      <div className="p-2.5 rounded-2xl rounded-tl-sm bg-white dark:bg-[#0d152a] border border-purple-400/30 text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed space-y-1.5">
                        <p className="m-0">
                          Think of archery: high <strong>bias</strong> misses the bullseye consistently (underfitting), while high <strong>variance</strong> scatters arrows wildly (overfitting).
                        </p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-400/25 text-purple-700 dark:text-purple-300 text-[9.5px] font-mono">
                            Real-world analogy
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-mono">
                            Listen 🔊
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 dark:border-outline-variant/25 flex items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        Tap orb to ask by voice
                      </span>
                      <button
                        className="lime-glow-btn px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                        onClick={() => onNavigate("AI Tutor")}
                      >
                        Open AI Tutor
                        <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>

                  {/* VIEW 2: Real Workspace Overview & Syllabus Progress */}
                  <div
                    className={`deck-card absolute inset-3.5 sm:inset-4 rounded-2xl bg-white dark:bg-[#070d1c] border border-sky-400/45 dark:border-sky-400/35 p-4 sm:p-5 shadow-xl flex flex-col justify-between ${
                      currentDeckIndex === 2
                        ? "card-active"
                        : currentDeckIndex === 0
                        ? "card-submerged-2"
                        : "card-submerged-1"
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-outline-variant/25">
                      <div>
                        <div className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white font-['Space_Grotesk']">
                          Workspace Overview & Syllabus
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          Study progress, achievements & career roadmap synced
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-700 dark:text-sky-300 font-mono text-[10px] font-bold">
                        Level 4 · Scholar
                      </span>
                    </div>

                    {/* Mini App KPI Grid */}
                    <div className="grid grid-cols-3 gap-2 py-2.5 text-center font-mono">
                      <div className="p-2 rounded-xl bg-white dark:bg-[#0c1428] border border-slate-200 dark:border-outline-variant/25">
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">Syllabus</div>
                        <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">78%</div>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-[#0c1428] border border-slate-200 dark:border-outline-variant/25">
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">Avg IQ Score</div>
                        <div className="text-sm font-bold text-lime-700 dark:text-secondary-fixed">88/100</div>
                      </div>
                      <div className="p-2 rounded-xl bg-white dark:bg-[#0c1428] border border-slate-200 dark:border-outline-variant/25">
                        <div className="text-[9px] text-slate-500 dark:text-slate-400">Badges</div>
                        <div className="text-sm font-bold text-amber-600 dark:text-amber-400">4 Earned</div>
                      </div>
                    </div>

                    {/* Subject Mastery Bars */}
                    <div className="space-y-2 pb-2 font-mono text-[10.5px]">
                      {[
                        { code: "CS201", title: "Data Structures & Algorithms", pct: 84, color: "from-sky-400 to-blue-500" },
                        { code: "CS302", title: "Operating Systems", pct: 68, color: "from-purple-400 to-fuchsia-500" },
                        { code: "CS304", title: "Database Management Systems", pct: 91, color: "from-emerald-400 to-lime-400" },
                      ].map((subj) => (
                        <div
                          key={subj.code}
                          className="p-2 rounded-xl bg-white dark:bg-[#0c1428] border border-slate-200 dark:border-outline-variant/25 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                              <span className="text-sky-600 dark:text-sky-400 mr-1.5">{subj.code}</span>
                              {subj.title}
                            </span>
                            <span className="font-bold text-slate-700 dark:text-white shrink-0">
                              {subj.pct}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${subj.color}`}
                              style={{ width: `${subj.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2.5 border-t border-slate-200 dark:border-outline-variant/25 flex items-center justify-between text-[10px] font-mono">
                      <span className="text-slate-500 dark:text-slate-400">
                        YouTube lectures + AI topic breakdown
                      </span>
                      <button
                        className="lime-glow-btn px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        onClick={() => onNavigate("Overview")}
                      >
                        Open Workspace
                        <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mirror of the Real Floating Capsule Bottom Navigation Dock */}
                <div className="px-3 pb-3 pt-1 flex flex-col items-center gap-1.5">
                  <div className="w-full max-w-md rounded-full border border-slate-200 dark:border-outline-variant/30 bg-white/90 dark:bg-[#081020]/95 px-2 py-1.5 shadow-lg grid grid-cols-4 gap-1 text-[10px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setCurrentDeckIndex(2)}
                      className={`py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition-all border cursor-pointer ${
                        currentDeckIndex === 2
                          ? "bg-sky-500/15 border-sky-400/50 text-sky-700 dark:text-sky-300 shadow-sm"
                          : "bg-transparent border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">dashboard</span>
                      <span className="truncate">Overview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentDeckIndex(2)}
                      className="py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition-all border border-transparent bg-transparent text-slate-500 dark:text-slate-400 hover:text-emerald-500 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[14px]">menu_book</span>
                      <span className="truncate">Syllabus</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentDeckIndex(1)}
                      className={`py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition-all border cursor-pointer ${
                        currentDeckIndex === 1
                          ? "bg-purple-500/18 border-purple-400/55 text-purple-700 dark:text-purple-300 shadow-sm"
                          : "bg-transparent border-transparent text-slate-500 dark:text-slate-400 hover:text-purple-400"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">psychology</span>
                      <span className="truncate">AI Tutor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentDeckIndex(0)}
                      className={`py-1.5 px-2 rounded-full flex items-center justify-center gap-1 transition-all border cursor-pointer ${
                        currentDeckIndex === 0
                          ? "bg-lime-500/20 border-lime-500/60 text-lime-800 dark:text-secondary-fixed shadow-[0_0_16px_rgba(212,255,36,0.28)]"
                          : "bg-lime-500/10 border-lime-500/30 text-lime-700 dark:text-secondary-fixed/90 hover:bg-lime-500/20"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">mic</span>
                      <span className="truncate">InterviewIQ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PROBLEM VS SOLUTION COMPARISON */}
        <section
          id="why-learnos"
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
        >
          <div data-reveal="up" className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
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
            <div
              data-reveal="sweep-left"
              className="rounded-2xl glass-panel p-8 border border-rose-300 dark:border-error/30 relative flex flex-col justify-between bg-white dark:bg-surface-container-lowest/80 shadow-lg"
            >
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
            <div
              data-reveal="sweep-right"
              style={{ "--reveal-delay": "120ms" } as CSSProperties}
              className="sweep-sheen rounded-2xl glass-panel p-8 border border-lime-500/50 dark:border-secondary-fixed/40 relative flex flex-col justify-between cobalt-glow bg-white dark:bg-surface-container-lowest/80 shadow-2xl"
            >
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
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
          id="features"
        >
          <div data-reveal="up" className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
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
              data-reveal="up"
              style={{ "--reveal-delay": "0ms" } as CSSProperties}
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
              data-reveal="up"
              style={{ "--reveal-delay": "70ms" } as CSSProperties}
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
              data-reveal="up"
              style={{ "--reveal-delay": "140ms" } as CSSProperties}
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
              data-reveal="up"
              style={{ "--reveal-delay": "210ms" } as CSSProperties}
              className="sweep-sheen rounded-2xl glass-panel p-6 border-lime-500/50 dark:border-secondary-fixed/50 relative overflow-hidden flex flex-col justify-between cobalt-glow cursor-pointer"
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
              data-reveal="up"
              style={{ "--reveal-delay": "280ms" } as CSSProperties}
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
              data-reveal="up"
              style={{ "--reveal-delay": "350ms" } as CSSProperties}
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

        {/* FLAGSHIP INTERVIEWIQ STUDIO (LIVE 2-QUESTION GUEST DEMO) */}
        <section
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-10 md:py-12 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
          id="interviewiq"
        >
          <div data-reveal="zoom" className="w-full">
            <LandingInterviewDemo
              isLoggedIn={Boolean(user)}
              onOpenAuthModal={(mode = "signup") => openAuthModal(mode)}
              onNavigateToFullStudio={() => onNavigate("InterviewIQ")}
            />
          </div>
        </section>

        {/* 3-STEP WORKFLOW */}
        <section
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
          id="how-it-works"
        >
          <div data-reveal="up" className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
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
            <div
              data-reveal="sweep-left"
              style={{ "--reveal-delay": "0ms" } as CSSProperties}
              className="rounded-2xl glass-panel p-6 border border-slate-200 dark:border-outline-variant/30 flex flex-col justify-between glass-panel-hover"
            >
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
            <div
              data-reveal="up"
              style={{ "--reveal-delay": "110ms" } as CSSProperties}
              className="rounded-2xl glass-panel p-6 border border-blue-300 dark:border-primary/40 flex flex-col justify-between glass-panel-hover"
            >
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
            <div
              data-reveal="sweep-right"
              style={{ "--reveal-delay": "220ms" } as CSSProperties}
              className="sweep-sheen rounded-2xl glass-panel p-6 border border-lime-500/50 dark:border-secondary-fixed/40 flex flex-col justify-between cobalt-glow glass-panel-hover"
            >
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
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
          id="for-students"
        >
          <div data-reveal="up" className="text-center max-w-3xl mx-auto mb-12 md:mb-14">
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
            <div
              data-reveal="sweep-left"
              style={{ "--reveal-delay": "0ms" } as CSSProperties}
              className="rounded-2xl glass-panel p-8 flex flex-col justify-between glass-panel-hover"
            >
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
            <div
              data-reveal="up"
              style={{ "--reveal-delay": "110ms" } as CSSProperties}
              className="sweep-sheen rounded-2xl glass-panel p-8 flex flex-col justify-between border-lime-500/50 dark:border-secondary-fixed/40 cobalt-glow glass-panel-hover"
            >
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
            <div
              data-reveal="sweep-right"
              style={{ "--reveal-delay": "220ms" } as CSSProperties}
              className="rounded-2xl glass-panel p-8 flex flex-col justify-between glass-panel-hover"
            >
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
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-12 sm:py-16 md:py-20 px-4 sm:px-6 md:px-12 max-w-5xl mx-auto w-full"
          id="faq"
        >
          <div data-reveal="up" className="text-center mb-12">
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

          <div data-reveal="up" style={{ "--reveal-delay": "80ms" } as CSSProperties} className="space-y-3.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl glass-panel border overflow-hidden shadow-sm transition-colors ${
                    isOpen
                      ? "border-sky-400/50 dark:border-secondary-fixed/40"
                      : "border-slate-200 dark:border-outline-variant/30"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    className="w-full p-5 sm:p-6 text-left flex justify-between items-center gap-4 text-base sm:text-lg font-bold font-['Space_Grotesk'] text-slate-950 dark:text-white hover:text-blue-600 dark:hover:text-primary transition-colors bg-transparent border-none cursor-pointer"
                    onClick={() => toggleFaq(idx)}
                  >
                    <span>{item.q}</span>
                    <span
                      className="material-symbols-outlined text-slate-400 dark:text-outline transition-transform duration-200 shrink-0"
                      style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                    >
                      expand_more
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-outline-variant/10 pt-4 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* BOTTOM CALL TO ACTION BANNER */}
        <section
          className="landing-screen-section border-t border-slate-200 dark:border-outline-variant/20 py-12 sm:py-20 md:py-24 px-4 sm:px-6 md:px-12 max-w-[1360px] mx-auto w-full"
          id="deploy"
        >
          <div
            data-reveal="zoom"
            className="sweep-sheen relative rounded-3xl glass-panel p-6 sm:p-10 md:p-16 border border-lime-500/50 dark:border-secondary-fixed/40 cobalt-glow text-center overflow-hidden bg-white/95 dark:bg-surface-container-lowest/80"
          >
            <div className="ambient-orb-blue absolute -bottom-20 -right-20 w-72 h-72 rounded-full pointer-events-none" />
            <div className="ambient-orb-lime absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-50 pointer-events-none" />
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
        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 flex flex-col md:flex-row justify-center items-center gap-4">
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
        </div>
      </footer>
    </div>
  );
}
