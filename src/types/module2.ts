// TypeScript interfaces for Module 2 API integration

export interface SessionStartRequest {
  name: string;
  invite_code: string;
}

export interface SessionData {
  session_id: string;
  demo_question: string;
  recommended_answer: string;
  company_name: string;
  domain: string;
  department: string;
  is_beta_tester: boolean;
  beta_tester_info?: {
    name: string;
    company: string;
    department: string;
    created_at: string;
  };
  // Hints generated for guiding the user's answer
  expected_hints?: string[];
}

export interface SubmitAnswerRequest {
  session_id: string;
  answer: string;
}

export interface SubmitAnswerResponse {
  message: string;
}

export interface FeedbackRequest {
  session_id: string;
  answer?: string;
}

export interface FeedbackData {
  Highlights: { [key: string]: string };
  "Areas for Improvement": { [key: string]: string };
  "Key Metrics": {
    Overall: number;
    "Relevance to Question": number;
    "Problem Diagnosis": number;
    Clarity: number;
  };
}

export interface LinkedInPostRequest {
  session_id: string;
  insights?: string;
  current_feeling: string;
}

export interface LinkedInPostResponse {
  linkedin_post: string;
}

export interface SessionStatusRequest {
  session_id: string;
}

export interface NextQuestionRequest {
  session_id: string;
}

export interface NextQuestionResponse {
  question: string;
  domain: string;
  department: string;
  expected_hints?: string[];
}

export interface ApiError {
  detail?: string | {
    message?: string;
    beta_info?: string;
    waitlist_message?: string;
  };
  message?: string;
}

// Utility types for component state
export interface InterviewState {
  sessionId: string | null;
  sessionData: SessionData | null;
  feedbackData: FeedbackData | null;
  linkedInPost: string | null;
  loading: boolean;
  error: string | null;
}

// Helper type for generating session IDs
export type SessionIdGenerator = () => string;