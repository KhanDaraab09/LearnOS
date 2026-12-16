interface NeonSphereOrbProps {
  thinking?: boolean;
  awakening?: boolean;
  speaking?: boolean;
  active?: boolean;
  compact?: boolean;
}

export function NeonSphereOrb({
  thinking = false,
  awakening = false,
  speaking = false,
  active = false,
  compact = false,
}: NeonSphereOrbProps) {
  const orbClass = [
    "neon-sphere-orb",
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
