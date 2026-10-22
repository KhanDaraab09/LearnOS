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
    throw new Error(
      `Interview API failed with status ${response.status}`
    );
  }

  return (await response.json()) as InterviewQuestionResponse;
}