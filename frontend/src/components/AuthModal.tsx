import { useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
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
    signUpWithEmail,
    signInWithEmail,
    isSupabaseConfigured,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeAuthModal();
      }
    }
    if (isAuthModalOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  // Reset form when modal opens or mode changes
  useEffect(() => {
    setError("");
    setPassword("");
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
    if (res?.error) {
      setError(res.error);
    }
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

        {/* Google OAuth Button */}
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
                background: isSupabaseConfigured ? "#10b981" : "#38bdf8",
                display: "inline-block",
              }}
            />
            {isSupabaseConfigured
              ? "Live Supabase Auth"
              : "Demo Fallback Active"}
          </span>

          {!isSupabaseConfigured && (
            <button
              type="button"
              className="auth-quick-fill-btn"
              onClick={autofillDemoAccount}
              title="Click to fill test credentials"
            >
              Fill Test Credentials
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
