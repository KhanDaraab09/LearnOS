import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Key,
  Lock,
  Mail,
  Settings,
  Sparkles,
  User,
  X,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  isValidFirebaseConfig,
  parseFirebaseConfigSnippet,
  type FirebaseWebConfig,
} from "../lib/firebaseAuth";
import "./AuthModal.css";

const logo = "/images/learnos-logo.png";

// Official Google Multi-Color SVG Icon
function GoogleIcon() {
  return (
    <svg className="google-icon-svg" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

export function AuthModal() {
  const {
    isAuthModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    signInWithGoogle,
    signInWithGoogleDemo,
    signUpWithEmail,
    signInWithEmail,
    isFirebaseConfigured,
    firebaseConfig,
    saveAndInitFirebase,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Firebase Web Config setup panel state
  const [showFirebaseSetup, setShowFirebaseSetup] = useState(false);
  const [configDraft, setConfigDraft] = useState<FirebaseWebConfig>(firebaseConfig);
  const [snippetInput, setSnippetInput] = useState("");
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [setupError, setSetupError] = useState("");

  useEffect(() => {
    setConfigDraft(firebaseConfig);
  }, [firebaseConfig]);

  // Close on Escape key and prevent background body scrolling
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeAuthModal();
      }
    }
    if (isAuthModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isAuthModalOpen, closeAuthModal]);

  useEffect(() => {
    setError("");
    setPassword("");
    setSetupError("");
  }, [authModalMode, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const isSignUp = authModalMode === "signup";
  const authorizedHost = window.location.hostname || "localhost";

  const getPasswordStrength = () => {
    if (!password) return null;
    if (password.length < 6) return "weak";
    if (password.length < 10) return "medium";
    return "strong";
  };

  const handleGoogleClick = async () => {
    setError("");
    setSubmitting(true);
    const res = await signInWithGoogle();
    setSubmitting(false);
    if (res?.needsSetup) {
      setShowFirebaseSetup(true);
    } else if (res?.error) {
      setError(res.error);
    }
  };

  const handleSnippetChange = (raw: string) => {
    setSnippetInput(raw);
    const parsed = parseFirebaseConfigSnippet(raw);
    if (parsed) {
      setConfigDraft((prev) => ({
        apiKey: parsed.apiKey || prev.apiKey,
        authDomain: parsed.authDomain || prev.authDomain,
        projectId: parsed.projectId || prev.projectId,
        storageBucket: parsed.storageBucket || prev.storageBucket || "",
        messagingSenderId: parsed.messagingSenderId || prev.messagingSenderId || "",
        appId: parsed.appId || prev.appId,
      }));
      setSetupError("");
    }
  };

  const handleSaveAndSignInFirebase = async () => {
    setSetupError("");
    if (!isValidFirebaseConfig(configDraft)) {
      setSetupError(
        "Enter apiKey, authDomain, projectId, and appId (or paste your firebaseConfig snippet)."
      );
      return;
    }

    setSubmitting(true);
    await saveAndInitFirebase(configDraft);
    const res = await signInWithGoogle(configDraft);
    setSubmitting(false);

    if (res?.error) {
      setSetupError(res.error);
    } else {
      setShowFirebaseSetup(false);
    }
  };

  const handleUseDemoAccount = () => {
    signInWithGoogleDemo();
    setShowFirebaseSetup(false);
  };

  const copyDomainToClipboard = () => {
    navigator.clipboard.writeText(authorizedHost);
    setCopiedDomain(true);
    setTimeout(() => setCopiedDomain(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    if (isSignUp) {
      if (!name.trim()) {
        setError("Please enter your name");
        setSubmitting(false);
        return;
      }
      const res = await signUpWithEmail(email, password, name);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
      }
    } else {
      const res = await signInWithEmail(email, password);
      setSubmitting(false);
      if (res.error) {
        setError(res.error);
      }
    }
  };

  const autofillDemoAccount = () => {
    setName("Sarah Connor");
    setEmail("sarah.learner@learnos.ai");
    setPassword("learnos2026");
    setError("");
  };

  return (
    <div
      className="auth-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="auth-modal-card">
        <div className="auth-modal-glow" aria-hidden="true" />

        <button
          className="auth-close-btn"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
        >
          <X size={16} />
        </button>

        {showFirebaseSetup ? (
          /* ========================================================
             FIREBASE AUTHENTICATION SETUP PANEL
             ======================================================== */
          <div className="auth-setup-panel">
            <button
              type="button"
              className="auth-back-link"
              onClick={() => {
                setShowFirebaseSetup(false);
                setSetupError("");
              }}
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>

            <div className="auth-setup-header">
              <div className="auth-google-badge auth-firebase-badge">
                <Flame size={13} />
                <span>Firebase Authentication</span>
              </div>
              <h3 className="auth-setup-title">Connect Firebase Google Auth</h3>
              <p className="auth-setup-desc">
                Paste your Firebase <code>firebaseConfig</code> snippet below or enter your Web App keys to sign in with Google via Firebase.
              </p>
            </div>

            {setupError && (
              <div className="auth-error-banner" role="alert">
                <AlertCircle size={15} />
                <span>{setupError}</span>
              </div>
            )}

            <div className="auth-setup-field">
              <label className="auth-label" htmlFor="firebase-snippet">
                Quick Paste (`firebaseConfig` snippet or JSON)
              </label>
              <textarea
                id="firebase-snippet"
                className="auth-snippet-input"
                rows={2}
                placeholder={'Paste const firebaseConfig = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };'}
                value={snippetInput}
                onChange={(e) => handleSnippetChange(e.target.value)}
              />
            </div>

            <div className="auth-firebase-grid">
              <div className="auth-setup-field">
                <label className="auth-label" htmlFor="fb-api-key">
                  API Key
                </label>
                <div className="auth-input-wrapper">
                  <Key size={14} className="auth-input-icon" />
                  <input
                    id="fb-api-key"
                    type="text"
                    className="auth-input"
                    placeholder="AIzaSy..."
                    value={configDraft.apiKey}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, apiKey: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="auth-setup-field">
                <label className="auth-label" htmlFor="fb-project-id">
                  Project ID
                </label>
                <div className="auth-input-wrapper">
                  <Flame size={14} className="auth-input-icon" />
                  <input
                    id="fb-project-id"
                    type="text"
                    className="auth-input"
                    placeholder="your-project-id"
                    value={configDraft.projectId}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, projectId: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="auth-setup-field">
                <label className="auth-label" htmlFor="fb-auth-domain">
                  Auth Domain
                </label>
                <div className="auth-input-wrapper">
                  <Settings size={14} className="auth-input-icon" />
                  <input
                    id="fb-auth-domain"
                    type="text"
                    className="auth-input"
                    placeholder="project.firebaseapp.com"
                    value={configDraft.authDomain}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, authDomain: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="auth-setup-field">
                <label className="auth-label" htmlFor="fb-app-id">
                  App ID
                </label>
                <div className="auth-input-wrapper">
                  <Sparkles size={14} className="auth-input-icon" />
                  <input
                    id="fb-app-id"
                    type="text"
                    className="auth-input"
                    placeholder="1:123456:web:abc..."
                    value={configDraft.appId}
                    onChange={(e) =>
                      setConfigDraft((prev) => ({ ...prev, appId: e.target.value }))
                    }
                  />
                </div>
              </div>
            </div>

            {/* Authorized Domain Helper */}
            <div className="auth-origin-box">
              <div className="auth-origin-info">
                <span className="auth-origin-label">Firebase Authorized Domain:</span>
                <code className="auth-origin-code">{authorizedHost}</code>
              </div>
              <button
                type="button"
                className="auth-copy-btn"
                onClick={copyDomainToClipboard}
                title="Copy domain to clipboard"
              >
                {copiedDomain ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                <span>{copiedDomain ? "Copied" : "Copy"}</span>
              </button>
            </div>

            {/* Step-by-step guidance */}
            <div className="auth-setup-guide">
              <div className="auth-guide-step">
                <span className="step-num">1</span>
                <span>
                  Open{" "}
                  <a
                    href="https://console.firebase.google.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="auth-external-link"
                  >
                    Firebase Console <ExternalLink size={11} />
                  </a>{" "}
                  &rarr; Project Settings &rarr; Add Web App
                </span>
              </div>
              <div className="auth-guide-step">
                <span className="step-num">2</span>
                <span>
                  In <strong>Authentication &rarr; Sign-in method</strong>, enable <strong>Google</strong> &amp; <strong>Email/Password</strong>
                </span>
              </div>
              <div className="auth-guide-step">
                <span className="step-num">3</span>
                <span>
                  Add <code>{authorizedHost}</code> under <strong>Authentication &rarr; Settings &rarr; Authorized domains</strong>
                </span>
              </div>
            </div>

            <button
              type="button"
              className="auth-submit-btn"
              onClick={handleSaveAndSignInFirebase}
              disabled={submitting}
            >
              {submitting ? (
                <span>Connecting Firebase...</span>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Save & Sign In with Google</span>
                </>
              )}
            </button>

            <button
              type="button"
              className="auth-demo-alt-btn"
              onClick={handleUseDemoAccount}
            >
              Or continue with a Demo Google Account for now
            </button>
          </div>
        ) : (
          /* ========================================================
             STANDARD AUTHENTICATION MODAL VIEW
             ======================================================== */
          <>
            {/* Brand Header */}
            <div className="auth-header">
              <div className="auth-brand-badge">
                <img src={logo} alt="" className="auth-brand-logo" />
                <span>LearnOS Account</span>
              </div>
              <h2 id="auth-modal-title" className="auth-title">
                {isSignUp ? "Create your account" : "Welcome back"}
              </h2>
              <p className="auth-subtitle">
                {isSignUp
                  ? "Start mastering skills with your AI learning operating system."
                  : "Sign in to resume your interviews, syllabus, and roadmaps."}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="auth-tabs">
              <button
                type="button"
                className={`auth-tab-btn ${!isSignUp ? "active" : ""}`}
                onClick={() => openAuthModal("signin")}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab-btn ${isSignUp ? "active" : ""}`}
                onClick={() => openAuthModal("signup")}
              >
                Create Account
              </button>
            </div>

            {/* Google Sign-In via Firebase */}
            <div className="auth-google-wrapper">
              <button
                type="button"
                className="auth-google-btn"
                onClick={handleGoogleClick}
                disabled={submitting}
              >
                <GoogleIcon />
                <span>
                  {isSignUp ? "Sign up with Google" : "Continue with Google"}
                </span>
              </button>

              <button
                type="button"
                className="auth-google-gear-btn"
                onClick={() => setShowFirebaseSetup(true)}
                title="Configure Firebase Authentication"
                aria-label="Firebase Authentication Settings"
              >
                <Settings size={15} />
              </button>
            </div>

            {isFirebaseConfigured && (
              <div className="auth-google-status-pill">
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#10b981",
                    display: "inline-block",
                  }}
                />
                Firebase Google Auth Active
              </div>
            )}

            {/* Divider */}
            <div className="auth-divider">
              <span className="auth-divider-line" />
              <span className="auth-divider-text">or with email</span>
              <span className="auth-divider-line" />
            </div>

            {/* Form */}
            <form className="auth-form" onSubmit={handleSubmit}>
              {error && (
                <div className="auth-error-banner" role="alert">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              {isSignUp && (
                <div className="auth-field">
                  <label className="auth-label" htmlFor="auth-name">
                    Full Name
                  </label>
                  <div className="auth-input-wrapper">
                    <User size={16} className="auth-input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="auth-input"
                      placeholder="e.g. Maya Patel"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-email">
                  Email Address
                </label>
                <div className="auth-input-wrapper">
                  <Mail size={16} className="auth-input-icon" />
                  <input
                    id="auth-email"
                    type="email"
                    className="auth-input"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-password">
                  <span>Password</span>
                  {!isSignUp && (
                    <button
                      type="button"
                      className="auth-text-link"
                      style={{ fontSize: "0.72rem" }}
                      onClick={() =>
                        alert("Password reset instructions will be sent to your email.")
                      }
                    >
                      Forgot?
                    </button>
                  )}
                </label>
                <div className="auth-input-wrapper">
                  <Lock size={16} className="auth-input-icon" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    className="auth-input"
                    placeholder={isSignUp ? "At least 6 characters" : "Enter your password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {isSignUp && password && (
                  <div className="password-strength">
                    <div
                      className={`password-strength-bar strength-${getPasswordStrength()}`}
                    />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={submitting}
              >
                {submitting ? (
                  <span>Connecting...</span>
                ) : isSignUp ? (
                  <>
                    <Sparkles size={16} />
                    <span>Create Free Account</span>
                  </>
                ) : (
                  <>
                    <Zap size={16} />
                    <span>Sign In to LearnOS</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer switch note */}
            <div className="auth-switch-note">
              {isSignUp ? (
                <>
                  Already have an account?
                  <button
                    type="button"
                    className="auth-text-link"
                    onClick={() => openAuthModal("signin")}
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  Don't have an account yet?
                  <button
                    type="button"
                    className="auth-text-link"
                    onClick={() => openAuthModal("signup")}
                  >
                    Create one now
                  </button>
                </>
              )}
            </div>

            {/* Firebase connection status / Dev Mode Indicator */}
            <div className="auth-dev-badge">
              <span>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: isFirebaseConfigured ? "#10b981" : "#38bdf8",
                    display: "inline-block",
                  }}
                />
                {isFirebaseConfigured ? "Firebase Auth Ready" : "Demo Fallback Active"}
              </span>

              <div style={{ display: "flex", gap: "6px" }}>
                {!isFirebaseConfigured && (
                  <button
                    type="button"
                    className="auth-quick-fill-btn"
                    onClick={autofillDemoAccount}
                    title="Fill test email credentials"
                  >
                    Demo Fill
                  </button>
                )}
                <button
                  type="button"
                  className="auth-quick-fill-btn"
                  onClick={() => setShowFirebaseSetup(true)}
                  title="Configure Firebase Authentication"
                >
                  {isFirebaseConfigured ? "Firebase Config" : "Setup Firebase"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
