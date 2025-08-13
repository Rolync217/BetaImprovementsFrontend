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
   * Start a new interview session with streaming progress updates
   */
  async startSessionStream(
    request: SessionStartRequest,
    onProgress: (data: any) => void
  ): Promise<void> {
    const response = await fetch(`${this.baseUrl}/start_session_stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('No response body reader available');
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              onProgress(data);
            } catch (e) {
              console.warn('Failed to parse SSE data:', line);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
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
   * Stream the question character by character for the question page
   */
  async streamQuestion(
    sessionId: string,
    onProgress: (data: any) => void
  ): Promise<void> {
    const response = await fetch(`${this.baseUrl}/stream_question`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ session_id: sessionId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('No response body reader available');
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              onProgress(data);
            } catch (e) {
              console.warn('Failed to parse question SSE data:', line);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Get AI feedback with streaming progress updates
   */
  async getFeedbackStream(
    request: { session_id: string; answer: string },
    onProgress: (data: any) => void
  ): Promise<void> {
    const response = await fetch(`${this.baseUrl}/get_feedback_stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('No response body reader available');
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              onProgress(data);
            } catch (e) {
              console.warn('Failed to parse feedback SSE data:', line);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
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
            // Handle structured error detail from backend
            if (typeof errorData.detail === 'object' && errorData.detail !== null) {
              const detail = errorData.detail as any;
              const messages = [
                detail.message,
                detail.beta_info,
                detail.waitlist_message
              ].filter(msg => msg); // Remove undefined/empty messages
              errorMessage = messages.join('\n\n');
            } else {
              errorMessage = errorData.detail as string;
            }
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