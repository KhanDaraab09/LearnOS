import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  BookOpen,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Search,
  Filter,
  Calendar,
  Layers,
  GraduationCap,
  X,
  Target,
  FileText,
  AlertCircle,
  HelpCircle,
  Video,
  ExternalLink,
  PlaySquare,
  Check,
} from "lucide-react";
import {
  generateTopicBreakdown,
  searchVideos,
  type TopicBreakdownResponse,
  type VideoItem,
} from "../lib/api";
import { scopedStorageKey } from "../lib/userStorage";
import { PillToggle } from "../components/PillToggle";
import "./Syllabus.css";

export type TopicStatus = "not_started" | "in_progress" | "completed";
export type PriorityLevel = "High" | "Medium" | "Low";

export interface Subtask {
  id: string;
  title: string;
  estimatedMinutes: number;
  keyConcept: string;
  completed: boolean;
}

export interface Topic {
  id: string;
  title: string;
  status: TopicStatus;
  priority: PriorityLevel;
  estimatedMinutes: number;
  notes?: string;
  subtasks?: Subtask[];
  videos?: VideoItem[];
}

export interface Unit {
  id: string;
  title: string;
  topics: Topic[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  semester: string;
  examDate?: string;
  color: "blue" | "purple" | "emerald" | "amber";
  units: Unit[];
}

const DEFAULT_SUBJECTS: Subject[] = [
  {
    id: "sub-1",
    name: "Data Structures & Algorithms",
    code: "CS201",
    semester: "Semester 3",
    examDate: "2026-11-20",
    color: "blue",
    units: [
      {
        id: "unit-1-1",
        title: "Unit 1: Arrays, Hashing & Two Pointers",
        topics: [
          {
            id: "top-1-1",
            title: "Dynamic Arrays & In-Place Reversal",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 45,
            notes: "Master amortized O(1) appending and pointer traversal.",
            videos: [
              {
                title: "Array Data Structure - Introduction and Operations | Gate Smashers",
                videoId: "6a39OjkCN5I",
                channel: "Gate Smashers",
                duration: "13:20",
                views: "1,420,000 views",
                url: "https://www.youtube.com/watch?v=6a39OjkCN5I",
                thumbnail: "https://i.ytimg.com/vi/6a39OjkCN5I/hqdefault.jpg",
              },
            ],
          },
          {
            id: "top-1-2",
            title: "Hash Tables & Collision Resolution Techniques",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 60,
            notes: "Chaining vs Open Addressing (Linear Probing, Quadratic).",
            videos: [
              {
                title: "Hashing Data Structure - Hash Table and Hash Functions | Gate Smashers",
                videoId: "zeMa9sg-PJM",
                channel: "Gate Smashers",
                duration: "14:45",
                views: "1,850,000 views",
                url: "https://www.youtube.com/watch?v=zeMa9sg-PJM",
                thumbnail: "https://i.ytimg.com/vi/zeMa9sg-PJM/hqdefault.jpg",
              },
            ],
          },
          {
            id: "top-1-3",
            title: "Prefix Sums & Sliding Window Technique",
            status: "in_progress",
            priority: "High",
            estimatedMinutes: 50,
            notes: "Used heavily for subarray problems with fixed or dynamic sizes.",
          },
        ],
      },
      {
        id: "unit-1-2",
        title: "Unit 2: Trees & Binary Search",
        topics: [
          {
            id: "top-1-4",
            title: "Binary Search Tree: Inorder, Preorder & Postorder",
            status: "in_progress",
            priority: "High",
            estimatedMinutes: 50,
            notes: "Inorder traversal of BST yields sorted values.",
            videos: [
              {
                title: "Lec-53: Binary Search Tree in Data Structure | Gate Smashers",
                videoId: "sXABdGalFNg",
                channel: "Gate Smashers",
                duration: "11:02",
                views: "1,905,710 views",
                url: "https://www.youtube.com/watch?v=sXABdGalFNg",
                thumbnail: "https://i.ytimg.com/vi/sXABdGalFNg/hqdefault.jpg",
              },
            ],
          },
          {
            id: "top-1-5",
            title: "Balanced Trees & AVL Rotation Mechanics",
            status: "not_started",
            priority: "Medium",
            estimatedMinutes: 60,
            notes: "Single left/right and double left-right rotations.",
          },
        ],
      },
      {
        id: "unit-1-3",
        title: "Unit 3: Graphs & Shortest Paths",
        topics: [
          {
            id: "top-1-6",
            title: "Breadth-First Search (BFS) & Depth-First Search (DFS)",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 75,
            notes: "Level-order queue vs recursive call stack traversal.",
            videos: [
              {
                title: "BFS and DFS in Graph Data Structure | Gate Smashers",
                videoId: "vf-cxgUXcMk",
                channel: "Gate Smashers",
                duration: "12:15",
                views: "2,100,000 views",
                url: "https://www.youtube.com/watch?v=vf-cxgUXcMk",
                thumbnail: "https://i.ytimg.com/vi/vf-cxgUXcMk/hqdefault.jpg",
              },
            ],
          },
          {
            id: "top-1-7",
            title: "Dijkstra's Algorithm with Min-Heap Priority Queue",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 60,
            notes: "Single-source shortest path for non-negative weights.",
            videos: [
              {
                title: "L-4.10: Dijkstra's Algorithm - Single Source Shortest Path",
                videoId: "Gd92jSu_cZk",
                channel: "Gate Smashers",
                duration: "15:49",
                views: "3,959,141 views",
                url: "https://www.youtube.com/watch?v=Gd92jSu_cZk",
                thumbnail: "https://i.ytimg.com/vi/Gd92jSu_cZk/hqdefault.jpg",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "sub-2",
    name: "Operating Systems",
    code: "CS302",
    semester: "Semester 5",
    examDate: "2026-12-05",
    color: "purple",
    units: [
      {
        id: "unit-2-1",
        title: "Unit 1: Process Management & Scheduling",
        topics: [
          {
            id: "top-2-1",
            title: "Process Control Block (PCB) & Context Switching",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 40,
            notes: "CPU state saving, register restoration, kernel overhead.",
          },
          {
            id: "top-2-2",
            title: "CPU Scheduling: FCFS, SJF, and Round Robin",
            status: "in_progress",
            priority: "High",
            estimatedMinutes: 50,
            notes: "Gantt chart calculation of average turnaround and wait time.",
            videos: [
              {
                title: "L-2.3: First Come First Serve(FCFS) CPU Scheduling Algorithm with Example",
                videoId: "MZdVAVMgNpA",
                channel: "Gate Smashers",
                duration: "10:34",
                views: "4,352,558 views",
                url: "https://www.youtube.com/watch?v=MZdVAVMgNpA",
                thumbnail: "https://i.ytimg.com/vi/MZdVAVMgNpA/hqdefault.jpg",
              },
            ],
          },
        ],
      },
      {
        id: "unit-2-2",
        title: "Unit 2: Synchronization & Deadlocks",
        topics: [
          {
            id: "top-2-3",
            title: "Critical Section Problem & Mutex Semaphores",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 60,
            notes: "Mutual exclusion, progress, bounded waiting.",
          },
          {
            id: "top-2-4",
            title: "Deadlock Conditions & Banker's Safety Algorithm",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 55,
            notes: "Mutual exclusion, hold and wait, no preemption, circular wait.",
            videos: [
              {
                title: "L-2.18: Deadlock in Operating System | Gate Smashers",
                videoId: "rWFHH_mblbU",
                channel: "Gate Smashers",
                duration: "12:40",
                views: "3,120,000 views",
                url: "https://www.youtube.com/watch?v=rWFHH_mblbU",
                thumbnail: "https://i.ytimg.com/vi/rWFHH_mblbU/hqdefault.jpg",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "sub-3",
    name: "Database Management Systems",
    code: "CS304",
    semester: "Semester 5",
    examDate: "2026-12-18",
    color: "emerald",
    units: [
      {
        id: "unit-3-1",
        title: "Unit 1: Relational Schema & Normalization",
        topics: [
          {
            id: "top-3-1",
            title: "Functional Dependencies & 1NF, 2NF, 3NF Normalization",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 60,
            notes: "Eliminating redundancy and insertion/deletion anomalies.",
            videos: [
              {
                title: "Lec-29: Normalization in DBMS | 1NF, 2NF, 3NF, BCNF",
                videoId: "5dsgi2gmNw0",
                channel: "Gate Smashers",
                duration: "13:45",
                views: "3,890,000 views",
                url: "https://www.youtube.com/watch?v=5dsgi2gmNw0",
                thumbnail: "https://i.ytimg.com/vi/5dsgi2gmNw0/hqdefault.jpg",
              },
            ],
          },
          {
            id: "top-3-2",
            title: "Boyce-Codd Normal Form (BCNF) vs 3NF",
            status: "in_progress",
            priority: "Medium",
            estimatedMinutes: 45,
            notes: "Strict superkey requirement for every determinant.",
          },
        ],
      },
      {
        id: "unit-3-2",
        title: "Unit 2: Transactions & Concurrency",
        topics: [
          {
            id: "top-3-3",
            title: "ACID Properties & Two-Phase Locking (2PL)",
            status: "not_started",
            priority: "High",
            estimatedMinutes: 50,
            notes: "Growing phase and shrinking phase prevent non-serializable schedules.",
            videos: [
              {
                title: "Lec-65: ACID Properties in DBMS with Real Life Example",
                videoId: "0kL_sO8qj3k",
                channel: "Gate Smashers",
                duration: "11:15",
                views: "2,450,000 views",
                url: "https://www.youtube.com/watch?v=0kL_sO8qj3k",
                thumbnail: "https://i.ytimg.com/vi/0kL_sO8qj3k/hqdefault.jpg",
              },
            ],
          },
        ],
      },
    ],
  },
];

interface SyllabusPageProps {
  onNavigateToTutor?: (subjectName: string, topicName: string) => void;
  onNavigateToInterview?: (role: string) => void;
}

export function SyllabusPage({ onNavigateToTutor }: SyllabusPageProps) {
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    try {
      const stored = localStorage.getItem(scopedStorageKey("learnos_syllabus_data"));
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // LocalStorage access or parse error fallback
    }
    return DEFAULT_SUBJECTS;
  });

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => {
    return subjects[0]?.id || "";
  });

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TopicStatus>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | PriorityLevel>("all");

  // Accordion collapsed state for units
  const [collapsedUnits, setCollapsedUnits] = useState<Record<string, boolean>>({});

  // Modals state
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [isAddUnitOpen, setIsAddUnitOpen] = useState(false);
  const [isAddTopicOpen, setIsAddTopicOpen] = useState<string | null>(null); // unitId
  const [activeNotesTopicId, setActiveNotesTopicId] = useState<string | null>(null);

  // Form states for new Subject
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectCode, setNewSubjectCode] = useState("");
  const [newSubjectSemester, setNewSubjectSemester] = useState("Semester 1");
  const [newSubjectExamDate, setNewSubjectExamDate] = useState("");
  const [newSubjectColor, setNewSubjectColor] = useState<"blue" | "purple" | "emerald" | "amber">("blue");

  // Form states for new Unit
  const [newUnitTitle, setNewUnitTitle] = useState("");

  // Form states for new Topic
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicPriority, setNewTopicPriority] = useState<PriorityLevel>("High");
  const [newTopicMinutes, setNewTopicMinutes] = useState(45);
  const [newTopicNotes, setNewTopicNotes] = useState("");
  const [autoAttachVideosOnCreate, setAutoAttachVideosOnCreate] = useState(true);

  // AI Breakdown state
  const [aiBreakdownModal, setAiBreakdownModal] = useState<{
    isOpen: boolean;
    subjectName: string;
    topicName: string;
    topicId: string;
    unitId: string;
    loading: boolean;
    error: string;
    data: TopicBreakdownResponse | null;
  }>({
    isOpen: false,
    subjectName: "",
    topicName: "",
    topicId: "",
    unitId: "",
    loading: false,
    error: "",
    data: null,
  });

  // Video Scraping Modal State
  const [videoModal, setVideoModal] = useState<{
    isOpen: boolean;
    unitId: string;
    topicId: string;
    topicTitle: string;
    subjectName: string;
    loading: boolean;
    error: string;
    searchQuery: string;
    videos: VideoItem[];
  }>({
    isOpen: false,
    unitId: "",
    topicId: "",
    topicTitle: "",
    subjectName: "",
    loading: false,
    error: "",
    searchQuery: "",
    videos: [],
  });

  // Persist subjects to localStorage per account
  useEffect(() => {
    try {
      localStorage.setItem(
        scopedStorageKey("learnos_syllabus_data"),
        JSON.stringify(subjects)
      );
    } catch {
      // Storage quota or restriction fallback
    }
  }, [subjects]);

  const currentSubject = useMemo(() => {
    return subjects.find((s) => s.id === selectedSubjectId) || subjects[0] || null;
  }, [subjects, selectedSubjectId]);

  // Overall Statistics across all subjects
  const overallStats = useMemo(() => {
    let totalTopics = 0;
    let completedTopics = 0;
    let inProgressTopics = 0;
    let totalEstimatedMinutes = 0;

    subjects.forEach((subj) => {
      subj.units.forEach((u) => {
        u.topics.forEach((t) => {
          totalTopics += 1;
          totalEstimatedMinutes += t.estimatedMinutes || 45;
          if (t.status === "completed") completedTopics += 1;
          if (t.status === "in_progress") inProgressTopics += 1;
        });
      });
    });

    const percent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
    return { totalTopics, completedTopics, inProgressTopics, percent, totalEstimatedMinutes };
  }, [subjects]);

  // Current Subject statistics
  const currentSubjectStats = useMemo(() => {
    if (!currentSubject) return { total: 0, completed: 0, percent: 0 };
    let total = 0;
    let completed = 0;
    currentSubject.units.forEach((u) => {
      u.topics.forEach((t) => {
        total += 1;
        if (t.status === "completed") completed += 1;
      });
    });
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percent };
  }, [currentSubject]);

  // Find next recommended topic to study
  const recommendedTopic = useMemo(() => {
    if (!currentSubject) return null;
    for (const unit of currentSubject.units) {
      const inProg = unit.topics.find((t) => t.status === "in_progress");
      if (inProg) return { topic: inProg, unitTitle: unit.title };
    }
    for (const unit of currentSubject.units) {
      const notStarted = unit.topics.find((t) => t.status === "not_started" && t.priority === "High");
      if (notStarted) return { topic: notStarted, unitTitle: unit.title };
    }
    return null;
  }, [currentSubject]);

  // Topic Status Toggle: Not Started -> In Progress -> Completed
  const handleToggleTopicStatus = (unitId: string, topicId: string) => {
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject?.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((top) => {
                if (top.id !== topicId) return top;
                const nextStatus: TopicStatus =
                  top.status === "not_started"
                    ? "in_progress"
                    : top.status === "in_progress"
                    ? "completed"
                    : "not_started";
                return { ...top, status: nextStatus };
              }),
            };
          }),
        };
      })
    );
  };

  const handleSubtaskToggle = (unitId: string, topicId: string, subtaskId: string) => {
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject?.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((top) => {
                if (top.id !== topicId) return top;
                const updatedSubtasks = (top.subtasks || []).map((sub) =>
                  sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
                );
                const allDone = updatedSubtasks.every((s) => s.completed);
                return {
                  ...top,
                  subtasks: updatedSubtasks,
                  status: allDone ? "completed" : "in_progress",
                };
              }),
            };
          }),
        };
      })
    );
  };

  const handleSaveNotes = (unitId: string, topicId: string, notes: string) => {
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject?.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((top) => (top.id === topicId ? { ...top, notes } : top)),
            };
          }),
        };
      })
    );
  };

  const handleDeleteTopic = (unitId: string, topicId: string) => {
    if (!window.confirm("Remove this topic from your syllabus?")) return;
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject?.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.filter((top) => top.id !== topicId),
            };
          }),
        };
      })
    );
  };

  const handleDeleteUnit = (unitId: string) => {
    if (!window.confirm("Are you sure you want to remove this unit and all its topics?")) return;
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject?.id) return subj;
        return {
          ...subj,
          units: subj.units.filter((unit) => unit.id !== unitId),
        };
      })
    );
  };

  const handleDeleteSubject = (subjId: string) => {
    if (subjects.length <= 1) {
      alert("You need at least one subject in your syllabus.");
      return;
    }
    if (!window.confirm(`Delete "${currentSubject?.name}" and all associated study units?`)) return;
    const remaining = subjects.filter((s) => s.id !== subjId);
    setSubjects(remaining);
    setSelectedSubjectId(remaining[0].id);
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    const newSubj: Subject = {
      id: `sub-${Date.now()}`,
      name: newSubjectName.trim(),
      code: newSubjectCode.trim() || "SUB101",
      semester: newSubjectSemester,
      examDate: newSubjectExamDate || undefined,
      color: newSubjectColor,
      units: [],
    };

    setSubjects((prev) => [...prev, newSubj]);
    setSelectedSubjectId(newSubj.id);
    setIsAddSubjectOpen(false);
    setNewSubjectName("");
    setNewSubjectCode("");
    setNewSubjectExamDate("");
  };

  const handleCreateUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnitTitle.trim() || !currentSubject) return;

    const unit: Unit = {
      id: `unit-${Date.now()}`,
      title: newUnitTitle.trim(),
      topics: [],
    };

    setSubjects((prev) =>
      prev.map((s) => (s.id === currentSubject.id ? { ...s, units: [...s.units, unit] } : s))
    );
    setIsAddUnitOpen(false);
    setNewUnitTitle("");
  };

  // Create new topic & optionally auto-attach top rated videos
  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || !isAddTopicOpen || !currentSubject) return;

    const titleToUse = newTopicTitle.trim();
    const targetUnitId = isAddTopicOpen;

    const topic: Topic = {
      id: `top-${Date.now()}`,
      title: titleToUse,
      status: "not_started",
      priority: newTopicPriority,
      estimatedMinutes: Number(newTopicMinutes) || 45,
      notes: newTopicNotes.trim(),
      videos: [],
    };

    setSubjects((prev) =>
      prev.map((s) => {
        if (s.id !== currentSubject.id) return s;
        return {
          ...s,
          units: s.units.map((u) =>
            u.id === targetUnitId ? { ...u, topics: [...u.topics, topic] } : u
          ),
        };
      })
    );

    setIsAddTopicOpen(null);
    setNewTopicTitle("");
    setNewTopicNotes("");
    setNewTopicMinutes(45);

    // If auto-attach videos is enabled, asynchronously scrape and attach 1 top video
    if (autoAttachVideosOnCreate) {
      try {
        const vidResponse = await searchVideos({
          query: titleToUse,
          subject: currentSubject.name,
          max_results: 2,
        });
        if (vidResponse.videos && vidResponse.videos.length > 0) {
          setSubjects((prev) =>
            prev.map((s) => {
              if (s.id !== currentSubject.id) return s;
              return {
                ...s,
                units: s.units.map((u) => {
                  if (u.id !== targetUnitId) return u;
                  return {
                    ...u,
                    topics: u.topics.map((t) =>
                      t.id === topic.id ? { ...t, videos: vidResponse.videos.slice(0, 2) } : t
                    ),
                  };
                }),
              };
            })
          );
        }
      } catch {
        // Non-blocking video fetch
      }
    }
  };

  // Trigger AI Topic Breakdown
  const handleOpenAiBreakdown = async (unitId: string, topic: Topic) => {
    if (!currentSubject) return;

    setAiBreakdownModal({
      isOpen: true,
      subjectName: currentSubject.name,
      topicName: topic.title,
      topicId: topic.id,
      unitId,
      loading: true,
      error: "",
      data: null,
    });

    try {
      const breakdown = await generateTopicBreakdown({
        subject: currentSubject.name,
        topic: topic.title,
        level: "Intermediate",
      });

      setAiBreakdownModal((prev) => ({
        ...prev,
        loading: false,
        data: breakdown,
      }));
    } catch (err) {
      setAiBreakdownModal((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to generate AI study breakdown.",
      }));
    }
  };

  // Convert AI Subtopics into actual topic subtasks
  const handleAdoptAiSubtopics = () => {
    const { unitId, topicId, data } = aiBreakdownModal;
    if (!data || !unitId || !topicId || !currentSubject) return;

    const generatedSubtasks: Subtask[] = data.subtopics.map((sub, idx) => ({
      id: `subtask-${Date.now()}-${idx}`,
      title: sub.title,
      estimatedMinutes: sub.estimated_minutes,
      keyConcept: sub.key_concept,
      completed: false,
    }));

    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((top) => {
                if (top.id !== topicId) return top;
                return {
                  ...top,
                  status: "in_progress",
                  notes: top.notes
                    ? `${top.notes}\n\n💡 Study Tip: ${data.study_tip}`
                    : `💡 Study Tip: ${data.study_tip}`,
                  subtasks: generatedSubtasks,
                };
              }),
            };
          }),
        };
      })
    );

    setAiBreakdownModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Video Scraping Modal Logic
  const handleOpenVideoModal = async (unitId: string, topic: Topic) => {
    if (!currentSubject) return;

    setVideoModal({
      isOpen: true,
      unitId,
      topicId: topic.id,
      topicTitle: topic.title,
      subjectName: currentSubject.name,
      loading: true,
      error: "",
      searchQuery: topic.title,
      videos: [],
    });

    try {
      const res = await searchVideos({
        query: topic.title,
        subject: currentSubject.name,
        max_results: 4,
      });

      setVideoModal((prev) => ({
        ...prev,
        loading: false,
        videos: res.videos || [],
      }));
    } catch (err) {
      setVideoModal((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Failed to fetch university video lectures.",
      }));
    }
  };

  // Trigger search with custom query in video modal
  const handleCustomVideoSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoModal.searchQuery.trim() || !currentSubject) return;

    setVideoModal((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const res = await searchVideos({
        query: videoModal.searchQuery.trim(),
        subject: currentSubject.name,
        max_results: 5,
      });
      setVideoModal((prev) => ({
        ...prev,
        loading: false,
        videos: res.videos || [],
      }));
    } catch (err) {
      setVideoModal((prev) => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : "Search failed.",
      }));
    }
  };

  // Toggle video attachment to topic
  const handleToggleAttachVideo = (video: VideoItem) => {
    const { unitId, topicId } = videoModal;
    if (!unitId || !topicId || !currentSubject) return;

    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((top) => {
                if (top.id !== topicId) return top;
                const existing = top.videos || [];
                const isAttached = existing.some((v) => v.url === video.url);
                const updatedVideos = isAttached
                  ? existing.filter((v) => v.url !== video.url)
                  : [...existing, video];
                return { ...top, videos: updatedVideos };
              }),
            };
          }),
        };
      })
    );
  };

  // Remove video directly from topic tray
  const handleRemoveAttachedVideo = (unitId: string, topicId: string, videoUrl: string) => {
    if (!currentSubject) return;
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== currentSubject.id) return subj;
        return {
          ...subj,
          units: subj.units.map((unit) => {
            if (unit.id !== unitId) return unit;
            return {
              ...unit,
              topics: unit.topics.map((top) => {
                if (top.id !== topicId) return top;
                return {
                  ...top,
                  videos: (top.videos || []).filter((v) => v.url !== videoUrl),
                };
              }),
            };
          }),
        };
      })
    );
  };

  const modalPortalTarget =
    typeof document !== "undefined"
      ? document.querySelector(".app") ?? document.body
      : null;

  return (
    <section className="page-content syllabus-page">
      {/* Page Header */}
      <div className="syllabus-header">
        <div>
          <p className="eyebrow">
            <BookOpen size={15} />
            ACADEMIC SYLLABUS & LECTURE REPOSITORY
          </p>
          <h1>My Syllabus</h1>
          <p className="muted">
            Organize courses, attach top-rated university video lectures, and track your topic
            mastery.
          </p>
        </div>

        <button className="primary-button add-subject-btn" onClick={() => setIsAddSubjectOpen(true)}>
          <Plus size={16} />
          Add Subject
        </button>
      </div>

      {/* Overall Progress Banner */}
      <div className="syllabus-overview-card panel">
        <div className="overview-metric">
          <div className="metric-icon-box">
            <GraduationCap size={24} />
          </div>
          <div>
            <span className="metric-label">Overall Completion</span>
            <div className="metric-value-row">
              <h2>{overallStats.percent}%</h2>
              <span className="metric-subtext">
                ({overallStats.completedTopics} of {overallStats.totalTopics} topics mastered)
              </span>
            </div>
          </div>
        </div>

        <div className="overview-stats-grid">
          <div className="overview-stat-pill">
            <Layers size={16} />
            <span>{subjects.length} Subjects</span>
          </div>
          <div className="overview-stat-pill">
            <CheckCircle2 size={16} />
            <span>{overallStats.completedTopics} Completed</span>
          </div>
          <div className="overview-stat-pill">
            <Clock size={16} />
            <span>{overallStats.inProgressTopics} In Progress</span>
          </div>
        </div>

        <div className="overview-progress-bar">
          <div
            className="overview-progress-fill"
            style={{ width: `${overallStats.percent}%` }}
          />
        </div>
      </div>

      {/* Recommended Next Action Card */}
      {recommendedTopic && (
        <div className="recommended-study-card panel">
          <div className="recommended-badge">
            <Target size={15} />
            <span>RECOMMENDED NEXT FOCUS</span>
          </div>
          <div className="recommended-content">
            <div>
              <h3>{recommendedTopic.topic.title}</h3>
              <p className="muted">
                From <strong>{currentSubject?.name}</strong> • {recommendedTopic.unitTitle} • ~
                {recommendedTopic.topic.estimatedMinutes} mins
              </p>
            </div>
            <div className="recommended-actions">
              {onNavigateToTutor && (
                <button
                  className="primary-button"
                  onClick={() =>
                    onNavigateToTutor(currentSubject?.name || "", recommendedTopic.topic.title)
                  }
                >
                  <Sparkles size={15} />
                  Ask AI Tutor
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subject Tabs Navigation */}
      <div className="subject-tabs-bar">
        <div className="subject-tabs-scroll">
          {subjects.map((subj) => {
            const isActive = subj.id === currentSubject?.id;
            return (
              <button
                key={subj.id}
                className={`subject-tab ${isActive ? "active" : ""} tab-${subj.color}`}
                onClick={() => setSelectedSubjectId(subj.id)}
              >
                <span className="tab-code">{subj.code}</span>
                <span className="tab-name">{subj.name}</span>
                <span className="tab-badge">{subj.units.reduce((acc, u) => acc + u.topics.length, 0)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Subject Detailed Workspace */}
      {currentSubject ? (
        <div className="subject-workspace">
          {/* Subject Header & Controls */}
          <div className="subject-details-panel panel">
            <div className="subject-title-row">
              <div>
                <div className="subject-tags">
                  <span className={`subject-badge badge-${currentSubject.color}`}>
                    {currentSubject.code}
                  </span>
                  <span className="subject-semester-tag">{currentSubject.semester}</span>
                  {currentSubject.examDate && (
                    <span className="subject-exam-tag">
                      <Calendar size={13} />
                      Target Exam: {currentSubject.examDate}
                    </span>
                  )}
                </div>
                <h2>{currentSubject.name}</h2>
              </div>

              <div className="subject-header-actions">
                <button
                  className="secondary-btn"
                  onClick={() => setIsAddUnitOpen(true)}
                  title="Add new chapter or unit"
                >
                  <Plus size={15} />
                  Add Unit
                </button>
                <button
                  className="danger-icon-btn"
                  onClick={() => handleDeleteSubject(currentSubject.id)}
                  title="Delete this subject"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Subject Progress Bar */}
            <div className="subject-metric-box">
              <div className="subject-progress-header">
                <span>Course Progress</span>
                <strong>
                  {currentSubjectStats.percent}% ({currentSubjectStats.completed} /{" "}
                  {currentSubjectStats.total} topics)
                </strong>
              </div>
              <div className="subject-progress-bar">
                <div
                  className={`subject-progress-fill fill-${currentSubject.color}`}
                  style={{ width: `${currentSubjectStats.percent}%` }}
                />
              </div>
            </div>

            {/* Filters Bar */}
            <div className="syllabus-filters-row">
              <div className="search-input-wrapper">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search topics, key concepts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="clear-search-btn">
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="filter-group">
                <Filter size={15} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                >
                  <option value="all">All Statuses</option>
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as any)}
                >
                  <option value="all">All Priorities</option>
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>
            </div>
          </div>

          {/* Units and Topics List */}
          <div className="units-container">
            {currentSubject.units.length === 0 ? (
              <div className="empty-units-panel panel">
                <BookOpen size={36} />
                <h3>No units added yet</h3>
                <p className="muted">
                  Create your first unit or chapter to start structuring this course.
                </p>
                <button className="primary-button" onClick={() => setIsAddUnitOpen(true)}>
                  <Plus size={16} />
                  Add First Unit
                </button>
              </div>
            ) : (
              currentSubject.units.map((unit) => {
                const isCollapsed = collapsedUnits[unit.id];

                // Filter topics
                const filteredTopics = unit.topics.filter((top) => {
                  if (statusFilter !== "all" && top.status !== statusFilter) return false;
                  if (priorityFilter !== "all" && top.priority !== priorityFilter) return false;
                  if (
                    searchQuery &&
                    !top.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
                    !(top.notes || "").toLowerCase().includes(searchQuery.toLowerCase())
                  ) {
                    return false;
                  }
                  return true;
                });

                const unitCompletedCount = unit.topics.filter((t) => t.status === "completed").length;
                const unitProgress =
                  unit.topics.length > 0
                    ? Math.round((unitCompletedCount / unit.topics.length) * 100)
                    : 0;

                return (
                  <div className="unit-card panel" key={unit.id}>
                    {/* Unit Accordion Header */}
                    <div className="unit-header">
                      <button
                        className="unit-accordion-toggle"
                        onClick={() =>
                          setCollapsedUnits((prev) => ({
                            ...prev,
                            [unit.id]: !prev[unit.id],
                          }))
                        }
                      >
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                        <h3>{unit.title}</h3>
                        <span className="unit-count-badge">
                          {unitCompletedCount}/{unit.topics.length} done
                        </span>
                      </button>

                      <div className="unit-actions">
                        <div className="unit-mini-progress">
                          <span style={{ width: `${unitProgress}%` }} />
                        </div>
                        <button
                          className="add-topic-btn"
                          onClick={() => setIsAddTopicOpen(unit.id)}
                          title="Add Topic to this unit"
                        >
                          <Plus size={15} />
                          Topic
                        </button>
                        <button
                          className="danger-icon-btn small"
                          onClick={() => handleDeleteUnit(unit.id)}
                          title="Delete unit"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Unit Topics Content */}
                    {!isCollapsed && (
                      <div className="unit-content">
                        {filteredTopics.length === 0 ? (
                          <div className="empty-topics-row">
                            <span className="muted">
                              {unit.topics.length === 0
                                ? "No topics in this unit yet."
                                : "No topics match your current filter/search."}
                            </span>
                          </div>
                        ) : (
                          filteredTopics.map((topic) => {
                            const isNotesOpen = activeNotesTopicId === topic.id;
                            const hasSubtasks = topic.subtasks && topic.subtasks.length > 0;
                            const completedSubtasks =
                              hasSubtasks
                                ? topic.subtasks?.filter((s) => s.completed).length || 0
                                : 0;
                            const attachedVideos = topic.videos || [];

                            return (
                              <div
                                key={topic.id}
                                className={`topic-row ${
                                  topic.status === "completed"
                                    ? "topic-completed"
                                    : topic.status === "in_progress"
                                    ? "topic-in-progress"
                                    : ""
                                }`}
                              >
                                {/* Left Status Check Button */}
                                <button
                                  className={`topic-check-btn status-${topic.status}`}
                                  onClick={() => handleToggleTopicStatus(unit.id, topic.id)}
                                  title={`Status: ${topic.status.replace("_", " ")}. Click to toggle.`}
                                >
                                  {topic.status === "completed" ? (
                                    <CheckCircle2 size={18} />
                                  ) : topic.status === "in_progress" ? (
                                    <Clock size={18} />
                                  ) : (
                                    <div className="check-ring" />
                                  )}
                                </button>

                                {/* Topic Title & Metadata */}
                                <div className="topic-main">
                                  <div className="topic-header-line">
                                    <span className="topic-title">{topic.title}</span>
                                    <span className={`priority-badge priority-${topic.priority}`}>
                                      {topic.priority}
                                    </span>
                                    {topic.estimatedMinutes && (
                                      <span className="topic-duration-tag">
                                        <Clock size={12} />
                                        {topic.estimatedMinutes}m
                                      </span>
                                    )}
                                  </div>

                                  {/* Attached Video Lectures Tray */}
                                  {attachedVideos.length > 0 && (
                                    <div className="topic-videos-tray">
                                      <div className="videos-tray-header">
                                        <Video size={13} className="text-purple" />
                                        <span>Attached Video Lectures ({attachedVideos.length}):</span>
                                      </div>
                                      <div className="topic-videos-grid">
                                        {attachedVideos.map((vid) => (
                                          <div key={vid.url} className="attached-video-card">
                                            {vid.thumbnail && (
                                              <img
                                                src={vid.thumbnail}
                                                alt={vid.title}
                                                className="attached-video-thumb"
                                              />
                                            )}
                                            <div className="attached-video-info">
                                              <a
                                                href={vid.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="attached-video-title"
                                                title={vid.title}
                                              >
                                                {vid.title}
                                              </a>
                                              <div className="attached-video-meta">
                                                <span className="attached-channel">{vid.channel}</span>
                                                {vid.duration && (
                                                  <span className="attached-duration">{vid.duration}</span>
                                                )}
                                              </div>
                                            </div>
                                            <div className="attached-video-btns">
                                              <a
                                                href={vid.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="watch-link-btn"
                                                title="Watch on YouTube"
                                              >
                                                <ExternalLink size={13} />
                                              </a>
                                              <button
                                                className="remove-video-btn"
                                                onClick={() =>
                                                  handleRemoveAttachedVideo(unit.id, topic.id, vid.url)
                                                }
                                                title="Remove this video link"
                                              >
                                                <X size={13} />
                                              </button>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Subtasks if generated by AI */}
                                  {hasSubtasks && (
                                    <div className="topic-subtasks-container">
                                      <div className="subtasks-header">
                                        <span>
                                          AI Study Steps ({completedSubtasks}/{topic.subtasks?.length})
                                        </span>
                                      </div>
                                      <div className="subtasks-list">
                                        {topic.subtasks?.map((sub) => (
                                          <label key={sub.id} className="subtask-item">
                                            <input
                                              type="checkbox"
                                              checked={sub.completed}
                                              onChange={() =>
                                                handleSubtaskToggle(unit.id, topic.id, sub.id)
                                              }
                                            />
                                            <span className={sub.completed ? "subtask-done" : ""}>
                                              {sub.title} ({sub.estimatedMinutes}m)
                                            </span>
                                          </label>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* Expandable Notes */}
                                  {isNotesOpen && (
                                    <div className="topic-notes-editor">
                                      <textarea
                                        defaultValue={topic.notes || ""}
                                        placeholder="Add revision notes, formula reminders, or references..."
                                        onBlur={(e) =>
                                          handleSaveNotes(unit.id, topic.id, e.target.value)
                                        }
                                        rows={3}
                                      />
                                    </div>
                                  )}
                                </div>

                                {/* Topic Actions */}
                                <div className="topic-actions">
                                  {/* Top Rated Video Scraper Button */}
                                  <button
                                    className={`topic-videos-btn ${
                                      attachedVideos.length > 0 ? "has-videos" : ""
                                    }`}
                                    onClick={() => handleOpenVideoModal(unit.id, topic)}
                                    title="Search & attach top-rated university video lectures from YouTube"
                                  >
                                    <PlaySquare size={14} />
                                    <span>
                                      Videos {attachedVideos.length ? `(${attachedVideos.length})` : ""}
                                    </span>
                                  </button>

                                  {/* AI Study Breakdown Button */}
                                  <button
                                    className="ai-breakdown-btn"
                                    onClick={() => handleOpenAiBreakdown(unit.id, topic)}
                                    title="Break down into study steps using Gemini AI"
                                  >
                                    <Sparkles size={14} />
                                    <span>AI Steps</span>
                                  </button>

                                  {/* Notes Toggle Button */}
                                  <button
                                    className={`icon-action-btn ${topic.notes ? "has-content" : ""}`}
                                    onClick={() =>
                                      setActiveNotesTopicId(isNotesOpen ? null : topic.id)
                                    }
                                    title="View / Edit Notes"
                                  >
                                    <FileText size={15} />
                                  </button>

                                  {/* Delete Topic Button */}
                                  <button
                                    className="icon-action-btn danger"
                                    onClick={() => handleDeleteTopic(unit.id, topic.id)}
                                    title="Delete Topic"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : null}

      {modalPortalTarget &&
        createPortal(
          <>
            {/* MODAL 1: ADD NEW SUBJECT */}
      {isAddSubjectOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddSubjectOpen(false)}>
          <div className="modal-card add-subject-modal panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Academic Subject</h3>
              <button className="modal-close-btn" onClick={() => setIsAddSubjectOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateSubject} className="modal-form">
              <label>
                Subject Name *
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Networks"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                />
              </label>

              <div className="form-row-2">
                <label>
                  Course Code
                  <input
                    type="text"
                    placeholder="e.g. CS401"
                    value={newSubjectCode}
                    onChange={(e) => setNewSubjectCode(e.target.value)}
                  />
                </label>
                <label>
                  Semester
                  <select
                    value={newSubjectSemester}
                    onChange={(e) => setNewSubjectSemester(e.target.value)}
                  >
                    <option value="Semester 1">Semester 1</option>
                    <option value="Semester 2">Semester 2</option>
                    <option value="Semester 3">Semester 3</option>
                    <option value="Semester 4">Semester 4</option>
                    <option value="Semester 5">Semester 5</option>
                    <option value="Semester 6">Semester 6</option>
                    <option value="Semester 7">Semester 7</option>
                    <option value="Semester 8">Semester 8</option>
                  </select>
                </label>
              </div>

              <div className="form-row-2">
                <label>
                  Target Exam Date
                  <input
                    type="date"
                    value={newSubjectExamDate}
                    onChange={(e) => setNewSubjectExamDate(e.target.value)}
                  />
                </label>
                <label>
                  Color Theme
                  <select
                    value={newSubjectColor}
                    onChange={(e) => setNewSubjectColor(e.target.value as any)}
                  >
                    <option value="blue">Blue Sapphire</option>
                    <option value="purple">Cosmic Purple</option>
                    <option value="emerald">Emerald Green</option>
                    <option value="amber">Warm Amber</option>
                  </select>
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsAddSubjectOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Create Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD NEW UNIT */}
      {isAddUnitOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddUnitOpen(false)}>
          <div className="modal-card panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Unit / Chapter</h3>
              <button className="modal-close-btn" onClick={() => setIsAddUnitOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateUnit} className="modal-form">
              <label>
                Unit / Chapter Title *
                <input
                  type="text"
                  required
                  placeholder="e.g. Unit 4: Dynamic Programming & Memoization"
                  value={newUnitTitle}
                  onChange={(e) => setNewUnitTitle(e.target.value)}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsAddUnitOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Add Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD NEW TOPIC */}
      {isAddTopicOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddTopicOpen(null)}>
          <div className="modal-card panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Topic</h3>
              <button className="modal-close-btn" onClick={() => setIsAddTopicOpen(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateTopic} className="modal-form">
              <label>
                Topic Title *
                <input
                  type="text"
                  required
                  placeholder="e.g. 0/1 Knapsack Problem & DP State Transition"
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                />
              </label>

              <div className="form-row-2">
                <label>
                  Priority
                  <select
                    value={newTopicPriority}
                    onChange={(e) => setNewTopicPriority(e.target.value as any)}
                  >
                    <option value="High">High (Exam Critical)</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </label>
                <label>
                  Estimated Study Time (mins)
                  <input
                    type="number"
                    min={10}
                    max={240}
                    step={5}
                    value={newTopicMinutes}
                    onChange={(e) => setNewTopicMinutes(Number(e.target.value))}
                  />
                </label>
              </div>

              <label>
                Initial Notes / Key Terms
                <textarea
                  placeholder="Key theorems, formula reminders, textbook page numbers..."
                  value={newTopicNotes}
                  onChange={(e) => setNewTopicNotes(e.target.value)}
                  rows={3}
                />
              </label>

              <div className="checkbox-field-label" style={{ justifyContent: "space-between" }}>
                <span>Automatically find &amp; attach top university YouTube lectures</span>
                <PillToggle
                  checked={autoAttachVideosOnCreate}
                  onChange={setAutoAttachVideosOnCreate}
                  onIcon={<Video size={12} />}
                  offIcon={<X size={12} />}
                  ariaLabel="Automatically find and attach top university YouTube lectures"
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setIsAddTopicOpen(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Add Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: AI STUDY BREAKDOWN MODAL */}
      {aiBreakdownModal.isOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setAiBreakdownModal((prev) => ({ ...prev, isOpen: false }))}
        >
          <div className="modal-card breakdown-modal panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="breakdown-header-title">
                <Sparkles size={20} className="purple-icon" />
                <div>
                  <h3>AI Topic Breakdown</h3>
                  <span className="muted">{aiBreakdownModal.topicName}</span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setAiBreakdownModal((prev) => ({ ...prev, isOpen: false }))}
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              {aiBreakdownModal.loading ? (
                <div className="breakdown-loading">
                  <Sparkles size={32} className="spin-icon" />
                  <p>Analyzing syllabus topic with Gemini AI...</p>
                  <small className="muted">
                    Structuring learning steps, time estimates, and core concepts.
                  </small>
                </div>
              ) : aiBreakdownModal.error ? (
                <div className="breakdown-error">
                  <AlertCircle size={24} />
                  <p>{aiBreakdownModal.error}</p>
                </div>
              ) : aiBreakdownModal.data ? (
                <div className="breakdown-results">
                  <div className="breakdown-tip-card">
                    <HelpCircle size={18} />
                    <div>
                      <strong>Study Coach Tip</strong>
                      <p>{aiBreakdownModal.data.study_tip}</p>
                    </div>
                  </div>

                  <h4>Recommended Study Steps ({aiBreakdownModal.data.subtopics.length} steps)</h4>
                  <div className="breakdown-steps-list">
                    {aiBreakdownModal.data.subtopics.map((sub, idx) => (
                      <div className="breakdown-step-card" key={idx}>
                        <div className="step-num">{idx + 1}</div>
                        <div className="step-details">
                          <div className="step-heading">
                            <strong>{sub.title}</strong>
                            <span className="step-time">
                              <Clock size={12} />
                              {sub.estimated_minutes} min
                            </span>
                          </div>
                          <p className="step-concept">{sub.key_concept}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setAiBreakdownModal((prev) => ({ ...prev, isOpen: false }))}
              >
                Close
              </button>
              {aiBreakdownModal.data && (
                <button
                  type="button"
                  className="primary-button"
                  onClick={handleAdoptAiSubtopics}
                >
                  <Sparkles size={15} />
                  Adopt as Study Steps
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: TOP UNIVERSITY VIDEO LECTURES MODAL */}
      {videoModal.isOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setVideoModal((prev) => ({ ...prev, isOpen: false }))}
        >
          <div className="modal-card video-search-modal panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="breakdown-header-title">
                <PlaySquare size={22} className="purple-icon" />
                <div>
                  <h3>University Video Lectures</h3>
                  <span className="muted">{videoModal.topicTitle}</span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setVideoModal((prev) => ({ ...prev, isOpen: false }))}
              >
                <X size={18} />
              </button>
            </div>

            {/* Custom Search in Modal */}
            <form onSubmit={handleCustomVideoSearch} className="video-search-bar">
              <input
                type="text"
                placeholder="Search specific channel, e.g. Gate Smashers, MIT OCW..."
                value={videoModal.searchQuery}
                onChange={(e) =>
                  setVideoModal((prev) => ({ ...prev, searchQuery: e.target.value }))
                }
              />
              <button type="submit" className="primary-button" disabled={videoModal.loading}>
                <Search size={14} />
                Search
              </button>
            </form>

            <div className="modal-body">
              {videoModal.loading ? (
                <div className="breakdown-loading">
                  <Video size={34} className="spin-icon" />
                  <p>Scraping top-rated university lectures and tutorials...</p>
                  <small className="muted">
                    Searching top educators, high view counts, and university courses.
                  </small>
                </div>
              ) : videoModal.error ? (
                <div className="breakdown-error">
                  <AlertCircle size={24} />
                  <p>{videoModal.error}</p>
                </div>
              ) : videoModal.videos.length === 0 ? (
                <div className="breakdown-loading">
                  <p>No video lectures found for this query.</p>
                </div>
              ) : (
                <div className="scraped-videos-list">
                  {videoModal.videos.map((vid) => {
                    const currentTopic = currentSubject?.units
                      .find((u) => u.id === videoModal.unitId)
                      ?.topics.find((t) => t.id === videoModal.topicId);
                    const isAttached = (currentTopic?.videos || []).some(
                      (v) => v.url === vid.url
                    );

                    return (
                      <div className="scraped-video-card" key={vid.url}>
                        {vid.thumbnail ? (
                          <div className="scraped-thumb-box">
                            <img src={vid.thumbnail} alt={vid.title} />
                            {vid.duration && (
                              <span className="thumb-duration-badge">{vid.duration}</span>
                            )}
                          </div>
                        ) : (
                          <div className="scraped-thumb-placeholder">
                            <Video size={24} />
                          </div>
                        )}

                        <div className="scraped-video-details">
                          <h4 title={vid.title}>{vid.title}</h4>
                          <div className="scraped-video-meta">
                            <strong>{vid.channel}</strong>
                            {vid.views && <span>• {vid.views}</span>}
                          </div>
                        </div>

                        <div className="scraped-video-actions">
                          <a
                            href={vid.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="secondary-btn"
                            title="Open in YouTube"
                          >
                            <ExternalLink size={13} />
                            Watch
                          </a>
                          <button
                            type="button"
                            className={`attach-video-btn ${isAttached ? "attached" : ""}`}
                            onClick={() => handleToggleAttachVideo(vid)}
                          >
                            {isAttached ? (
                              <>
                                <Check size={14} /> Attached
                              </>
                            ) : (
                              <>
                                <Plus size={14} /> Attach to Topic
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="primary-button"
                onClick={() => setVideoModal((prev) => ({ ...prev, isOpen: false }))}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>,
          modalPortalTarget
        )}
    </section>
  );
}
