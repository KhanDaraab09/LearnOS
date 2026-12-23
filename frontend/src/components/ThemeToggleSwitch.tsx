import type { MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import "./ThemeToggleSwitch.css";

interface ThemeToggleSwitchProps {
  dark: boolean;
  onToggle: (event?: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

export function ThemeToggleSwitch({
  dark,
  onToggle,
  className = "",
}: ThemeToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Dark mode active, switch to light mode" : "Light mode active, switch to dark mode"}
      title={dark ? "Dark Mode On — Click for Light Mode" : "Light Mode On — Click for Dark Mode"}
      onClick={(e) => onToggle(e)}
      className={`theme-pill-switch ${dark ? "is-dark" : "is-light"} ${className}`.trim()}
    >
      <span className="theme-pill-track-icons" aria-hidden="true">
        <span className="track-icon track-sun">
          <Sun size={13} strokeWidth={2.3} />
        </span>
        <span className="track-icon track-moon">
          <Moon size={13} strokeWidth={2.3} />
        </span>
      </span>

      <span className="theme-pill-thumb" aria-hidden="true">
        {dark ? (
          <Moon key="thumb-moon" size={15} strokeWidth={2.4} className="thumb-icon moon" />
        ) : (
          <Sun key="thumb-sun" size={15} strokeWidth={2.4} className="thumb-icon sun" />
        )}
      </span>
    </button>
  );
}
