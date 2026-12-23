import { useEffect, useRef, useState } from "react";
import { ChevronUp, LogOut, Settings, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./UserAccountDropdown.css";

interface UserAccountDropdownProps {
  collapsed?: boolean;
  variant?: "sidebar" | "topbar";
  onOpenFeatureTour?: () => void;
}

export function UserAccountDropdown({
  collapsed = false,
  variant = "sidebar",
  onOpenFeatureTour,
}: UserAccountDropdownProps) {
  const { user, logout, openAuthModal } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (!user) {
    return (
      <div
        className={`user-account-container ${
          variant === "topbar" ? "is-topbar" : ""
        }`}
      >
        <button
          className="user-profile-trigger"
          onClick={() => openAuthModal("signin")}
          title="Sign In / Create Account"
        >
          <div className="user-avatar-wrapper" style={{ background: "rgba(255,255,255,0.1)" }}>
            <UserCheck size={17} />
          </div>
          {!collapsed && (
            <div className="user-info-text">
              <span className="user-name-line">
                {variant === "topbar" ? "Sign In" : "Guest Learner"}
              </span>
              {variant !== "topbar" && (
                <span className="user-email-line" style={{ color: "#38bdf8" }}>
                  Click to Sign In
                </span>
              )}
            </div>
          )}
        </button>
      </div>
    );
  }

  const initial = user.name ? user.name.charAt(0).toUpperCase() : "U";
  const displayName =
    variant === "topbar" ? user.name.split(" ")[0] || user.name : user.name;

  return (
    <div
      className={`user-account-container ${
        variant === "topbar" ? "is-topbar" : ""
      }`}
      ref={containerRef}
    >
      <button
        className="user-profile-trigger"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="true"
        title={user.name}
      >
        <div className="user-avatar-wrapper">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="user-avatar-img"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>

        {!collapsed && (
          <>
            <div className="user-info-text">
              <span className="user-name-line">{displayName}</span>
              {variant !== "topbar" && (
                <span className="user-email-line">{user.email}</span>
              )}
            </div>
            <ChevronUp
              size={15}
              className={`user-dropdown-arrow ${open ? "open" : ""}`}
            />
          </>
        )}
      </button>

      {open && (
        <div className="user-dropdown-menu" role="menu">
          <div className="dropdown-header">
            <span className="user-name-line" style={{ fontSize: "0.9rem" }}>
              {user.name}
            </span>
            <span className="user-email-line">{user.email}</span>
            <div
              className={`dropdown-badge ${
                user.provider === "google" ? "google" : "email"
              }`}
            >
              <ShieldCheck size={12} />
              <span>
                {user.provider === "google"
                  ? "Google Account"
                  : "Email Verified"}
              </span>
            </div>
          </div>

          <div className="dropdown-items">
            {onOpenFeatureTour && (
              <button
                className="dropdown-item"
                onClick={() => {
                  setOpen(false);
                  onOpenFeatureTour();
                }}
              >
                <Sparkles size={15} />
                <span>Flagship Feature Tour</span>
              </button>
            )}

            <button
              className="dropdown-item"
              onClick={() => {
                setOpen(false);
                alert("Account profile settings are active with LearnOS.");
              }}
            >
              <Settings size={15} />
              <span>Account Settings</span>
            </button>

            <button
              className="dropdown-item danger"
              onClick={async () => {
                setOpen(false);
                await logout();
              }}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
