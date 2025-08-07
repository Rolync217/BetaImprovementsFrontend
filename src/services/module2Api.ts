// Module 2 API Service for Interview System Integration

import type {
  SessionStartRequest,
  SessionData,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  FeedbackRequest,
  FeedbackData,
  LinkedInPostRequest,
  LinkedInPostResponse,
  SessionStatusRequest,
  ApiError,
  NextQuestionRequest,
  NextQuestionResponse
} from '../types/module2';

export class Module2ApiService {
  private readonly baseUrl = 'https://rolync-poc.uc.r.appspot.com/module2';

  /**
   * Start a new interview session
   */
  async startSession(request: SessionStartRequest): Promise<SessionData> {
    return this.request<SessionData>('/start_session', request);
  }

  /**
   * Fetch the main interview question after starting a session
   */
  async nextQuestion(request: NextQuestionRequest): Promise<NextQuestionResponse> {
    return this.request<NextQuestionResponse>('/next_question', request);
  }

  /**
   * Submit user's answer to the current question
   */
  async submitAnswer(request: SubmitAnswerRequest): Promise<SubmitAnswerResponse> {
    return this.request<SubmitAnswerResponse>('/submit_answer', request);
  }

  /**
   * Get AI feedback for the submitted answer
   */
  async getFeedback(request: FeedbackRequest): Promise<FeedbackData> {
    return this.request<FeedbackData>('/get_feedback', request);
  }

  /**
   * Generate LinkedIn post based on interview session
   */
  async generateLinkedInPost(request: LinkedInPostRequest): Promise<LinkedInPostResponse> {
    return this.request<LinkedInPostResponse>('/generate_linkedin_post', request);
  }

  /**
   * Get current session status and data
   */
  async getSessionStatus(request: SessionStatusRequest): Promise<any> {
    return this.request<any>('/get_session_status', request);
  }

  /**
   * Private method to handle all API requests
   */
  private async request<T>(endpoint: string, body: any): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        
        try {
          const errorData: ApiError = await response.json();
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (errorData.message) {
            errorMessage = errorData.message;
          }
        } catch {
          // If we can't parse error JSON, use the default message
        }
        
        throw new Error(errorMessage);
      }

      const data: T = await response.json();
      return data;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('An unexpected error occurred while communicating with the server');
    }
  }
}

// Singleton instance for use across the application
export const module2Api = new Module2ApiService();

// Utility functions
export const generateSessionId = (): string => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substr(2, 9);
  return `session_${timestamp}_${randomString}`;
};

export const isValidSessionId = (sessionId: string | null): sessionId is string => {
  return typeof sessionId === 'string' && sessionId.startsWith('session_');
};