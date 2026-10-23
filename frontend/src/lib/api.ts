const API_BASE_URL = "http://localhost:8000";

export type InterviewType =
  | "HR Interview"
  | "Technical Interview"
  | "Mock Interview";

export interface InterviewQuestionRequest {
  interview_type: InterviewType;
  role: string;
  experience_level: string;
}

export interface InterviewQuestionResponse {
  interview_type: string;
  role: string;
  experience_level: string;
  question: string;
  note: string;
}

export interface InterviewEvaluationRequest {
  question: string;
  answer: string;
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
  const response = await fetch(
    `${API_BASE_URL}/api/interview/evaluate`,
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

  return (await response.json()) as InterviewEvaluationResponse;
}

