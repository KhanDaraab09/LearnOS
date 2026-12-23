import { useMemo, useState, type CSSProperties } from "react";
import {
  Activity,
  ArrowUpRight,
  ChevronDown,
  MoreHorizontal,
} from "lucide-react";
import "./StudyActivityWidget.css";

export type ActivityTimeframe = "Day" | "Week" | "Month" | "Year";

interface StudyActivityWidgetProps {
  studySeconds: number;
  topicsCompleted: number;
  interviewCount: number;
  averageScore: number;
  level: number;
  levelTitle: string;
  onOpenSyllabus: () => void;
  onOpenInterview: () => void;
  onOpenAchievements: () => void;
}

interface BarPoint {
  label: string;
  minutes: number;
  detail: string;
  highlight?: boolean;
}

interface TimelineSegment {
  startPct: number;
  widthPct: number;
  label: string;
  duration: string;
}

interface TimelineStage {
  name: string;
  tone: "warmup" | "tutor" | "syllabus" | "interview";
  segments: TimelineSegment[];
}

const TIMEFRAMES: ActivityTimeframe[] = ["Day", "Week", "Month", "Year"];

function formatHoursMinutes(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h 00m`;
  return `${hrs}h ${mins}m`;
}

export function StudyActivityWidget({
  studySeconds,
  topicsCompleted,
  interviewCount,
  averageScore,
  level,
  levelTitle,
  onOpenSyllabus,
  onOpenInterview,
  onOpenAchievements,
}: StudyActivityWidgetProps) {
  const [timeframe, setTimeframe] = useState<ActivityTimeframe>("Week");
  const [expanded, setExpanded] = useState(false);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);
  const [hoveredSeg, setHoveredSeg] = useState<string | null>(null);

  const liveStudyMinutes = Math.max(15, Math.round(studySeconds / 60));
  const extraSkillBoost = topicsCompleted * 12 + interviewCount * 18;

  const { leftMetricLabel, leftMetricValue, rightMetricLabel, rightMetricValue, bars, scaleTicks } =
    useMemo(() => {
      if (timeframe === "Week") {
        const baseWeek: BarPoint[] = [
          { label: "Mon", minutes: 145, detail: "Syllabus + Tutor drills" },
          { label: "Tue", minutes: 175, detail: "Deep focus & notes" },
          { label: "Wed", minutes: 162, detail: "AI Tutor concept sprint" },
          { label: "Thu", minutes: 190, detail: "Algorithms & coding" },
          { label: "Fri", minutes: 158, detail: "Revision & flashcards" },
          {
            label: "Sat",
            minutes: Math.min(285, 165 + Math.round(liveStudyMinutes * 0.65) + topicsCompleted * 6),
            detail: "Peak study marathon",
            highlight: true,
          },
          {
            label: "Sun",
            minutes: Math.min(260, 120 + liveStudyMinutes + interviewCount * 14),
            detail: "Today's live tracked session",
            highlight: true,
          },
        ];
        const avgStudy = Math.round(
          baseWeek.reduce((sum, b) => sum + b.minutes, 0) / baseWeek.length
        );
        const deepFocus = Math.round(avgStudy * 0.74 + extraSkillBoost * 0.12);
        return {
          leftMetricLabel: "AVG. FOCUS TIME",
          leftMetricValue: formatHoursMinutes(avgStudy),
          rightMetricLabel: "ACTIVE MASTERY",
          rightMetricValue: formatHoursMinutes(deepFocus),
          bars: baseWeek,
          scaleTicks: ["4 hr", "3 hr", "2 hr", "1 hr"],
        };
      }

      if (timeframe === "Month") {
        const monthBars: BarPoint[] = [
          { label: "Wk 1", minutes: 620, detail: "Core foundations" },
          { label: "Wk 2", minutes: 740, detail: "Syllabus sprints" },
          { label: "Wk 3", minutes: 690, detail: "InterviewIQ prep" },
          {
            label: "Wk 4",
            minutes: Math.min(960, 710 + liveStudyMinutes + extraSkillBoost),
            detail: "Current week pace",
            highlight: true,
          },
        ];
        const avgWeek = Math.round(
          monthBars.reduce((sum, b) => sum + b.minutes, 0) / monthBars.length
        );
        return {
          leftMetricLabel: "WEEKLY STUDY AVG",
          leftMetricValue: formatHoursMinutes(avgWeek),
          rightMetricLabel: "INTERVIEW OUTPUT",
          rightMetricValue: `${Math.max(72, averageScore || 78)}%`,
          bars: monthBars,
          scaleTicks: ["16h", "12h", "8h", "4h"],
        };
      }

      if (timeframe === "Year") {
        const yearBars: BarPoint[] = [
          { label: "Jan", minutes: 1450, detail: "Semester start" },
          { label: "Mar", minutes: 1720, detail: "Mid-term prep" },
          { label: "May", minutes: 1890, detail: "Project labs" },
          { label: "Jul", minutes: 1580, detail: "Roadmap tracks" },
          { label: "Sep", minutes: 2040, detail: "Mock interviews" },
          {
            label: "Nov",
            minutes: Math.min(2400, 1820 + liveStudyMinutes + extraSkillBoost * 2),
            detail: "Current semester",
            highlight: true,
          },
        ];
        const monthlyAvg = Math.round(
          yearBars.reduce((sum, b) => sum + b.minutes, 0) / yearBars.length
        );
        return {
          leftMetricLabel: "MONTHLY PACE",
          leftMetricValue: formatHoursMinutes(monthlyAvg),
          rightMetricLabel: "TOPICS LOGGED",
          rightMetricValue: `${Math.max(12, topicsCompleted + 14)} units`,
          bars: yearBars,
          scaleTicks: ["40h", "30h", "20h", "10h"],
        };
      }

      // Day mode — horizontal focus timeline stages (mirrors Scene.mp4 Day screen)
      const dayTotal = Math.max(95, liveStudyMinutes + topicsCompleted * 10 + 90);
      const dayDeep = Math.max(48, Math.round(dayTotal * 0.64));
      return {
        leftMetricLabel: "TIME FOCUSED",
        leftMetricValue: formatHoursMinutes(dayTotal),
        rightMetricLabel: "DEEP RECALL",
        rightMetricValue: formatHoursMinutes(dayDeep),
        bars: [],
        scaleTicks: [],
      };
    }, [timeframe, liveStudyMinutes, topicsCompleted, interviewCount, extraSkillBoost, averageScore]);

  const timelineStages: TimelineStage[] = useMemo(
    () => [
      {
        name: "Warmup",
        tone: "warmup",
        segments: [
          { startPct: 6, widthPct: 8, label: "Morning review notes", duration: "20m" },
          { startPct: 52, widthPct: 7, label: "Flash recall sprint", duration: "18m" },
          { startPct: 86, widthPct: 6, label: "Daily wrap-up", duration: "15m" },
        ],
      },
      {
        name: "AI Tutor",
        tone: "tutor",
        segments: [
          { startPct: 16, widthPct: 12, label: "Concept walkthrough", duration: "35m" },
          { startPct: 41, widthPct: 9, label: "Voice Q&A practice", duration: "25m" },
          { startPct: 76, widthPct: 8, label: "Doubt clearing", duration: "22m" },
        ],
      },
      {
        name: "Syllabus",
        tone: "syllabus",
        segments: [
          { startPct: 8, widthPct: 24, label: "Core subject units", duration: "1h 10m" },
          { startPct: 37, widthPct: 18, label: "Lecture study & breakdown", duration: "50m" },
          { startPct: 62, widthPct: 19, label: "Topic mastery practice", duration: "55m" },
        ],
      },
      {
        name: "InterviewIQ",
        tone: "interview",
        segments: [
          { startPct: 24, widthPct: 12, label: "Technical voice mock", duration: "32m" },
          { startPct: 66, widthPct: 15, label: "Rubric review & retry", duration: "40m" },
        ],
      },
    ],
    []
  );

  const maxMinutes = useMemo(() => {
    if (!bars.length) return 240;
    const peak = Math.max(...bars.map((b) => b.minutes));
    return Math.max(peak * 1.12, 60);
  }, [bars]);

  const activeTimeIndex = TIMEFRAMES.indexOf(timeframe);

  return (
    <article className="panel study-widget-card" aria-label="Dynamic study activity analytics">
      {/* Header matching Scene.mp4 */}
      <div className="study-widget-header">
        <div className="study-widget-title">
          <span className="study-widget-icon">
            <Activity size={16} />
          </span>
          <h3>Study Activity</h3>
        </div>

        <button
          type="button"
          className="study-widget-more-btn"
          onClick={() => setExpanded((v) => !v)}
          title="Toggle session breakdown"
          aria-label="Toggle session breakdown"
        >
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Segmented Control (Day / Week / Month / Year) with Smooth Sliding Thumb */}
      <div className="study-segmented-control" role="tablist" aria-label="Activity timeframe">
        <span
          className="study-segment-slider"
          style={{ transform: `translate3d(${activeTimeIndex * 100}%, 0, 0)` }}
          aria-hidden="true"
        />
        {TIMEFRAMES.map((item) => {
          const active = timeframe === item;
          return (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={active}
              className={`study-segment-btn ${active ? "active" : ""}`}
              onClick={() => {
                setTimeframe(item);
                setHoveredBarIdx(null);
                setHoveredSeg(null);
              }}
            >
              {item}
            </button>
          );
        })}
      </div>

      {/* Animated Dual KPI Metrics */}
      <div key={`metrics-${timeframe}`} className="study-dual-metrics">
        <div className="study-metric-block">
          <span className="study-metric-label">{leftMetricLabel}</span>
          <strong className="study-metric-value">{leftMetricValue}</strong>
        </div>
        <div className="study-metric-block">
          <span className="study-metric-label">{rightMetricLabel}</span>
          <strong className="study-metric-value accent-value">{rightMetricValue}</strong>
        </div>
      </div>

      {/* Chart Area: Switches smoothly between Vertical Pill Columns & Segmented Timeline */}
      {timeframe === "Day" ? (
        <div key="chart-day" className="study-timeline-chart">
          <div className="study-timeline-rows">
            {timelineStages.map((stage, rowIdx) => (
              <div className="study-timeline-row" key={stage.name}>
                <span className="timeline-stage-label">{stage.name}</span>
                <div className="timeline-track">
                  {stage.segments.map((seg, segIdx) => {
                    const segKey = `${stage.name}-${segIdx}`;
                    return (
                      <button
                        key={segKey}
                        type="button"
                        className={`timeline-segment tone-${stage.tone} ${
                          hoveredSeg === segKey ? "is-hovered" : ""
                        }`}
                        style={
                          {
                            left: `${seg.startPct}%`,
                            width: `${seg.widthPct}%`,
                            "--seg-delay": `${rowIdx * 70 + segIdx * 45}ms`,
                          } as CSSProperties
                        }
                        onMouseEnter={() => setHoveredSeg(segKey)}
                        onMouseLeave={() => setHoveredSeg(null)}
                        title={`${stage.name}: ${seg.label} (${seg.duration})`}
                      >
                        {hoveredSeg === segKey && (
                          <span className="timeline-tooltip">
                            {seg.label} · {seg.duration}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="timeline-axis">
            <span>08:00</span>
            <span>12:00</span>
            <span>16:00</span>
            <span>20:00</span>
          </div>
        </div>
      ) : (
        <div key={`chart-${timeframe}`} className="study-bars-chart">
          <div className="study-bars-plot">
            {/* Subtle horizontal guide lines + scale labels */}
            <div className="study-bars-grid" aria-hidden="true">
              {scaleTicks.map((tick) => (
                <div className="study-grid-line" key={tick}>
                  <span className="study-grid-tick">{tick}</span>
                </div>
              ))}
            </div>

            <div className="study-bars-columns">
              {bars.map((bar, idx) => {
                const heightPct = Math.max(14, Math.min(96, (bar.minutes / maxMinutes) * 100));
                const isHovered = hoveredBarIdx === idx;
                return (
                  <div
                    key={`${timeframe}-${bar.label}`}
                    className={`study-bar-col ${bar.highlight ? "is-highlight" : ""} ${
                      isHovered ? "is-hovered" : ""
                    }`}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    onClick={() => setHoveredBarIdx(isHovered ? null : idx)}
                  >
                    {isHovered && (
                      <div className="study-bar-tooltip">
                        <strong>{formatHoursMinutes(bar.minutes)}</strong>
                        <span>{bar.detail}</span>
                      </div>
                    )}
                    <div className="study-bar-track">
                      <div
                        className="study-bar-pill"
                        style={
                          {
                            height: `${heightPct}%`,
                            "--bar-delay": `${idx * 55}ms`,
                          } as CSSProperties
                        }
                      />
                    </div>
                    <span className="study-bar-label">{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Expandable Bottom CTA & Details Tray (mirrors "View more sleep data ⌄") */}
      <button
        type="button"
        className="study-more-footer-btn"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <span>View more study data</span>
        <ChevronDown size={15} className={`more-chevron ${expanded ? "open" : ""}`} />
      </button>

      {expanded && (
        <div className="study-expanded-drawer">
          <div className="study-drawer-stats">
            <div>
              <small>Topics Mastered</small>
              <strong>{topicsCompleted}</strong>
            </div>
            <div>
              <small>Interview Avg</small>
              <strong>{interviewCount > 0 ? `${averageScore}/100` : "Ready"}</strong>
            </div>
            <div>
              <small>Rank</small>
              <strong>
                Lvl {level} · {levelTitle}
              </strong>
            </div>
          </div>
          <div className="study-drawer-actions">
            <button type="button" onClick={onOpenSyllabus}>
              <span>Syllabus</span>
              <ArrowUpRight size={13} />
            </button>
            <button type="button" onClick={onOpenInterview}>
              <span>InterviewIQ</span>
              <ArrowUpRight size={13} />
            </button>
            <button type="button" onClick={onOpenAchievements}>
              <span>Badges</span>
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
