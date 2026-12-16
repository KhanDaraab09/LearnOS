import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  Lock,
  Mic,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  buildMemberSerial,
  downloadCertificatePng,
  downloadMemberBadgePng,
  downloadSingleBadgePng,
  formatStudyDuration,
  getLearningStatsSnapshot,
  LEVEL_TIERS,
  type AchievementBadge,
  type BadgeCategory,
  type LearningStatsSnapshot,
} from "../lib/achievements";
import "./Achievements.css";

interface AchievementsPageProps {
  onNavigateToInterview: () => void;
  onNavigateToSyllabus: () => void;
}

export function AchievementsPage({
  onNavigateToInterview,
  onNavigateToSyllabus,
}: AchievementsPageProps) {
  const { user } = useAuth();
  const [stats, setStats] = useState<LearningStatsSnapshot>(() =>
    getLearningStatsSnapshot()
  );
  const [filter, setFilter] = useState<"all" | BadgeCategory | "unlocked">("all");
  const [credentialTab, setCredentialTab] = useState<"badge" | "certificate">("badge");
  const [displayName, setDisplayName] = useState<string>(
    () => user?.name?.trim() || "LearnOS Member"
  );
  const [downloadedNotice, setDownloadedNotice] = useState<string>("");

  useEffect(() => {
    if (user?.name?.trim()) {
      setDisplayName(user.name.trim());
    }
  }, [user?.name]);

  // Refresh live snapshot every 5s while viewing Achievements
  useEffect(() => {
    setStats(getLearningStatsSnapshot());
    const id = window.setInterval(() => {
      setStats(getLearningStatsSnapshot());
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const memberName = displayName.trim() || "LearnOS Member";
  const memberId = buildMemberSerial(user?.email || memberName);
  const issueDate = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const notifyDownload = (label: string) => {
    setDownloadedNotice(`${label} downloaded!`);
    window.setTimeout(() => setDownloadedNotice(""), 2600);
  };

  const filteredBadges = stats.badges.filter((badge) => {
    if (filter === "unlocked") return badge.unlocked;
    if (filter === "all") return true;
    return badge.category === filter;
  });

  const getBadgeIcon = (badge: AchievementBadge) => {
    if (badge.id === "learnos-member") return ShieldCheck;
    if (badge.category === "time") return Clock;
    if (badge.id.includes("interview")) return Mic;
    if (badge.id.includes("syllabus")) return BookOpen;
    if (badge.id.includes("roadmap")) return Target;
    return Sparkles;
  };

  return (
    <section className="page-content achievements-page">
      {/* Page Header */}
      <div className="achievements-header">
        <div>
          <p className="eyebrow">
            <Trophy size={15} />
            LEVELS, BADGES &amp; VERIFIED CREDENTIALS
          </p>
          <h1>Achievements &amp; Member Credentials</h1>
          <p className="muted">
            Earn XP from active study time and module milestones, climb level cards, and download your official LearnOS Member Badge or Certificate.
          </p>
        </div>

        <div className="achievements-quick-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => {
              downloadMemberBadgePng({ memberName, stats, memberId, issueDate });
              notifyDownload("LearnOS Member Badge");
            }}
          >
            <Download size={16} />
            Download Member Badge
          </button>
          <button
            type="button"
            className="secondary-button"
            onClick={() => {
              downloadCertificatePng({ memberName, stats, memberId, issueDate });
              notifyDownload("Achievement Certificate");
            }}
          >
            <Award size={16} />
            Download Certificate
          </button>
        </div>
      </div>

      {downloadedNotice && (
        <div className="achievement-toast" role="status">
          <CheckCircle2 size={16} />
          <span>{downloadedNotice}</span>
        </div>
      )}

      {/* Current Level & XP Banner */}
      <div className="level-hero-card">
        <div className="level-hero-main">
          <div className="level-rank-orb" style={{ borderColor: stats.currentLevel.accent }}>
            <span className="rank-eyebrow">LVL</span>
            <strong>{stats.currentLevel.level}</strong>
          </div>

          <div className="level-hero-copy">
            <div className="level-title-row">
              <span className="level-pill" style={{ color: stats.currentLevel.accent }}>
                {stats.currentLevel.subtitle}
              </span>
              <span className="xp-pill">{stats.xp.toLocaleString()} XP</span>
            </div>
            <h2>{stats.currentLevel.title}</h2>
            <p className="muted">{stats.currentLevel.perk}</p>

            <div className="level-progress-wrap">
              <div className="level-progress-labels">
                <span>
                  {stats.nextLevel
                    ? `Progress to Level ${stats.nextLevel.level} (${stats.nextLevel.title})`
                    : "Maximum Rank Reached!"}
                </span>
                <strong>
                  {stats.nextLevel
                    ? `${stats.xp} / ${stats.nextLevel.minXp} XP (${stats.levelProgressPct}%)`
                    : "100%"}
                </strong>
              </div>
              <div className="level-progress-track">
                <div
                  className="level-progress-fill"
                  style={{
                    width: `${stats.levelProgressPct}%`,
                    background: stats.currentLevel.accent,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="level-hero-stats">
          <div className="mini-stat-chip">
            <Clock size={16} />
            <div>
              <strong>{formatStudyDuration(stats.studySeconds)}</strong>
              <span>Active Study Time</span>
            </div>
          </div>
          <div className="mini-stat-chip">
            <Trophy size={16} />
            <div>
              <strong>
                {stats.unlockedCount} / {stats.badges.length}
              </strong>
              <span>Badges Earned</span>
            </div>
          </div>
          <div className="mini-stat-chip">
            <BookOpen size={16} />
            <div>
              <strong>{stats.topicsCompleted}</strong>
              <span>Topics Done</span>
            </div>
          </div>
          <div className="mini-stat-chip">
            <Mic size={16} />
            <div>
              <strong>{stats.interviewsCompleted}</strong>
              <span>Interviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* Level Progression Cards */}
      <div className="achievements-section">
        <div className="section-heading-row">
          <div>
            <h3>Level Progression Cards</h3>
            <p className="muted">Earn XP from study minutes, syllabus topics, AI Tutor prompts, and InterviewIQ scores.</p>
          </div>
        </div>

        <div className="level-cards-grid">
          {LEVEL_TIERS.map((tier) => {
            const unlocked = stats.xp >= tier.minXp;
            const isCurrent = stats.currentLevel.level === tier.level;
            return (
              <article
                key={tier.level}
                className={`level-tier-card ${unlocked ? "unlocked" : "locked"} ${
                  isCurrent ? "current" : ""
                }`}
              >
                <div className="tier-top">
                  <span className="tier-badge" style={{ borderColor: tier.accent, color: tier.accent }}>
                    LVL {tier.level}
                  </span>
                  {isCurrent ? (
                    <span className="tier-status current">CURRENT</span>
                  ) : unlocked ? (
                    <span className="tier-status done">UNLOCKED</span>
                  ) : (
                    <span className="tier-status locked">
                      <Lock size={11} /> {tier.minXp} XP
                    </span>
                  )}
                </div>
                <h4>{tier.title}</h4>
                <p className="tier-perk">{tier.perk}</p>
                <div className="tier-footer">
                  <span>Min XP: {tier.minXp}</span>
                  <span>{tier.subtitle}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Downloadable LearnOS Member Badge & Certificate Studio */}
      <div className="credential-studio-card">
        <div className="credential-studio-header">
          <div>
            <p className="eyebrow">
              <ShieldCheck size={15} />
              DOWNLOADABLE DISPLAY CREDENTIALS
            </p>
            <h3>Official LearnOS Member Badge &amp; Achievement Certificate</h3>
            <p className="muted">
              Personalize your display name and download a high-resolution PNG badge or certificate to showcase on LinkedIn, GitHub, or your portfolio.
            </p>
          </div>

          <div className="credential-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={credentialTab === "badge"}
              className={`credential-tab-btn ${credentialTab === "badge" ? "active" : ""}`}
              onClick={() => setCredentialTab("badge")}
            >
              <ShieldCheck size={15} />
              Member Badge
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={credentialTab === "certificate"}
              className={`credential-tab-btn ${credentialTab === "certificate" ? "active" : ""}`}
              onClick={() => setCredentialTab("certificate")}
            >
              <Award size={15} />
              Certificate
            </button>
          </div>
        </div>

        <div className="credential-studio-body">
          {/* Controls */}
          <div className="credential-controls">
            <label className="credential-field">
              <span>Recipient / Display Name</span>
              <input
                type="text"
                value={displayName}
                maxLength={32}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Enter your full name"
              />
            </label>

            <div className="credential-meta-grid">
              <div>
                <span>Member ID</span>
                <strong>{memberId}</strong>
              </div>
              <div>
                <span>Current Rank</span>
                <strong>
                  LVL {stats.currentLevel.level} • {stats.currentLevel.title}
                </strong>
              </div>
              <div>
                <span>Issue Date</span>
                <strong>{issueDate}</strong>
              </div>
              <div>
                <span>Earned Badges</span>
                <strong>
                  {stats.unlockedCount} of {stats.badges.length}
                </strong>
              </div>
            </div>

            <div className="credential-download-row">
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  if (credentialTab === "badge") {
                    downloadMemberBadgePng({ memberName, stats, memberId, issueDate });
                    notifyDownload("Official LearnOS Member Badge (.PNG)");
                  } else {
                    downloadCertificatePng({ memberName, stats, memberId, issueDate });
                    notifyDownload("LearnOS Achievement Certificate (.PNG)");
                  }
                }}
              >
                <Download size={16} />
                {credentialTab === "badge"
                  ? "Download Member Badge (.PNG)"
                  : "Download Certificate (.PNG)"}
              </button>
            </div>
          </div>

          {/* Live Preview */}
          <div className="credential-preview-stage">
            {credentialTab === "badge" ? (
              <div className="preview-member-badge">
                <div className="pmb-top">
                  <span className="pmb-pill">● OFFICIAL LEARNOS MEMBER</span>
                  <span className="pmb-brand">LearnOS</span>
                </div>
                <div className="pmb-ring" style={{ borderColor: stats.currentLevel.accent }}>
                  <small>CLEARANCE RANK</small>
                  <strong>LVL {stats.currentLevel.level}</strong>
                  <span>{stats.currentLevel.title}</span>
                </div>
                <div className="pmb-name-block">
                  <small>ISSUED TO MEMBER</small>
                  <h4>{memberName}</h4>
                  <p>
                    {stats.currentLevel.subtitle} • {stats.xp.toLocaleString()} XP
                  </p>
                </div>
                <div className="pmb-stats">
                  <div>
                    <small>BADGES</small>
                    <strong>
                      {stats.unlockedCount}/{stats.badges.length}
                    </strong>
                  </div>
                  <div>
                    <small>TOPICS</small>
                    <strong>{stats.topicsCompleted}</strong>
                  </div>
                  <div>
                    <small>STUDY TIME</small>
                    <strong>{formatStudyDuration(stats.studySeconds)}</strong>
                  </div>
                </div>
                <div className="pmb-footer">
                  <span>ID: {memberId}</span>
                  <span>{issueDate}</span>
                </div>
              </div>
            ) : (
              <div className="preview-certificate">
                <div className="pc-inner">
                  <span className="pc-eyebrow">LEARNOS COGNITIVE LEARNING OPERATING SYSTEM</span>
                  <h4>CERTIFICATE OF ACHIEVEMENT</h4>
                  <p className="pc-intro">This official credential proudly certifies that</p>
                  <div className="pc-name">{memberName}</div>
                  <p className="pc-desc">
                    has achieved <strong>Level {stats.currentLevel.level} ({stats.currentLevel.title})</strong> with{" "}
                    <strong>{stats.xp.toLocaleString()} XP</strong> and{" "}
                    <strong>{stats.unlockedCount} unlocked milestone badges</strong>.
                  </p>
                  <div className="pc-metrics">
                    <span>LVL {stats.currentLevel.level}</span>
                    <span>•</span>
                    <span>{stats.interviewsCompleted} Interviews</span>
                    <span>•</span>
                    <span>{stats.topicsCompleted} Topics</span>
                    <span>•</span>
                    <span>{formatStudyDuration(stats.studySeconds)} Study</span>
                  </div>
                  <div className="pc-footer">
                    <div>
                      <em>LearnOS Engine</em>
                      <small>VERIFIED PLATFORM</small>
                    </div>
                    <div className="pc-seal">
                      <strong>LEARNOS</strong>
                      <small>CERTIFIED</small>
                    </div>
                    <div>
                      <strong>{issueDate}</strong>
                      <small>{memberId}</small>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Time & Progress Badges Grid */}
      <div className="achievements-section">
        <div className="section-heading-row">
          <div>
            <h3>Time &amp; Progress Achievement Badges</h3>
            <p className="muted">
              Complete study duration targets and workspace milestones to unlock downloadable badges.
            </p>
          </div>

          <div className="badge-filter-row">
            {[
              { id: "all", label: "All Badges" },
              { id: "progress", label: "Progress" },
              { id: "time", label: "Time & Streak" },
              { id: "unlocked", label: `Unlocked (${stats.unlockedCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`badge-filter-btn ${filter === tab.id ? "active" : ""}`}
                onClick={() => setFilter(tab.id as any)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="badges-grid">
          {filteredBadges.map((badge) => {
            const Icon = getBadgeIcon(badge);
            const pct = Math.min(
              100,
              Math.round((badge.currentValue / Math.max(1, badge.targetValue)) * 100)
            );
            return (
              <article
                key={badge.id}
                className={`achievement-badge-card ${badge.unlocked ? "unlocked" : "locked"}`}
              >
                <div className="abc-top">
                  <div
                    className="abc-icon"
                    style={{
                      borderColor: badge.unlocked ? badge.accent : undefined,
                      color: badge.unlocked ? badge.accent : undefined,
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <div className="abc-status-group">
                    <span className="abc-xp">+{badge.xpReward} XP</span>
                    <span className={`abc-state ${badge.unlocked ? "unlocked" : "locked"}`}>
                      {badge.unlocked ? "UNLOCKED" : "IN PROGRESS"}
                    </span>
                  </div>
                </div>

                <h4>{badge.title}</h4>
                <p className="abc-desc">{badge.description}</p>

                <div className="abc-progress">
                  <div className="abc-progress-row">
                    <span>{badge.requirementLabel}</span>
                    <strong>
                      {badge.currentValue} / {badge.targetValue} {badge.unit}
                    </strong>
                  </div>
                  <div className="abc-progress-track">
                    <div
                      className="abc-progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: badge.unlocked ? badge.accent : "#64748b",
                      }}
                    />
                  </div>
                </div>

                <div className="abc-actions">
                  {badge.unlocked ? (
                    <button
                      type="button"
                      className="abc-download-btn"
                      onClick={() => {
                        downloadSingleBadgePng({ badge, memberName, issueDate });
                        notifyDownload(`${badge.title} Badge`);
                      }}
                    >
                      <Download size={14} />
                      Download Badge PNG
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="abc-cta-btn"
                      onClick={() => {
                        if (badge.id.includes("interview")) {
                          onNavigateToInterview();
                        } else {
                          onNavigateToSyllabus();
                        }
                      }}
                    >
                      <Flame size={14} />
                      {badge.id.includes("interview") ? "Go to InterviewIQ" : "Build Progress"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
