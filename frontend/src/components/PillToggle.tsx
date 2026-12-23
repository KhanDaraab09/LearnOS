import type { ReactNode } from "react";
import { Check, X } from "lucide-react";
import "./PillToggle.css";

interface PillToggleProps {
  checked: boolean;
  onChange: (nextChecked: boolean) => void;
  label?: string;
  onIcon?: ReactNode;
  offIcon?: ReactNode;
  ariaLabel: string;
  title?: string;
  className?: string;
}

export function PillToggle({
  checked,
  onChange,
  label,
  onIcon,
  offIcon,
  ariaLabel,
  title,
  className = "",
}: PillToggleProps) {
  return (
    <div className={`learnos-toggle-group ${className}`.trim()}>
      {label && (
        <span
          className={`learnos-toggle-label ${checked ? "is-on" : "is-off"}`}
          onClick={() => onChange(!checked)}
        >
          {label}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        title={title || ariaLabel}
        onClick={() => onChange(!checked)}
        className={`learnos-pill-toggle ${checked ? "is-on" : "is-off"}`}
      >
        <span className="learnos-pill-track-icons" aria-hidden="true">
          <span className="track-hint track-hint-left">
            {offIcon ?? <X size={11} strokeWidth={2.6} />}
          </span>
          <span className="track-hint track-hint-right">
            {onIcon ?? <Check size={11} strokeWidth={2.6} />}
          </span>
        </span>
        <span className="learnos-pill-thumb" aria-hidden="true">
          {checked
            ? (onIcon ?? <Check size={12} strokeWidth={2.8} />)
            : (offIcon ?? <X size={12} strokeWidth={2.6} />)}
        </span>
      </button>
    </div>
  );
}
