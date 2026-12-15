import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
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
    isSupabaseConfigured,
    isGoogleConfigured,
    googleClientId,
    saveGoogleClientId,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Real Google Sign-In setup state
  const [showGoogleSetup, setShowGoogleSetup] = useState(false);
  const [tempClientId, setTempClientId] = useState(googleClientId || "");
  const [copiedOrigin, setCopiedOrigin] = useState(false);
  const [setupError, setSetupError] = useState("");

  useEffect(() => {
    setTempClientId(googleClientId);
  }, [googleClientId]);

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

  // Reset form when modal opens or mode changes
  useEffect(() => {
    setError("");
    setPassword("");
    setSetupError("");
  }, [authModalMode, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const isSignUp = authModalMode === "signup";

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
      setShowGoogleSetup(true);
    } else if (res?.error) {
      setError(res.error);
    }
  };

  const handleSaveAndSignInGoogle = async () => {
    setSetupError("");
    if (!tempClientId.trim()) {
      setSetupError("Please enter your Google OAuth Web Client ID.");
      return;
    }
    saveGoogleClientId(tempClientId.trim());
    setSubmitting(true);
    const res = await signInWithGoogle(tempClientId.trim());
    setSubmitting(false);
    if (res?.error) {
      setSetupError(res.error);
    } else {
      setShowGoogleSetup(false);
    }
  };

  const handleUseDemoAccount = () => {
    signInWithGoogleDemo();
    setShowGoogleSetup(false);
  };

  const copyOriginToClipboard = () => {
    navigator.clipboard.writeText(window.location.origin);
    setCopiedOrigin(true);
    setTimeout(() => setCopiedOrigin(false), 2000);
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

        {showGoogleSetup ? (
          /* ========================================================
             REAL GOOGLE AUTHENTICATION SETUP PANEL
             ======================================================== */
          <div className="auth-setup-panel">
            <button
              type="button"
              className="auth-back-link"
              onClick={() => {
                setShowGoogleSetup(false);
                setSetupError("");
              }}
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>

            <div className="auth-setup-header">
              <div className="auth-google-badge">
                <GoogleIcon />
                <span>Google OAuth 2.0</span>
              </div>
              <h3 className="auth-setup-title">Real Google Sign-In</h3>
              <p className="auth-setup-desc">
                Sign in with your authentic Google account to use your original details (real name, original email, and Google profile picture).
              </p>
            </div>

            {setupError && (
              <div className="auth-error-banner" role="alert">
                <AlertCircle size={15} />
                <span>{setupError}</span>
              </div>
            )}

            <div className="auth-setup-field">
              <label className="auth-label" htmlFor="google-client-id">
                Google OAuth Web Client ID
              </label>
              <div className="auth-input-wrapper">
                <Key size={16} className="auth-input-icon" />
                <input
                  id="google-client-id"
                  type="text"
                  className="auth-input"
                  placeholder="e.g. 123456789-abcdef.apps.googleusercontent.com"
                  value={tempClientId}
                  onChange={(e) => setTempClientId(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            {/* Quick helper for Authorized Origin */}
            <div className="auth-origin-box">
              <div className="auth-origin-info">
                <span className="auth-origin-label">Authorized JavaScript Origin:</span>
                <code className="auth-origin-code">{window.location.origin}</code>
              </div>
              <button
                type="button"
                className="auth-copy-btn"
                onClick={copyOriginToClipboard}
                title="Copy origin to clipboard"
              >
                {copiedOrigin ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                <span>{copiedOrigin ? "Copied" : "Copy"}</span>
              </button>
            </div>

            {/* Step-by-step guidance */}
            <div className="auth-setup-guide">
              <div className="auth-guide-step">
                <span className="step-num">1</span>
                <span>
                  Open{" "}
                  <a
                    href="https://console.cloud.google.com/apis/credentials"
                    target="_blank"
                    rel="noreferrer"
                    className="auth-external-link"
                  >
                    Google Cloud Console <ExternalLink size={11} />
                  </a>
                </span>
              </div>
              <div className="auth-guide-step">
                <span className="step-num">2</span>
                <span>
                  Click <strong>Create Credentials</strong> &rarr; <strong>OAuth client ID</strong> &rarr; <strong>Web Application</strong>
                </span>
              </div>
              <div className="auth-guide-step">
                <span className="step-num">3</span>
                <span>
                  Add <code>{window.location.origin}</code> to <strong>Authorized JavaScript origins</strong>
                </span>
              </div>
            </div>

            <button
              type="button"
              className="auth-submit-btn"
              onClick={handleSaveAndSignInGoogle}
              disabled={submitting}
            >
              {submitting ? (
                <span>Launching Google...</span>
              ) : (
                <>
                  <Sparkles size={16} />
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

            {/* Google OAuth Action */}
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
                onClick={() => setShowGoogleSetup(true)}
                title="Configure Real Google OAuth Client ID"
                aria-label="Google Authentication Settings"
              >
                <Settings size={15} />
              </button>
            </div>

            {isGoogleConfigured && (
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
                Real Google Authenticator Active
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

            {/* Supabase connection status / Dev Mode Indicator */}
            <div className="auth-dev-badge">
              <span>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background:
                      isSupabaseConfigured || isGoogleConfigured
                        ? "#10b981"
                        : "#38bdf8",
                    display: "inline-block",
                  }}
                />
                {isSupabaseConfigured
                  ? "Live Supabase Auth"
                  : isGoogleConfigured
                  ? "Real Google Auth Ready"
                  : "Demo Fallback Active"}
              </span>

              <div style={{ display: "flex", gap: "6px" }}>
                {!isSupabaseConfigured && (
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
                  onClick={() => setShowGoogleSetup(true)}
                  title="Configure Real Google OAuth Client ID"
                >
                  {isGoogleConfigured ? "Google Config" : "Setup Google"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
