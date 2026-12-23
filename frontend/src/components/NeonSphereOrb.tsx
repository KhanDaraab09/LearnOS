interface NeonSphereOrbProps {
  thinking?: boolean;
  awakening?: boolean;
  speaking?: boolean;
  active?: boolean;
  compact?: boolean;
  variant?: "interview" | "tutor";
  showGradCap?: boolean;
}

export function NeonSphereOrb({
  thinking = false,
  awakening = false,
  speaking = false,
  active = false,
  compact = false,
  variant = "interview",
  showGradCap = false,
}: NeonSphereOrbProps) {
  const orbClass = [
    "neon-sphere-orb",
    variant === "tutor" ? "variant-tutor" : "variant-interview",
    thinking ? "is-thinking" : "",
    awakening ? "is-awakening" : "",
    speaking ? "is-speaking" : "",
    active ? "is-active" : "",
    compact ? "is-compact" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={orbClass} aria-hidden="true">
      {/* Multi-layered neon backlight behind the sphere */}
      <span className="sphere-backlight sphere-backlight-outer" />
      <span className="sphere-backlight sphere-backlight-inner" />

      {/* Outward voice soundwaves when AI is speaking from the sphere */}
      {speaking && (
        <span className="sphere-voice-waves">
          <span className="voice-wave wave-1" />
          <span className="voice-wave wave-2" />
          <span className="voice-wave wave-3" />
        </span>
      )}

      {/* 3D rotating orbital meridian arcs */}
      <span className="sphere-orbit sphere-orbit-1" />
      <span className="sphere-orbit sphere-orbit-2" />
      <span className="sphere-orbit sphere-orbit-3" />

      {/* Optional Scholar Graduation Cap crest for AI Tutor */}
      {showGradCap && (
        <span className="sphere-grad-cap">
          <svg viewBox="0 0 80 54" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="capTopGrad" x1="8" y1="6" x2="72" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#c084fc" />
                <stop offset="55%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
              <linearGradient id="capBaseGrad" x1="20" y1="24" x2="60" y2="44" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#5b21b6" />
                <stop offset="100%" stopColor="#0f766e" />
              </linearGradient>
            </defs>
            {/* Cap base */}
            <path
              d="M22 24V37C22 41.5 30 45 40 45C50 45 58 41.5 58 37V24"
              fill="url(#capBaseGrad)"
              stroke="#e9d5ff"
              strokeWidth="1.5"
            />
            {/* Top mortarboard diamond */}
            <path
              d="M40 5L74 19L40 33L6 19L40 5Z"
              fill="url(#capTopGrad)"
              stroke="#f3e8ff"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Tassel */}
            <path
              d="M40 19L64 25V39"
              stroke="#fbbf24"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="40" cy="19" r="2.6" fill="#fbbf24" />
            <circle cx="64" cy="40" r="3.4" fill="#fbbf24" />
          </svg>
        </span>
      )}

      {/* Main rotating holographic plasma sphere */}
      <span className="sphere-globe">
        <span className="sphere-plasma-spin" />
        <span className="sphere-mesh-spin" />
        <span className="sphere-rim-light" />
        <span className="sphere-specular" />

        {/* Voice cadence core bars inside the sphere when speaking */}
        <span className="sphere-voice-core">
          <span className="voice-bar bar-1" />
          <span className="voice-bar bar-2" />
          <span className="voice-bar bar-3" />
          <span className="voice-bar bar-4" />
          <span className="voice-bar bar-5" />
        </span>
      </span>
    </div>
  );
}
