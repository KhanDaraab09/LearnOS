import React, { useState, useEffect } from "react";
import {
  Compass,
  Sparkles,
  Clock,
  CheckCircle2,
  ExternalLink,
  PlaySquare,
  ArrowRight,
  Briefcase,
  Layers,
  Code2,
  Terminal,
  Cpu,
  Cloud,
  ShieldCheck,
} from "lucide-react";
import {
  generateCareerRoadmap,
  type CareerRoadmapResponse,
} from "../lib/api";
import { scopedStorageKey } from "../lib/userStorage";
import "./CareerRoadmap.css";

const PRESET_ROLES = [
  { name: "Frontend Developer", icon: Code2 },
  { name: "Backend Developer", icon: Terminal },
  { name: "Full-Stack Developer", icon: Layers },
  { name: "AI & Machine Learning Engineer", icon: Cpu },
  { name: "Cloud & DevOps Engineer", icon: Cloud },
  { name: "Cybersecurity Analyst", icon: ShieldCheck },
];

interface CareerRoadmapPageProps {
  onNavigateToInterview?: (role: string) => void;
  onNavigateToSyllabus?: () => void;
}

export function CareerRoadmapPage({ onNavigateToInterview }: CareerRoadmapPageProps) {
  const [selectedRole, setSelectedRole] = useState("Frontend Developer");
  const [customRole, setCustomRole] = useState("");
  const [currentLevel, setCurrentLevel] = useState("Beginner");
  const [timeline, setTimeline] = useState("3 months");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [roadmap, setRoadmap] = useState<CareerRoadmapResponse | null>(() => {
    try {
      const saved = localStorage.getItem(scopedStorageKey("learnos_career_roadmap"));
      if (saved) return JSON.parse(saved);
    } catch {
      // LocalStorage fallback
    }
    return null;
  });

  const [completedSkills, setCompletedSkills] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(
        scopedStorageKey("learnos_roadmap_completed_skills")
      );
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return {};
  });

  useEffect(() => {
    if (roadmap) {
      try {
        localStorage.setItem(
          scopedStorageKey("learnos_career_roadmap"),
          JSON.stringify(roadmap)
        );
      } catch {
        // Storage quota fallback
      }
    }
  }, [roadmap]);

  useEffect(() => {
    try {
      localStorage.setItem(
        scopedStorageKey("learnos_roadmap_completed_skills"),
        JSON.stringify(completedSkills)
      );
    } catch {
      // Storage quota fallback
    }
  }, [completedSkills]);

  const activeRoleName = customRole.trim() || selectedRole;

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeRoleName) return;

    setLoading(true);
    setError("");

    try {
      const result = await generateCareerRoadmap({
        role: activeRoleName,
        current_level: currentLevel,
        timeline,
      });
      setRoadmap(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate AI career roadmap.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSkill = (skillKey: string) => {
    setCompletedSkills((prev) => ({
      ...prev,
      [skillKey]: !prev[skillKey],
    }));
  };

  const totalSkillsCount = roadmap?.milestones.reduce((acc, m) => acc + m.skills.length, 0) || 0;
  const completedSkillsCount = Object.values(completedSkills).filter(Boolean).length;
  const progressPercent =
    totalSkillsCount > 0 ? Math.round((completedSkillsCount / totalSkillsCount) * 100) : 0;

  return (
    <section className="page-content career-roadmap-page">
      {/* Header */}
      <div className="roadmap-header">
        <div>
          <p className="eyebrow">
            <Compass size={15} />
            AI CAREER COMPASS & VIDEO ROADMAP
          </p>
          <h1>Career Roadmap</h1>
          <p className="muted">
            Generate a personalized, progressive career pathway with milestones, real-world
            projects, and top-rated YouTube tutorial courses.
          </p>
        </div>
      </div>

      {/* Role Selection & Configuration Panel */}
      <div className="roadmap-config-panel panel">
        <h3>Choose your target career path</h3>
        <p className="muted">
          Select a popular discipline or enter any specialized engineering title.
        </p>

        {/* Preset Role Badges */}
        <div className="preset-roles-grid">
          {PRESET_ROLES.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              className={`preset-role-btn ${selectedRole === name && !customRole ? "active" : ""}`}
              onClick={() => {
                setSelectedRole(name);
                setCustomRole("");
              }}
            >
              <Icon size={18} />
              <span>{name}</span>
            </button>
          ))}
        </div>

        {/* Custom Role Input & Options */}
        <form onSubmit={handleGenerate} className="roadmap-form-row">
          <div className="config-field custom-role-field">
            <label htmlFor="custom-role-input">Or specify a custom role</label>
            <input
              id="custom-role-input"
              type="text"
              placeholder="e.g. iOS Mobile Developer, Embedded Systems Engineer..."
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
            />
          </div>

          <div className="config-field">
            <label htmlFor="experience-level-select">Current Level</label>
            <select
              id="experience-level-select"
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value)}
            >
              <option value="Beginner">Beginner (Zero experience)</option>
              <option value="Intermediate">Intermediate (Knows basics)</option>
              <option value="Experienced">Experienced (Upskilling)</option>
            </select>
          </div>

          <div className="config-field">
            <label htmlFor="timeline-select">Target Timeline</label>
            <select
              id="timeline-select"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
            >
              <option value="1 month">1 Month (Sprint)</option>
              <option value="3 months">3 Months (Standard)</option>
              <option value="6 months">6 Months (Comprehensive)</option>
            </select>
          </div>

          <button
            type="submit"
            className="primary-button generate-roadmap-btn"
            disabled={loading}
          >
            <Sparkles size={16} />
            {loading ? "Generating..." : "Generate AI Roadmap"}
          </button>
        </form>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="roadmap-loading-state panel">
          <Sparkles size={40} className="spin-icon text-purple" />
          <h3>Crafting your personalized {activeRoleName} roadmap</h3>
          <p className="muted">
            Gemini is sequencing core milestones, defining projects, and scraping top-rated
            university courses from YouTube...
          </p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="roadmap-error panel" role="alert">
          <strong>Something went wrong</strong>
          <p>{error}</p>
        </div>
      )}

      {/* Render Generated Roadmap */}
      {roadmap && !loading && (
        <div className="roadmap-results-container">
          {/* Overview Card */}
          <div className="roadmap-summary-banner panel">
            <div className="banner-left">
              <span className="role-pill">
                <Briefcase size={14} />
                {roadmap.role}
              </span>
              <h2>{roadmap.role} Learning Blueprint</h2>
              <p>{roadmap.overview}</p>
            </div>

            <div className="banner-stats">
              <div className="stat-box">
                <Clock size={18} />
                <strong>{roadmap.total_weeks} Weeks</strong>
                <span>Estimated Duration</span>
              </div>
              <div className="stat-box">
                <Layers size={18} />
                <strong>{roadmap.milestones.length} Phases</strong>
                <span>Step-by-step Milestones</span>
              </div>
              <div className="stat-box">
                <CheckCircle2 size={18} />
                <strong>
                  {completedSkillsCount}/{totalSkillsCount}
                </strong>
                <span>Skills Mastered ({progressPercent}%)</span>
              </div>
            </div>
          </div>

          {/* Milestone Phases List */}
          <div className="milestones-timeline">
            {roadmap.milestones.map((m, idx) => (
              <div className="milestone-card panel" key={`${m.phase}-${idx}`}>
                <div className="milestone-header">
                  <div className="milestone-badge-box">
                    <span className="milestone-phase-tag">{m.phase}</span>
                    <span className="milestone-duration-tag">
                      <Clock size={12} />
                      ~{m.estimated_weeks} Weeks
                    </span>
                  </div>
                  <h3>{m.title}</h3>
                </div>

                {/* Skills Checklist */}
                <div className="milestone-section">
                  <div className="section-title-tag">
                    <CheckCircle2 size={13} />
                    <span>Skills to Master:</span>
                  </div>
                  <div className="skills-checklist">
                    {m.skills.map((skill) => {
                      const skillKey = `${roadmap.role}::${m.phase}::${skill}`;
                      const isDone = !!completedSkills[skillKey];
                      return (
                        <button
                          key={skill}
                          type="button"
                          className={`skill-tag-pill ${isDone ? "completed" : ""}`}
                          onClick={() => toggleSkill(skillKey)}
                          title="Click to toggle skill completion"
                        >
                          <span className="skill-check-mark">{isDone ? "✓" : "○"}</span>
                          <span>{skill}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Flagship Project */}
                {m.project && (
                  <div className="milestone-section project-section">
                    <div className="section-title-tag">
                      <Code2 size={13} />
                      <span>Portfolio Project:</span>
                    </div>
                    <div className="project-description-box">
                      <p>{m.project}</p>
                    </div>
                  </div>
                )}

                {/* Curated YouTube Video Courses */}
                {m.videos && m.videos.length > 0 && (
                  <div className="milestone-section videos-section">
                    <div className="section-title-tag text-purple">
                      <PlaySquare size={13} />
                      <span>Recommended Video Courses & Tutorials:</span>
                    </div>
                    <div className="milestone-videos-grid">
                      {m.videos.map((vid) => (
                        <a
                          key={vid.url}
                          href={vid.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="milestone-video-card"
                          title={`Watch "${vid.title}" on YouTube`}
                        >
                          {vid.thumbnail ? (
                            <div className="m-video-thumb">
                              <img src={vid.thumbnail} alt={vid.title} />
                              {vid.duration && (
                                <span className="m-duration">{vid.duration}</span>
                              )}
                            </div>
                          ) : (
                            <div className="m-video-thumb-placeholder">
                              <PlaySquare size={22} />
                            </div>
                          )}
                          <div className="m-video-info">
                            <h4>{vid.title}</h4>
                            <div className="m-channel-row">
                              <span className="m-channel">{vid.channel}</span>
                              {vid.views && <span className="m-views">• {vid.views}</span>}
                            </div>
                          </div>
                          <div className="m-external-icon">
                            <ExternalLink size={14} />
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action Next Step Card */}
          <div className="roadmap-next-step panel">
            <div>
              <p className="eyebrow">PREPARE FOR HIRING</p>
              <h3>Test your skills in InterviewIQ</h3>
              <p className="muted">
                Run an AI interview simulation for <strong>{roadmap.role}</strong> to receive
                personalized scoring and feedback.
              </p>
            </div>
            {onNavigateToInterview && (
              <button
                className="primary-button"
                onClick={() => onNavigateToInterview(roadmap.role)}
              >
                Practise with InterviewIQ
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
