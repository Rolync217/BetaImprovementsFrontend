// Custom hook for managing interview session state

import { useState, useEffect, useCallback } from 'react';
import { module2Api, generateSessionId } from '../services/module2Api';
import type {
  InterviewState,
  SessionData,
  FeedbackData,
  SessionStartRequest,
  SubmitAnswerRequest,
  FeedbackRequest,
  LinkedInPostRequest
} from '../types/module2';

export const useInterviewSession = () => {
  const [state, setState] = useState<InterviewState>({
    sessionId: null,
    sessionData: null,
    feedbackData: null,
    linkedInPost: null,
    loading: false,
    error: null,
  });

  // Helper function to update state safely
  const updateState = useCallback((updates: Partial<InterviewState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  // Function to set session data from streaming (for integration)
  const setSessionDataFromStream = useCallback((sessionData: any) => {
    // Convert the stream data format to SessionData format
    const convertedSessionData = {
      session_id: sessionData.session_id,
      demo_question: sessionData.demo_question,
      recommended_answer: sessionData.recommended_answer,
      company_name: sessionData.company_name,
      domain: sessionData.domain,
      department: sessionData.department,
      is_beta_tester: sessionData.is_beta_tester,
      beta_tester_info: sessionData.beta_tester_info
    };
    
    updateState({
      sessionId: sessionData.session_id,
      sessionData: convertedSessionData,
      loading: false,
      error: null,
    });
  }, [updateState]);

  // Function to set feedback data from streaming (for integration)
  const setFeedbackDataFromStream = useCallback((feedbackData: any) => {
    updateState({
      feedbackData: [feedbackData], // FullReportPage expects an array
      loading: false,
      error: null,
    });
  }, [updateState]);

  // Load shared session data
  const loadSharedSession = useCallback(async (sessionId: string) => {
    console.log('Loading shared session with ID:', sessionId);
    updateState({ loading: true, error: null, sessionId });

    try {
      // Get session status and data
      console.log('Fetching session status...');
      const sessionData = await module2Api.getSessionStatus({ session_id: sessionId });
      console.log('Session data received:', sessionData);
      
      // Try to get feedback data if available
      let feedbackData = null;
      try {
        console.log('Fetching feedback data...');
        feedbackData = await module2Api.getFeedback({ session_id: sessionId });
        console.log('Feedback data received:', feedbackData);
      } catch (feedbackError) {
        // Feedback might not be available for this session, that's okay
        console.warn('Feedback not available for shared session:', feedbackError);
      }

      console.log('Updating state with loaded data');
      updateState({
        sessionData,
        feedbackData,
        loading: false,
      });
    } catch (error) {
      console.error('Failed to load shared session:', error);
      updateState({
        error: 'Failed to load shared session data',
        loading: false,
      });
    }
  }, [updateState]);

  // Check URL parameters and handle shared sessions
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sharedSessionId = urlParams.get('session_id');
    const isShared = urlParams.get('shared') === 'true';

    console.log('URL parameters:', { sharedSessionId, isShared, fullURL: window.location.href });

    if (isShared && sharedSessionId) {
      // Load shared session data
      console.log('Detected shared session, loading data...');
      loadSharedSession(sharedSessionId);
    } else {
      // Generate a new session ID for regular sessions
      console.log('No shared session detected, generating new session ID');
      const newSessionId = generateSessionId();
      setState(prev => ({ ...prev, sessionId: newSessionId }));
    }
  }, [loadSharedSession]);

  // Start a new session and get the main question
  const startSession = useCallback(async (name: string, inviteCode: string): Promise<SessionData | null> => {
    if (!name.trim()) {
      updateState({ error: 'Name is required' });
      return null;
    }
    if (!inviteCode.trim()) {
      updateState({ error: 'Invite code is required' });
      return null;
    }

    updateState({ loading: true, error: null });

    try {
      // Step 1: Start the session to get session_id and company info
      const initialSessionData = await module2Api.startSession({ 
        name: name.trim(),
        invite_code: inviteCode.trim()
      });
      
      // Step 2: Immediately fetch the next (main) question
      const mainQuestionData = await module2Api.nextQuestion({ session_id: initialSessionData.session_id });

      // Combine the data: session info from the first call, question from the second
      const finalSessionData: SessionData = {
        ...initialSessionData,
        demo_question: mainQuestionData.question, // Replace demo question with the main one
      };
      
      updateState({
        sessionId: finalSessionData.session_id,
        sessionData: finalSessionData,
        loading: false,
        error: null,
      });

      return finalSessionData;
    } catch (error: any) {
      let errorMessage = 'Failed to start session';
      
      // Handle structured error response from backend
      if (error?.response?.data?.detail) {
        const detail = error.response.data.detail;
        // Combine all three messages
        const messages = [
          detail.message,
          detail.beta_info,
          detail.waitlist_message
        ].filter(msg => msg); // Remove any undefined/empty messages
        
        errorMessage = messages.join('\n\n');
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      updateState({
        loading: false,
        error: errorMessage,
      });
      return null;
    }
  }, [updateState]);

  // Submit user's answer
  const submitAnswer = useCallback(async (answer: string): Promise<boolean> => {
    if (!state.sessionId || !answer.trim()) {
      updateState({ error: 'Session ID and answer are required' });
      return false;
    }

    updateState({ loading: true, error: null });

    try {
      const request: SubmitAnswerRequest = {
        session_id: state.sessionId,
        answer: answer.trim(),
      };
      
      await module2Api.submitAnswer(request);
      updateState({ loading: false });
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit answer';
      updateState({
        loading: false,
        error: errorMessage,
      });
      return false;
    }
  }, [state.sessionId, updateState]);

  // Get feedback for the submitted answer
  const getFeedback = useCallback(async (answer?: string): Promise<FeedbackData | null> => {
    if (!state.sessionId) {
      updateState({ error: 'Session ID is required' });
      return null;
    }

    updateState({ loading: true, error: null });

    try {
      const request: FeedbackRequest = {
        session_id: state.sessionId,
        answer: answer?.trim(),
      };
      
      const feedbackData = await module2Api.getFeedback(request);
      
      updateState({
        feedbackData,
        loading: false,
        error: null,
      });

      return feedbackData;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get feedback';
      updateState({
        loading: false,
        error: errorMessage,
      });
      return null;
    }
  }, [state.sessionId, updateState]);

  // Submit answer and get feedback in one action
  const submitAnswerAndGetFeedback = useCallback(async (answer: string): Promise<FeedbackData | null> => {
    const submitSuccess = await submitAnswer(answer);
    if (!submitSuccess) return null;
    
    return await getFeedback();
  }, [submitAnswer, getFeedback]);

  // Generate LinkedIn post
  const generateLinkedInPost = useCallback(async (
    insights: string,
    feeling: string,
    sessionId: string
  ): Promise<string | null> => {
    if (!sessionId || !feeling.trim()) {
      updateState({ error: 'Session ID and feeling are required' });
      return null;
    }

    updateState({ loading: true, error: null });

    try {
      const request: LinkedInPostRequest = {
        session_id: sessionId,
        insights: insights.trim() || undefined,
        current_feeling: feeling.trim(),
      };
      
      const response = await module2Api.generateLinkedInPost(request);
      
      updateState({
        linkedInPost: response.linkedin_post,
        loading: false,
        error: null,
      });

      return response.linkedin_post;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to generate LinkedIn post';
      updateState({
        loading: false,
        error: errorMessage,
      });
      return null;
    }
  }, [updateState]);

  // Reset session (for new interview)
  const resetSession = useCallback(() => {
    const newSessionId = generateSessionId();
    setState({
      sessionId: newSessionId,
      sessionData: null,
      feedbackData: null,
      linkedInPost: null,
      loading: false,
      error: null,
    });
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    updateState({ error: null });
  }, [updateState]);

  return {
    // State
    sessionId: state.sessionId,
    sessionData: state.sessionData,
    feedbackData: state.feedbackData,
    linkedInPost: state.linkedInPost,
    loading: state.loading,
    error: state.error,
    
    // Actions
    startSession,
    submitAnswer,
    getFeedback,
    submitAnswerAndGetFeedback,
    generateLinkedInPost,
    resetSession,
    clearError,
    setSessionDataFromStream, // New function for streaming integration
    setFeedbackDataFromStream, // New function for streaming feedback integration
    
    // Derived state
    isSessionActive: !!state.sessionData,
    hasFeedback: !!state.feedbackData,
    hasLinkedInPost: !!state.linkedInPost,
    isBetaTester: state.sessionData?.is_beta_tester || false,
    isSharedSession: (() => {
      const urlParams = new URLSearchParams(window.location.search);
      return urlParams.get('shared') === 'true';
    })(),
  };
};