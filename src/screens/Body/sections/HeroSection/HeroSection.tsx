import React, { useState, useEffect, useRef } from "react";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { Separator } from "../../../../components/ui/separator";
import { Avatar, AvatarImage, AvatarFallback } from "../../../../components/ui/avatar";
import FullReportPage from "../../../../components/FullReportPage";
import { useInterviewSession } from "../../../../hooks/useInterviewSession";
import { useStreamingSession } from "../../../../hooks/useStreamingSession";
import { module2Api } from "../../../../services/module2Api";
import type { SessionData } from "../../../../types/module2";

// StreamingQuestionScreen Component
interface StreamingQuestionScreenProps {
  sessionData: SessionData;
  userName: string;
  onClose: () => void;
  onAnswerSubmit: (answer: string) => void;
  isBetaTester: boolean;
}

const StreamingQuestionScreen: React.FC<StreamingQuestionScreenProps> = ({
  sessionData,
  userName,
  onClose,
  onAnswerSubmit,
  isBetaTester
}) => {
  const [answer, setAnswer] = useState("");
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // State for streaming the question from backend
  const [streamingQuestionText, setStreamingQuestionText] = useState("");
  const [isStreamingQuestion, setIsStreamingQuestion] = useState(true);
  const [questionComplete, setQuestionComplete] = useState(false);

  // Stream the question from backend when the page loads
  useEffect(() => {
    const startBackendQuestionStream = async () => {
      try {
        setStreamingQuestionText("");
        setIsStreamingQuestion(true);
        setQuestionComplete(false);

        await module2Api.streamQuestion(
          sessionData.session_id,
          (data) => {
            console.log('Question streaming data:', data);
            
            switch (data.type) {
              case 'question_start':
                setStreamingQuestionText("");
                break;
                
              case 'question_char':
                setStreamingQuestionText(prev => prev + data.char);
                break;
                
              case 'question_complete':
                setIsStreamingQuestion(false);
                setQuestionComplete(true);
                break;
                
              case 'error':
                console.error('Question streaming error:', data.message);
                setStreamingQuestionText(sessionData.demo_question || "Error loading question");
                setIsStreamingQuestion(false);
                setQuestionComplete(true);
                break;
                
              default:
                console.log('Unknown question stream data type:', data.type);
            }
          }
        );
      } catch (error) {
        console.error('Failed to start question streaming:', error);
        // Fallback to static question
        setStreamingQuestionText(sessionData.demo_question || "Error loading question");
        setIsStreamingQuestion(false);
        setQuestionComplete(true);
      }
    };

    // Add a small delay before starting
    const startDelay = setTimeout(() => {
      startBackendQuestionStream();
    }, 500);

    return () => clearTimeout(startDelay);
  }, [sessionData.session_id, sessionData.demo_question]);

  const displayQuestion = streamingQuestionText;

  const handleSubmit = () => {
    if (answer.trim() && questionComplete) {
      onAnswerSubmit(answer.trim());
    }
  };

  return (
    <section className="relative w-full min-h-screen bg-black flex items-center justify-center overflow-hidden">
      {/* Animated Night Sky Background - Same as main interface */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 20%, #16213e 60%, #0f1419 100%),
            radial-gradient(ellipse at 20% 10%, rgba(29, 78, 216, 0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 80% 20%, rgba(139, 92, 246, 0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 60% 80%, rgba(79, 70, 229, 0.08) 0%, transparent 60%)
          `
        }}
      />

      {/* Enhanced Twinkling Stars Layer */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        {/* Large Bright Stars */}
        {[...Array(25)].map((_, i) => (
          <div
            key={`star-large-${i}`}
            className="absolute rounded-full bg-white star-twinkle-slow"
            style={{
              width: `${3 + Math.random() * 4}px`,
              height: `${3 + Math.random() * 4}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 60}%`,
              opacity: 0.4 + Math.random() * 0.6,
              animationDelay: `${Math.random() * 4}s`,
              boxShadow: `0 0 ${6 + Math.random() * 12}px rgba(255, 255, 255, 0.8), 0 0 ${12 + Math.random() * 24}px rgba(168, 85, 247, 0.4)`
            }}
          />
        ))}
      </div>

      {/* Text readability overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/20" />

      {/* Main content - centered */}
      <div className="relative w-full max-w-screen-xl px-6 pt-20 z-10">
        <div className="flex flex-col items-center max-w-4xl mx-auto">
          
          {/* Back Button */}
          <div className="w-full mb-6">
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span>Back</span>
            </button>
          </div>

          {/* Heading */}
          <div className="mb-6 text-center">
            <h1 className="font-bold text-4xl md:text-5xl text-white leading-[1.1] animate-fade-in">
              Ready for Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-purple-400 animate-gradient">Challenge</span>?
            </h1>
          </div>

          {/* Question Section */}
          <div className="max-w-3xl mx-auto bg-black/30 backdrop-blur-md p-8 rounded-2xl border border-purple-500/20 mb-10 animate-fade-up">
            {/* Session Info Header */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  🏢 {sessionData.company_name}
                </Badge>
                <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {sessionData.domain}
                </Badge>
                <Badge className="bg-green-500/20 text-green-300 border border-green-500/30">
                  {sessionData.department}
                </Badge>
                {isBetaTester && (
                  <Badge className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                    ✨ Beta Tester
                  </Badge>
                )}
              </div>
            </div>

            {/* Question Display */}
            <div className="mb-6 p-6 bg-white/5 border border-purple-500/20 rounded-xl">
              <div className="flex items-start space-x-3">
                <div className="flex-1">
                  <p className="text-white text-lg leading-relaxed">
                    {displayQuestion}
                    {isStreamingQuestion && (
                      <span className="inline-block w-0.5 h-6 bg-purple-400 ml-1 animate-pulse" />
                    )}
                  </p>
                </div>
                {isStreamingQuestion && (
                  <div className="flex space-x-1 mt-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="w-1 h-1 bg-purple-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <textarea
              ref={textareaRef}
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setCharCount(e.target.value.length);
              }}
              disabled={!questionComplete}
              className={`w-full h-40 border border-purple-500/20 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all duration-300 mb-4 resize-none ${
                questionComplete ? 'bg-white/5' : 'bg-gray-700/20'
              }`}
              placeholder={
                questionComplete
                  ? (sessionData.expected_hints && sessionData.expected_hints.length > 0
                      ? `What the AI will look for in your answer:\n\t• ${sessionData.expected_hints.join('\n\t• ')}`
                      : 'Type your answer here...')
                  : 'Please wait for the question to finish loading...'
              }
              maxLength={3000}
            />

            {/* Character Count and Submit Button */}
            <div className="flex items-center justify-between">
              <span className="text-gray-400 text-sm">{charCount}/3000 characters</span>
              <Button
                onClick={handleSubmit}
                disabled={!answer.trim() || !questionComplete}
                className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-8 py-3 rounded-full transform transition-all duration-300 hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
              >
                {!questionComplete ? 'Loading Question...' : 'Submit & Get Feedback'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const HeroSection = (): JSX.Element => {
  // API Integration Hook
  const {
    sessionId,
    sessionData,
    feedbackData,
    loading,
    error,
    startSession,
    submitAnswerAndGetFeedback,
    generateLinkedInPost,
    clearError,
    setSessionDataFromStream,
    setFeedbackDataFromStream,
    isSessionActive,
    hasFeedback,
    isBetaTester,
    isSharedSession
  } = useInterviewSession();

  // Streaming Session Hook
  const {
    progress: streamingProgress,
    isStreaming,
    startStreamingSession,
    resetProgress,
    closeQuestionScreen
  } = useStreamingSession();

  // Debug: Monitor streaming progress changes
  useEffect(() => {
    console.log('HeroSection: streamingProgress changed:', streamingProgress);
  }, [streamingProgress]);

  // UI State
  const [showLinkedInModal, setShowLinkedInModal] = useState(false);
  const [selectedFeeling, setSelectedFeeling] = useState("");
  const [insight, setInsight] = useState("");
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [showFullReport, setShowFullReport] = useState(false);
  const [userName, setUserName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [charCount, setCharCount] = useState(0);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showWaitlistWidget, setShowWaitlistWidget] = useState(false);
  const [sessionDataForReport, setSessionDataForReport] = useState<SessionData | null>(null);
  // Removed showStreamingProgress state; loading UI is now integrated using isStreaming
  const useStreamingFlow = true; // Always use streaming flow
  const [startFeedbackStream, setStartFeedbackStream] = useState(false);
  
  // Check URL parameters for different visitor types
  const urlParams = new URLSearchParams(window.location.search);
  const isPersonalInvite = urlParams.has('invite') && urlParams.get('invite') === 'personal';
  const isReferralVisitor = urlParams.has('ref');
  
  // Refs for form elements
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Animation styles
    const fadeInAnimation = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes fadeUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes gradientFlow {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      @keyframes twinkle {
        0%, 100% { 
          opacity: 0.2; 
          transform: scale(1);
        }
        50% { 
          opacity: 1; 
          transform: scale(1.2);
        }
      }
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }
      @keyframes pulse {
        0%, 100% { 
          transform: scale(1);
          box-shadow: 0 0 20px rgba(168, 85, 247, 0.3);
        }
        50% { 
          transform: scale(1.05);
          box-shadow: 0 0 40px rgba(168, 85, 247, 0.6);
        }
      }
      @keyframes nebulaFloat {
        0%, 100% { 
          transform: translateY(0px) rotate(0deg);
          opacity: 0.08;
        }
        33% { 
          transform: translateY(-20px) rotate(1deg);
          opacity: 0.15;
        }
        66% { 
          transform: translateY(10px) rotate(-0.5deg);
          opacity: 0.06;
        }
      }
      @keyframes professionalGlow {
        0%, 100% { 
          opacity: 0.7;
          filter: brightness(1) drop-shadow(0 0 10px rgba(168, 85, 247, 0.3));
        }
        50% { 
          opacity: 0.9;
          filter: brightness(1.2) drop-shadow(0 0 20px rgba(168, 85, 247, 0.5));
        }
      }
      @keyframes shootingStar {
        0% {
          transform: translateX(-100px) translateY(-100px);
          opacity: 0;
        }
        10% {
          opacity: 1;
        }
        90% {
          opacity: 1;
        }
        100% {
          transform: translateX(100vw) translateY(100px);
          opacity: 0;
        }
      }
      .animate-fade-in {
        animation: fadeIn 1s ease-out;
      }
      .animate-fade-up {
        animation: fadeUp 1s ease-out;
      }
      .animate-gradient {
        background-size: 200% auto;
        animation: gradientFlow 3s ease infinite;
      }
      .animate-float {
        animation: float 3s ease-in-out infinite;
      }
      .animate-pulse-glow {
        animation: pulse 2s ease-in-out infinite;
      }
      .star-twinkle {
        animation: twinkle 2s ease-in-out infinite;
      }
      .star-twinkle-slow {
        animation: twinkle 4s ease-in-out infinite;
      }
      .star-twinkle-fast {
        animation: twinkle 1s ease-in-out infinite;
      }
      .nebula-float {
        animation: nebulaFloat 45s ease-in-out infinite;
      }
      .nebula-float-reverse {
        animation: nebulaFloat 40s ease-in-out infinite reverse;
      }
      .professional-glow {
        animation: professionalGlow 4s ease-in-out infinite;
      }
      .shooting-star {
        animation: shootingStar 3s linear infinite;
      }
    `;

    // Add animation styles
    const styleSheet = document.createElement("style");
    styleSheet.innerText = fadeInAnimation;
    document.head.appendChild(styleSheet);
    return () => {
      if (document.head.contains(styleSheet)) {
        document.head.removeChild(styleSheet);
      }
    };
  }, []);

  // Effect to reinitialize LaunchList widget when modal opens
  useEffect(() => {
    if (showWaitlistWidget) {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        if (window.LaunchList) {
          window.LaunchList.init();
        } else {
          // If LaunchList isn't loaded yet, try to reload the script
          const script = document.createElement('script');
          script.src = 'https://getlaunchlist.com/js/widget.js';
          script.defer = true;
          script.onload = () => {
            if (window.LaunchList) {
              window.LaunchList.init();
            }
          };
          document.head.appendChild(script);
        }
      }, 100);
    }
  }, [showWaitlistWidget]);

  // Load LaunchList scripts
  useEffect(() => {
    // Load LaunchList widget script
    const widgetScript = document.createElement('script');
    widgetScript.src = 'https://getlaunchlist.com/js/widget.js';
    widgetScript.defer = true;
    document.head.appendChild(widgetScript);

    // Load LaunchList DIY widget script
    const diyScript = document.createElement('script');
    diyScript.src = 'https://getlaunchlist.com/js/widget-diy.js';
    diyScript.defer = true;
    document.head.appendChild(diyScript);

    return () => {
      // Cleanup scripts on unmount
      if (document.head.contains(widgetScript)) {
        document.head.removeChild(widgetScript);
      }
      if (document.head.contains(diyScript)) {
        document.head.removeChild(diyScript);
      }
    };
  }, []);

  // Handle waitlist form submission
  const handleWaitlistSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    // Get form data
    const form = event.currentTarget;
    const formData = new FormData(form);
    
    // Submit to LaunchList
    fetch('https://getlaunchlist.com/s/xfJAvJ', {
      method: 'POST',
      body: formData,
    })
    .then(response => {
      if (response.ok) {
        // Show leaderboard after successful submission
        setShowWaitlistModal(false);
        setShowLeaderboard(true);
      } else {
        console.error('Failed to submit to waitlist');
      }
    })
    .catch(error => {
      console.error('Error submitting to waitlist:', error);
    });
  };

  // Handle name submission and session creation
  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (userName.trim() && inviteCode.trim()) {
      clearError();
      resetProgress();
      // Always use streaming experience
      await startStreamingSession(userName.trim(), inviteCode.trim());
    }
  };

  // Handle streaming completion - now only when user chooses to switch to full UI
  const handleStreamingComplete = () => {
    if (streamingProgress.isComplete && streamingProgress.sessionData) {
      // Transfer streaming session data to the main session hook
      setSessionDataFromStream(streamingProgress.sessionData);
      // streaming UI is dismissed automatically when isStreaming becomes false
      setShowFullReport(true); // Go directly to the full report
    } else {
      // Allow manual completion even if streaming isn't fully done (for testing)
      // streaming UI is dismissed automatically when isStreaming becomes false
    }
  };

  // Handle answer submission directly in streaming interface - navigate to FullReportPage
  const handleStreamingAnswerSubmit = async (answer: string) => {
    if (streamingProgress.sessionData) {
      // Set up session data for the full report page
      setSessionDataForReport(streamingProgress.sessionData);
      
      // Store the answer for streaming feedback in FullReportPage
      // We'll pass this to FullReportPage via a state update
      updateUserAnswer(answer);
      
      // Enable feedback streaming
      setStartFeedbackStream(true);

      // Navigate directly to FullReportPage
      // streaming UI is dismissed automatically when isStreaming becomes false
      setShowFullReport(true);
    }
  };

  // Store user answer for FullReportPage
  const [userAnswerForReport, setUserAnswerForReport] = useState('');
  const updateUserAnswer = (answer: string) => {
    setUserAnswerForReport(answer);
  };

  // Handle feedback completion from streaming interface
  const handleStreamingFeedbackComplete = (feedbackData: any) => {
    if (streamingProgress.sessionData) {
      // Set up session data for the full report
      setSessionDataFromStream(streamingProgress.sessionData);
      
      // Set the feedback data in the session hook
      setFeedbackDataFromStream(feedbackData);
      
      // Show the full report
      // streaming UI is dismissed automatically when isStreaming becomes false
      setShowFullReport(true);
    }
  };

  // Handle answer submission and feedback generation
  const handleGetFeedback = async () => {
    const answer = textareaRef.current?.value?.trim();
    if (!answer || !sessionId) {
      return;
    }

    clearError();
    const feedback = await submitAnswerAndGetFeedback(answer);
    if (feedback) {
      setShowFullReport(true);
    }
  };
  // Stats data for the bottom section
  const stats = [
    { value: "50K+", label: "Active Users" },
    { value: "85%", label: "Success Rate" },
    { value: "24/7", label: "AI Support" },
  ];

  // User avatars data - using existing project images
  const avatars = [
    { 
      src: "/img-39.png", 
      alt: "User avatar"
    },
    { 
      src: "/img-41.png", 
      alt: "User avatar"
    },
    { 
      src: "/img-43.png", 
      alt: "User avatar"
    },
  ];

  // If showing full report, render the report (priority over question screen)
  if (showFullReport) {
    return (
      <FullReportPage 
        onClose={() => setShowFullReport(false)} 
        feedbackData={feedbackData}
        sessionData={sessionDataForReport}
        generateLinkedInPost={generateLinkedInPost}
        loading={loading}
        isSharedSession={isSharedSession}
        userAnswer={userAnswerForReport}
        enableStreaming={startFeedbackStream}
      />
    );
  }

  // Show streaming question screen after session creation is complete
  if (streamingProgress.showQuestionScreen && streamingProgress.sessionData) {
    console.log('Rendering StreamingQuestionScreen with:', {
      showQuestionScreen: streamingProgress.showQuestionScreen,
      sessionData: streamingProgress.sessionData
    });
    return (
      <StreamingQuestionScreen 
        sessionData={streamingProgress.sessionData}
        userName={userName}
        onClose={closeQuestionScreen}
        onAnswerSubmit={handleStreamingAnswerSubmit}
        isBetaTester={streamingProgress.sessionData.is_beta_tester}
      />
    );
  }
  
  console.log('Current streamingProgress state:', streamingProgress);
  return (
    <>
      <section className="relative w-full min-h-screen bg-black flex items-center justify-center overflow-hidden">
      {/* Animated Night Sky Background */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{
          background: `
            linear-gradient(180deg, #0a0a1a 0%, #1a1a2e 20%, #16213e 60%, #0f1419 100%),
            radial-gradient(ellipse at 20% 10%, rgba(29, 78, 216, 0.15) 0%, transparent 40%),
            radial-gradient(ellipse at 80% 20%, rgba(139, 92, 246, 0.12) 0%, transparent 50%),
            radial-gradient(ellipse at 60% 80%, rgba(79, 70, 229, 0.08) 0%, transparent 60%)
          `
        }}
      />

      {/* Enhanced Twinkling Stars Layer */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        {/* Large Bright Stars */}
        {[...Array(25)].map((_, i) => (
          <div
            key={`star-large-${i}`}
            className="absolute rounded-full bg-white star-twinkle-slow"
            style={{
              width: `${3 + Math.random() * 4}px`,
              height: `${3 + Math.random() * 4}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 60}%`,
              opacity: 0.4 + Math.random() * 0.6,
              animationDelay: `${Math.random() * 4}s`,
              boxShadow: `0 0 ${6 + Math.random() * 12}px rgba(255, 255, 255, 0.8), 0 0 ${12 + Math.random() * 24}px rgba(168, 85, 247, 0.4)`
            }}
          />
        ))}
        
        {/* Medium Stars */}
        {[...Array(50)].map((_, i) => (
          <div
            key={`star-medium-${i}`}
            className="absolute rounded-full bg-blue-100 star-twinkle"
            style={{
              width: `${1.5 + Math.random() * 2}px`,
              height: `${1.5 + Math.random() * 2}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 70}%`,
              opacity: 0.3 + Math.random() * 0.4,
              animationDelay: `${Math.random() * 3}s`,
              boxShadow: `0 0 ${3 + Math.random() * 6}px rgba(147, 197, 253, 0.6)`
            }}
          />
        ))}
        
        {/* Small Twinkling Stars */}
        {[...Array(80)].map((_, i) => (
          <div
            key={`star-small-${i}`}
            className="absolute rounded-full bg-purple-100 star-twinkle-fast"
            style={{
              width: `${0.8 + Math.random() * 1.2}px`,
              height: `${0.8 + Math.random() * 1.2}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 80}%`,
              opacity: 0.2 + Math.random() * 0.3,
              animationDelay: `${Math.random() * 2}s`,
              boxShadow: `0 0 ${2 + Math.random() * 4}px rgba(196, 181, 253, 0.5)`
            }}
          />
        ))}

        {/* Shooting Stars */}
        {[...Array(3)].map((_, i) => (
          <div
            key={`shooting-star-${i}`}
            className="absolute w-1 h-1 bg-white rounded-full shooting-star"
            style={{
              left: `${Math.random() * 50}%`,
              top: `${Math.random() * 30}%`,
              animationDelay: `${Math.random() * 10 + 5}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
              boxShadow: `0 0 6px rgba(255, 255, 255, 0.8), -20px 0 30px rgba(168, 85, 247, 0.5)`
            }}
          />
        ))}
      </div>

      {/* Enhanced Nebula Glow Layers */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        {/* Primary Nebula */}
        <div 
          className="absolute w-[150%] h-[100%] top-0 -left-20 nebula-float"
          style={{
            background: `
              radial-gradient(ellipse 70% 50% at 25% 15%, 
                rgba(139, 92, 246, 0.15) 0%, 
                rgba(99, 102, 241, 0.08) 40%,
                rgba(168, 85, 247, 0.04) 70%,
                transparent 90%
              )
            `
          }}
        />
        
        {/* Secondary Nebula */}
        <div 
          className="absolute w-[120%] h-[80%] top-10 right-0 nebula-float-reverse"
          style={{
            background: `
              radial-gradient(ellipse 60% 40% at 75% 25%, 
                rgba(168, 85, 247, 0.12) 0%, 
                rgba(147, 51, 234, 0.06) 50%,
                rgba(79, 70, 229, 0.03) 80%,
                transparent 95%
              )
            `
          }}
        />
        
        {/* Tertiary Nebula */}
        <div 
          className="absolute w-[100%] h-[60%] bottom-10 left-0 nebula-float"
          style={{
            background: `
              radial-gradient(ellipse 50% 35% at 30% 70%, 
                rgba(79, 70, 229, 0.10) 0%, 
                rgba(59, 130, 246, 0.05) 60%,
                rgba(29, 78, 216, 0.02) 90%,
                transparent 100%
              )
            `,
            animationDuration: '50s'
          }}
        />

        {/* Additional atmospheric layers */}
        <div 
          className="absolute w-[80%] h-[40%] top-1/4 right-1/4"
          style={{
            background: `
              radial-gradient(ellipse 40% 25% at 60% 40%, 
                rgba(147, 51, 234, 0.08) 0%, 
                rgba(99, 102, 241, 0.04) 50%,
                transparent 80%
              )
            `,
            animation: 'nebulaFloat 35s ease-in-out infinite'
          }}
        />
      </div>

      {/* Enhanced Horizon Gradient */}
      <div 
        className="absolute bottom-0 left-0 w-full h-40"
        style={{
          background: `
            linear-gradient(0deg, 
              rgba(15, 20, 25, 0.98) 0%, 
              rgba(22, 33, 62, 0.8) 20%,
              rgba(26, 10, 46, 0.5) 50%,
              rgba(88, 28, 135, 0.1) 80%,
              transparent 100%
            )
          `
        }}
      />

      {/* Text readability overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/20" />


      {/* Main content - centered */}
      <div className="relative w-full max-w-screen-xl px-6 pt-20 z-10">
        <div className="flex flex-col items-center max-w-4xl mx-auto">
          {/* Heading - centered */}
          <div className="mb-6 text-center">
            <h1 className="font-bold text-5xl md:text-6xl lg:text-7xl text-white leading-[1.1] animate-fade-in">
              Your New <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-purple-400 animate-gradient">Passport</span> to <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-500 to-purple-400 animate-gradient">Opportunity</span>
            </h1>
          </div>

          {/* Description - centered */}
          <div className="mb-10 text-center max-w-2xl px-4 md:px-28">
            <p className="text-[#d0d5da] text-lg md:text-xl leading-7 animate-fade-up">
              Solve real company case studies.
              <br />
              Get instant AI feedback.
              <br />
              Prove it—show the world what you're made of.
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="max-w-md mx-auto mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-xl">
              <p className="text-red-300 text-center whitespace-pre-line">{error}</p>
              <button 
                onClick={clearError}
                className="text-red-400 hover:text-red-300 text-sm mt-2 block mx-auto"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Name Entry Section */}
          {!isSessionActive ? (
            <div className="flex flex-col items-center space-y-8 mb-12">
              <form onSubmit={handleNameSubmit} className="flex flex-col items-center space-y-4">
                <div className="max-w-md mx-auto bg-black/30 backdrop-blur-md p-6 rounded-2xl border border-purple-500/20">
                  <label htmlFor="userName" className="block text-white text-lg mb-4 text-center">
                    Enter your name
                  </label>
                  <input
                    id="userName"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full bg-white/5 border border-purple-500/20 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all duration-300 mb-4"
                    placeholder="Your name..."
                    required
                  />
                  <input
                    id="inviteCode"
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    className="w-full bg-white/5 border border-purple-500/20 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all duration-300 mb-4"
                    placeholder="Enter invite code"
                    required
                  />
                  <button
                    type="submit"
                    disabled={loading || isStreaming}
                    className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-8 py-3 rounded-full transform transition-all duration-300 hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Creating Session...' : isStreaming ? 'Preparing Experience...' : 'Create Session'}
                  </button>
                  
                  {/* Streaming Progress - Compact */}
                  {isStreaming && (
                    <div className="mt-4 space-y-3">
                      {/* Progress Bar */}
                      <div>
                        <div className="bg-gray-800/50 rounded-full h-2 mb-2">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${(streamingProgress.step / streamingProgress.totalSteps) * 100}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-gray-400">
                          <span>Step {streamingProgress.step} of {streamingProgress.totalSteps}</span>
                          <span>{Math.round((streamingProgress.step / streamingProgress.totalSteps) * 100)}% complete</span>
                        </div>
                      </div>

                      {/* Current Step - Compact */}
                      <div className="bg-white/5 rounded-lg p-3 border border-purple-500/20">
                        <div className="flex items-center space-x-3">
                          {streamingProgress.isComplete ? (
                            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          ) : (
                            <div className="flex space-x-1 flex-shrink-0">
                              {[0, 1, 2].map((i) => (
                                <div
                                  key={i}
                                  className="w-1 h-1 bg-purple-500 rounded-full animate-bounce"
                                  style={{ animationDelay: `${i * 0.2}s` }}
                                />
                              ))}
                            </div>
                          )}
                          
                          <div className="flex-1">
                            <p className="text-white text-sm font-medium">
                              {streamingProgress.message}
                            </p>
                            <div className="text-gray-300 text-xs mt-1">
                              {streamingProgress.step === 1 && "🔍 Verifying your credentials..."}
                              {streamingProgress.step === 2 && "👤 Looking up your profile..."}
                              {streamingProgress.step === 3 && "✅ Found your profile information..."}
                              {streamingProgress.step === 4 && "🏢 Analyzing company data..."}
                              {streamingProgress.step === 5 && "📝 Crafting personalized challenge..."}
                              {streamingProgress.step === 6 && "💡 Preparing sample answer..."}
                              {streamingProgress.step === 7 && "🚀 Finalizing session setup..."}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </form>
              
              {/* Waitlist CTA for visitors without invite code */}
              {!isPersonalInvite && (
                <div className="text-center">
                  <Button 
                    onClick={() => setShowWaitlistWidget(true)}
                    className="bg-gradient-to-r from-green-500 via-green-600 to-emerald-600 hover:from-green-600 hover:via-green-700 hover:to-emerald-700 text-white px-8 py-4 text-lg rounded-full whitespace-nowrap cursor-pointer shadow-lg shadow-green-500/20 transform transition-all duration-300 hover:scale-105"
                  >
                    {isReferralVisitor ? 'Accept Invite' : 'Prove Your Claims'}
                  </Button>
                  <p className="text-gray-400 mt-4 text-sm">
                    {isReferralVisitor 
                      ? 'Join the waitlist to redefine Professional Identity with Proof'
                      : 'Join the waitlist to redefine professional identity with validation.'
                    }
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Caselet Question Section */
            <div className="max-w-2xl mx-auto bg-black/30 backdrop-blur-md p-8 rounded-2xl border border-purple-500/20 mb-10 animate-fade-up">
              {/* Session Info Header */}
              <div className="mb-4">
                <p className="text-purple-300 text-sm">
                  Hi {userName}, here's your {isBetaTester ? 'personalized' : ''} question:
                </p>
                {sessionData && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    <Badge className="bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      🏢 {sessionData.company_name}
                    </Badge>
                    <Badge className="bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {sessionData.domain}
                    </Badge>
                    <Badge className="bg-green-500/20 text-green-300 border border-green-500/30">
                      {sessionData.department}
                    </Badge>
                    {isBetaTester && (
                      <Badge className="bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                        ✨ Beta Tester
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Question Display */}
              <p className="text-white text-lg mb-4 text-left">
                {sessionData?.demo_question || 'Loading question...'}
              </p>

              {/* Answer Input */}
              <textarea
                ref={textareaRef}
                className="w-full h-32 bg-white/5 border border-purple-500/20 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all duration-300 mb-4 resize-none"
                placeholder="Type your answer here..."
                maxLength={3000}
                onChange={(e) => setCharCount(e.target.value.length)}
              />

              {/* Character Count and Submit Button */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400 text-sm">{charCount}/3000 characters</span>
                <div>
                  <Button
                    onClick={handleGetFeedback}
                    disabled={loading || !textareaRef.current?.value?.trim()}
                    className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-8 py-3 rounded-full transform transition-all duration-300 hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Getting Feedback...' : 'Get Feedback'}
                  </Button>
                </div>
              </div>
              
              <div id="feedbackSection" className="hidden">
                  <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-semibold">Your Answer Score</span>
                    <Badge className="bg-purple-500 text-white px-3 py-1">85/100</Badge>
                    <ul className="text-gray-300 text-sm leading-relaxed space-y-2">
                      <li>• Could have explored alternative solutions</li>
                      <li>• Limited consideration of stakeholder impact</li>
                      <li>• Opportunity to quantify potential outcomes</li>
                    </ul>
                    <div className="mt-3">
                      <button className="text-blue-400 text-sm hover:text-blue-300 transition-colors">See More ›</button>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm">Great start! Your answer demonstrates strong decision-making skills. Try adding more specific metrics and outcomes to make it even stronger.</p>
                </div>
              </div>
            </div>
          )}

          {/* Waitlist CTA Section */}
          {isSessionActive && !showFullReport && (
            <div className="text-center mt-16">
              <Button 
                onClick={() => setShowWaitlistWidget(true)}
                className="bg-gradient-to-r from-green-500 via-green-600 to-emerald-600 hover:from-green-600 hover:via-green-700 hover:to-emerald-700 text-white px-8 py-4 text-lg rounded-full whitespace-nowrap cursor-pointer shadow-lg shadow-green-500/20 transform transition-all duration-300 hover:scale-105"
              >
                Join the Waitlist
              </Button>
              <p className="text-gray-400 mt-4 text-sm">
                Get early access to premium features and AI insights
              </p>
            </div>
          )}

        </div>
      </div>
      </section>

      {/* Feedback Modal - First popup */}
      <div id="feedbackModal" className="hidden fixed inset-0 bg-black/30 backdrop-blur-lg z-[9999] items-center justify-center p-4">
        <div className="bg-[#1a1d29] border border-gray-700/20 rounded-2xl p-6 max-w-lg w-full h-auto transform transition-all duration-300 scale-95 hover:scale-100 relative shadow-2xl">
          {/* Close button */}
          <button
            onClick={() => {
              const modal = document.getElementById('feedbackModal');
              if (modal) modal.classList.add('hidden');
            }}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            ✕
          </button>
          
          {/* Header */}
          <div className="mb-6 pr-8">
            <h3 className="text-2xl font-bold text-white mb-2">Your Performance Snapshot</h3>
          </div>
          
          {/* Score Section */}
          <div className="mb-6 flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center">
              <span className="text-2xl text-white">★</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-white mb-1">Score: 86/100</div>
            </div>
          </div>
          
          {/* Highlights Section */}
          <div className="mb-4">
            <div className="bg-[#252837] border border-gray-600/20 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <h4 className="text-white font-bold text-lg">Highlights</h4>
              </div>
              <div className="pr-2">
                <ul className="text-gray-300 text-sm leading-relaxed space-y-2">
                  <li>• Structured your response well</li>
                  <li>• Balanced business & tech factors</li>
                </ul>
                <div className="mt-3">
                  <button className="text-blue-400 text-sm hover:text-blue-300 transition-colors">See More ›</button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Areas of Improvement Section */}
          <div className="mb-6">
            <div className="bg-[#252837] border border-gray-600/20 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <h4 className="text-white font-bold text-lg">Areas to Improve</h4>
              </div>
              <div className="h-20 overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-gray-700/20 [&::-webkit-scrollbar-thumb]:bg-purple-500/30 [&::-webkit-scrollbar-thumb]:rounded-full">
                <ul className="text-gray-300 text-sm leading-relaxed space-y-2">
                  <li>• Missed discussing time tradeoffs</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Button - Centered */}
          <div className="flex justify-center">
            <Button
              className="w-auto bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white py-3 px-6 rounded-lg transform transition-all duration-300 hover:scale-105 text-sm font-bold"
              onClick={() => {
                const feedbackModal = document.getElementById('feedbackModal');
                const linkedinModal = document.getElementById('linkedinModal');
                if (feedbackModal) feedbackModal.classList.add('hidden');
                if (linkedinModal) linkedinModal.classList.remove('hidden');
                setShowFullReport(true);
              }}
            >
              View Full Report
            </Button>
          </div>
        </div>
      </div>

      {/* LinkedIn Post Modal - First popup */}
      <div id="linkedinModal" className="hidden fixed inset-0 bg-black/30 backdrop-blur-lg z-[9999]  items-center justify-center p-4">
        <div className="bg-gradient-to-b from-gray-900 to-black border border-purple-500/20 rounded-2xl p-6 max-w-md w-full transform transition-all duration-300 scale-95 hover:scale-100 relative shadow-2xl">
          {/* Close button */}
          <button
            onClick={() => {
              const modal = document.getElementById('linkedinModal');
              if (modal) modal.classList.add('hidden');
            }}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10"
          >
            ✕
          </button>
          
          {/* Header */}
          <div className="mb-6 pr-8">
            <h3 className="text-xl font-bold text-white">CREATE YOUR LINKEDIN POST</h3>
          </div>
          
          {/* Form Content */}
          <div className="space-y-4">
            {/* Question */}
            <div>
              <p className="text-gray-300 text-sm mb-3">What was your biggest insight from this feedback?</p>
              <textarea
                placeholder="OPTIONAL"
                className="w-full h-20 bg-white/5 border border-purple-500/20 rounded-xl p-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all duration-300 resize-none text-sm"
              />
            </div>
            
            {/* Feeling Selection */}
            <div>
              <p className="text-gray-300 text-sm mb-3">How do you feel about your result?</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="feeling" value="confident" className="text-purple-500 focus:ring-purple-500" />
                  <span className="text-white text-sm">CONFIDENT 😊</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="feeling" value="ready" className="text-purple-500 focus:ring-purple-500" />
                  <span className="text-white text-sm">READY 🚀</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="feeling" value="prepared" className="text-purple-500 focus:ring-purple-500" />
                  <span className="text-white text-sm">PREPARED 💪</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" name="feeling" value="other" className="text-purple-500 focus:ring-purple-500" />
                  <span className="text-white text-sm">OTHER 📝</span>
                </label>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex justify-center">
              <Button
                onClick={() => {
                  setShowLinkedInModal(false);
                  setShowDraftModal(true);
                }}
                className="w-auto bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white py-3 px-8 rounded-lg transform transition-all duration-300 hover:scale-105 text-sm font-bold"
              >
                Generate Draft
              </Button>
            </div>
            <div className="text-center">
              <button
                onClick={() => {
                  const modal = document.getElementById('linkedinModal');
                  if (modal) modal.classList.add('hidden');
                }}
                className="text-gray-400 hover:text-white transition-colors text-sm underline"
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* LinkedIn Post Modal */}
      {showLinkedInModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-purple-500/20 rounded-2xl p-6 w-full max-w-md relative">
            {/* Close button */}
            <button
              onClick={() => setShowLinkedInModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header */}
            <h2 className="text-xl font-bold text-white mb-6">CREATE YOUR LINKEDIN POST</h2>

            {/* Insight question */}
            <div className="mb-6">
              <p className="text-gray-300 mb-3">What was your biggest insight from this feedback?</p>
              <textarea
                value={insight}
                onChange={(e) => setInsight(e.target.value)}
                placeholder="OPTIONAL"
                className="w-full h-24 bg-gray-800/50 border border-purple-500/30 rounded-lg p-3 text-white placeholder-gray-500 resize-none focus:outline-none focus:border-purple-500/50 transition-colors"
              />
            </div>

            {/* Feeling selection */}
            <div className="mb-6">
              <p className="text-gray-300 mb-3">How do you feel about your result?</p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "confident", label: "CONFIDENT", emoji: "😊" },
                  { value: "ready", label: "READY", emoji: "🚀" },
                  { value: "prepared", label: "PREPARED", emoji: "💪" },
                  { value: "other", label: "OTHER", emoji: "📝" }
                ].map((option) => (
                  <label key={option.value} className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="feeling"
                      value={option.value}
                      checked={selectedFeeling === option.value}
                      onChange={(e) => setSelectedFeeling(e.target.value)}
                      className="sr-only"
                    />
                    <div className={`flex items-center space-x-2 p-2 rounded-lg border transition-colors ${
                      selectedFeeling === option.value 
                        ? 'border-purple-500 bg-purple-500/20' 
                        : 'border-gray-600 hover:border-purple-500/50'
                    }`}>
                      <span className="text-lg">{option.emoji}</span>
                      <span className="text-sm text-gray-300">{option.label}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-3">
              <button
                onClick={() => setShowLinkedInModal(false)}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-3 rounded-lg font-medium transition-all duration-200"
              >
                GENERATE DRAFT
              </button>
              <button
                onClick={() => setShowLinkedInModal(false)}
                className="w-full text-gray-400 hover:text-white transition-colors"
              >
                SKIP
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Draft Ready Modal */}
      {showDraftModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-lg z-[9999] flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-gray-900 to-black border border-purple-500/20 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto transform transition-all duration-300 scale-95 hover:scale-100 relative shadow-2xl">
            {/* Close button */}
            <button
              onClick={() => setShowDraftModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10"
            >
              ✕
            </button>
            
            {/* Header */}
            <div className="mb-6 pr-8">
              <h3 className="text-xl font-bold text-white text-center">YOUR DRAFT IS READY</h3>
            </div>
            
            {/* Draft Content */}
            <div className="mb-6">
              <div className="bg-white/5 border border-purple-500/20 rounded-xl p-6 min-h-[200px]">
                <p className="text-gray-300 text-base leading-relaxed">
                  Reflecting on recent feedback, my biggest insight was [User's insight]. This result makes me feel {selectedFeeling.toLowerCase() || 'confident'} about my abilities and I'm excited about applying this learning to future projects. #Growth #Feedback #ProfessionalDevelopment
                </p>
              </div>
            </div>
            
            {/* Share Button */}
            <div className="text-center">
              <button className="flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white px-8 py-3 rounded-full transform transition-all duration-300 hover:scale-105 text-sm font-bold uppercase tracking-wide mx-auto">
                <span>SHARE YOUR WIN ON</span>
                <svg className="w-5 h-5 ml-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Waitlist Modal */}
      {showWaitlistModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-purple-500/20 rounded-2xl p-8 w-full max-w-md relative">
            {/* Close button */}
            <button
              onClick={() => setShowWaitlistModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header */}
            <h2 className="text-2xl font-bold text-white mb-8 text-center">Join the Waitlist</h2>

            {/* LaunchList Form */}
            <form 
              className="launchlist-form space-y-6" 
              action="https://getlaunchlist.com/s/xfJAvJ" 
              method="POST"
              onSubmit={handleWaitlistSubmit}
            >
              {/* Name field */}
              <div>
                <input
                  name="name"
                  type="text"
                  placeholder="Enter your name"
                  required
                  className="w-full bg-gray-800/50 border border-purple-500/30 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-colors"
                />
              </div>

              {/* Email field */}
              <div>
                <input
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  required
                  className="w-full bg-gray-800/50 border border-purple-500/30 rounded-lg p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-colors"
                />
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-4 rounded-lg font-medium text-lg transition-all duration-200"
              >
                Sign Up
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 to-black border border-purple-500/20 rounded-2xl w-full max-w-4xl h-[80vh] relative">
            {/* Close button */}
            <button
              onClick={() => setShowLeaderboard(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors z-10"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Header */}
            <div className="p-6 pb-0">
              <h2 className="text-2xl font-bold text-white text-center">Welcome to the Waitlist!</h2>
              <p className="text-gray-300 text-center mt-2">See where you stand on the leaderboard</p>
            </div>

            {/* Leaderboard Iframe */}
            <div className="p-6 h-full">
              <iframe 
                scrolling="yes" 
                src="https://getlaunchlist.com/w/e/xfJAvJ/leaderboard" 
                style={{
                  width: '100%', 
                  display: 'block', 
                  border: 'none', 
                  height: 'calc(100% - 100px)',
                  borderRadius: '12px'
                }}
                title="Waitlist Leaderboard"
              />
            </div>
          </div>
        </div>
      )}

      {/* LaunchList Widget Section - Shows when user clicks Join Waitlist */}
      {showWaitlistWidget && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="relative">
            <button 
              onClick={() => setShowWaitlistWidget(false)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 text-lg font-bold"
            >
              ✕ Close
            </button>
            <div className="launchlist-widget" data-key-id="xfJAvJ" data-height="180px"></div>
          </div>
        </div>
      )}
    </>
  );
};