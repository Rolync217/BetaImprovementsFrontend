import { useState, useCallback } from 'react';
import { module2Api } from '../services/module2Api';
import type { SessionData } from '../types/module2';

export interface StreamingProgress {
  step: number;
  totalSteps: number;
  message: string;
  question: string; // Add the question property
  currentQuestion: string;
  isComplete: boolean;
  sessionData: SessionData | null;
  error: string | null;
  showQuestionScreen: boolean; // New state for question screen
}

export const useStreamingSession = () => {
  const [progress, setProgress] = useState<StreamingProgress>({
    step: 0,
    totalSteps: 7, // Updated to match backend (7 steps)
    message: '',
    question: '', // Initialize the question property
    currentQuestion: '',
    isComplete: false,
    sessionData: null,
    error: null,
    showQuestionScreen: false,
  });

  const [isStreaming, setIsStreaming] = useState(false);

  const startStreamingSession = useCallback(async (name: string, inviteCode: string) => {
    setIsStreaming(true);
    setProgress({
      step: 0,
      totalSteps: 7,
      message: 'Initializing...',
      question: '', // Reset the question property
      currentQuestion: '',
      isComplete: false,
      sessionData: null,
      error: null,
      showQuestionScreen: false,
    });

    try {
      await module2Api.startSessionStream(
        { name, invite_code: inviteCode },
        (data) => {
          console.log('Streaming data received:', data);
          
          switch (data.type) {
            case 'progress':
              setProgress(prev => ({
                ...prev,
                step: data.step,
                totalSteps: data.total_steps,
                message: data.message,
              }));
              break;
              
            case 'question_start':
              setProgress(prev => ({
                ...prev,
                message: data.message,
                currentQuestion: '', // Reset question for new streaming
              }));
              break;
              
            case 'question_char':
              setProgress(prev => ({
                ...prev,
                currentQuestion: prev.currentQuestion + data.char,
              }));
              break;
              
            case 'question_complete':
              setProgress(prev => ({
                ...prev,
                question: prev.currentQuestion, // Set final question
              }));
              break;
              
            case 'complete':
              setProgress(prev => ({
                ...prev,
                isComplete: true,
                sessionData: data.session_data,
                message: 'Session ready! Loading your question...',
                showQuestionScreen: true, // Show question screen after completion
              }));
              setIsStreaming(false);
              break;
              
            case 'error':
              setProgress(prev => ({
                ...prev,
                error: data.message,
              }));
              setIsStreaming(false);
              break;
              
            default:
              console.log('Unknown stream data type:', data.type);
          }
        }
      );
    } catch (error) {
      console.error('Streaming session error:', error);
      setProgress(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to start streaming session',
      }));
      setIsStreaming(false);
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({
      step: 0,
      totalSteps: 7,
      message: '',
      question: '', // Reset the question property
      currentQuestion: '',
      isComplete: false,
      sessionData: null,
      error: null,
      showQuestionScreen: false,
    });
    setIsStreaming(false);
  }, []);

  // New function to close question screen and go back to main interface
  const closeQuestionScreen = useCallback(() => {
    setProgress(prev => ({
      ...prev,
      showQuestionScreen: false,
    }));
  }, []);

  return {
    progress,
    isStreaming,
    startStreamingSession,
    resetProgress,
    closeQuestionScreen,
  };
};