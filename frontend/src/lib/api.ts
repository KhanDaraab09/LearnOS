export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  (typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
  window.location.port === "5173"
    ? "http://localhost:8000"
    : "");

export type InterviewType =
  | "HR Interview"
  | "Technical Interview"
  | "Mock Interview";

export interface InterviewQuestionRequest {
  interview_type: InterviewType;
  role: string;
  experience_level: string;
  language?: "english" | "hindi" | "hinglish";
}

export interface InterviewQuestionResponse {
  interview_type: string;
  role: string;
  experience_level: string;
  question: string;
  note: string;
  language?: string;
}

export interface InterviewEvaluationRequest {
  question: string;
  answer: string;
  role?: string;
  experience_level?: string;
  language?: "english" | "hindi" | "hinglish";
}

export interface InterviewEvaluationResponse {
  score: number;
  relevance: number;
  accuracy: number;
  communication: number;
  completeness: number;
  strengths: string[];
  improvements: string[];
  model_answer: string;
  language?: string;
}

async function readError(response: Response): Promise<string> {
  try {
    const data = await response.json();

    if (typeof data.detail === "string") {
      return data.detail;
    }

    return `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}

export async function generateInterviewQuestion(
  request: InterviewQuestionRequest
): Promise<InterviewQuestionResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/interview/question`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  );

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as InterviewQuestionResponse;
}

export async function evaluateInterviewAnswer(
  request: InterviewEvaluationRequest
): Promise<InterviewEvaluationResponse> {
  const payload = {
    question: request.question,
    answer: request.answer,
    role: request.role || "Software Engineer",
    experience_level: request.experience_level || "Fresher",
    language: request.language || "english",
  };

  const response = await fetch(
    `${API_BASE_URL}/api/interview/evaluate`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as InterviewEvaluationResponse;
}

export interface SubtopicItem {
  title: string;
  estimated_minutes: number;
  key_concept: string;
}

export interface TopicBreakdownRequest {
  subject: string;
  topic: string;
  level?: string;
}

export interface TopicBreakdownResponse {
  subject: string;
  topic: string;
  subtopics: SubtopicItem[];
  study_tip: string;
}

export async function generateTopicBreakdown(
  request: TopicBreakdownRequest
): Promise<TopicBreakdownResponse> {
  const response = await fetch(`${API_BASE_URL}/api/syllabus/breakdown`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as TopicBreakdownResponse;
}

export interface VideoItem {
  title: string;
  videoId?: string;
  channel?: string;
  duration?: string;
  views?: string;
  url: string;
  thumbnail?: string;
}

export interface VideoSearchRequest {
  query: string;
  subject?: string;
  max_results?: number;
}

export interface VideoSearchResponse {
  query: string;
  videos: VideoItem[];
}

export async function searchVideos(
  request: VideoSearchRequest
): Promise<VideoSearchResponse> {
  const response = await fetch(`${API_BASE_URL}/api/videos/search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as VideoSearchResponse;
}

export interface RoadmapMilestone {
  phase: string;
  title: string;
  estimated_weeks: number;
  skills: string[];
  project: string;
  videos: VideoItem[];
}

export interface CareerRoadmapRequest {
  role: string;
  current_level?: string;
  timeline?: string;
}

export interface CareerRoadmapResponse {
  role: string;
  overview: string;
  total_weeks: number;
  milestones: RoadmapMilestone[];
}

export async function generateCareerRoadmap(
  request: CareerRoadmapRequest
): Promise<CareerRoadmapResponse> {
  const response = await fetch(`${API_BASE_URL}/api/roadmap/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as CareerRoadmapResponse;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface TutorChatRequest {
  message: string;
  subject?: string;
  difficulty?: string;
  language?: string;
  history?: ChatMessage[];
}

export interface TutorChatResponse {
  reply: string;
  language: string;
  suggested_followups: string[];
}

export async function sendTutorMessage(
  request: TutorChatRequest
): Promise<TutorChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/tutor/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return (await response.json()) as TutorChatResponse;
}




