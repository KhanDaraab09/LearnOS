import { useEffect, useState } from "react";
import "./WaveThemeTransition.css";

interface WaveThemeTransitionProps {
  active: boolean;
  toDark: boolean;
  origin: { x: number; y: number } | null;
  onComplete: () => void;
}

export function WaveThemeTransition({
  active,
  toDark,
  origin,
  onComplete,
}: WaveThemeTransitionProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!active) {
      setFading(false);
      return;
    }

    setFading(false);

    // After wave expands across screen, initiate smooth fade-out and complete
    const tFade = setTimeout(() => {
      setFading(true);
    }, 560);

    const tEnd = setTimeout(() => {
      onComplete();
    }, 720);

    return () => {
      clearTimeout(tFade);
      clearTimeout(tEnd);
    };
  }, [active, onComplete]);

  if (!active) return null;

  // Calculate coordinates: fallback to top-right where navbar button is located
  const x = origin?.x ?? (typeof window !== "undefined" ? window.innerWidth - 80 : 300);
  const y = origin?.y ?? 32;

  // Calculate maximum distance to the farthest corner of the viewport
  const maxDistX = Math.max(x, typeof window !== "undefined" ? window.innerWidth - x : 800);
  const maxDistY = Math.max(y, typeof window !== "undefined" ? window.innerHeight - y : 600);
  const maxRadius = Math.hypot(maxDistX, maxDistY) + 60;
  const diameter = Math.round(maxRadius * 2.15);

  const stylePosition: React.CSSProperties = {
    left: `${x}px`,
    top: `${y}px`,
    width: `${diameter}px`,
    height: `${diameter}px`,
  };

  return (
    <div
      className={`wave-transition-overlay ${toDark ? "to-dark" : "to-light"} ${
        fading ? "fading" : ""
      }`}
      aria-hidden="true"
    >
      {/* Expanding Primary Submerging Wave */}
      <div
        className={`wave-flood ${toDark ? "to-dark" : "to-light"}`}
        style={stylePosition}
      />

      {/* Concentric Crest Waves */}
      <div className="wave-ripple wave-ripple-1" style={stylePosition} />
      <div className="wave-ripple wave-ripple-2" style={stylePosition} />
      <div className="wave-ripple wave-ripple-3" style={stylePosition} />
    </div>
  );
}
