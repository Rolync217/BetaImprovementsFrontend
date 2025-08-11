import React, { useState } from 'react';
import { StreamingProgress as ProgressType } from '../hooks/useStreamingSession';
import { module2Api } from '../services/module2Api';

interface StreamingProgressProps {
  progress: ProgressType;
  userName: string;
  onComplete: () => void;
  onSubmitAnswer?: (answer: string) => Promise<void>;
  onFeedbackComplete?: (feedbackData: any) => void;
  feedbackLoading?: boolean;
}

const StreamingProgress: React.FC<StreamingProgressProps> = ({ 
  progress, 
  userName,
  onComplete,
  onSubmitAnswer,
  onFeedbackComplete,
  feedbackLoading = false
}) => {
  const [answer, setAnswer] = useState('');
  const [charCount, setCharCount] = useState(0);
  
  const progressPercentage = (progress.step / progress.totalSteps) * 100;

  // Remove auto-complete - user should control when to proceed
  // React.useEffect(() => {
  //   if (progress.isComplete) {
  //     setTimeout(onComplete, 1000);
  //   }
  // }, [progress.isComplete, onComplete]);

  const handleAnswerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setAnswer(value);
    setCharCount(value.length);
  };

  // Removed complex feedback streaming - will be handled in FullReportPage

  return (
    <section className="relative w-full min-h-screen bg-black flex items-center justify-center overflow-hidden">
      {/* Same background as HeroSection */}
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

      {/* Twinkling Stars */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={`star-${i}`}
            className="absolute rounded-full bg-white"
            style={{
              width: `${1 + Math.random() * 2}px`,
              height: `${1 + Math.random() * 2}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: 0.3 + Math.random() * 0.4,
              animation: `twinkle ${2 + Math.random() * 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Hi {userName}! 
          </h1>
          <h2 className="text-xl md:text-2xl text-gray-300">
            We're creating your personalized interview experience
          </h2>
        </div>

        {/* Error Display */}
        {progress.error && (
          <div className="mb-8 p-4 bg-red-900/20 border border-red-500/30 rounded-xl">
            <p className="text-red-300 text-center">{progress.error}</p>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="bg-gray-800/50 rounded-full h-3 mb-4">
            <div 
              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-3 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          
          {/* Step indicators */}
          <div className="flex justify-between text-xs text-gray-400 mb-4">
            <span>Step {progress.step} of {progress.totalSteps}</span>
            <span>{Math.round(progressPercentage)}% complete</span>
          </div>
        </div>

        {/* Current Step */}
        <div className="bg-black/30 backdrop-blur-md p-6 rounded-2xl border border-purple-500/20 mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            {/* Animated loading dots */}
            {!progress.isComplete && !progress.error && (
              <div className="flex space-x-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            )}
            
            {/* Completion checkmark */}
            {progress.isComplete && (
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>
          
          {/* Progress message */}
          <p className="text-white text-lg font-medium mb-2">
            {progress.message}
          </p>
          
          {/* Real-time question display */}
          {progress.currentQuestion && (
            <div className="mt-6 p-4 bg-white/5 rounded-lg border border-purple-500/20">
              <p className="text-gray-300 text-sm mb-2">Your Question:</p>
              <p className="text-white text-base leading-relaxed mb-4">
                {progress.currentQuestion}
                {!progress.isComplete && (
                  <span className="inline-block w-2 h-5 bg-purple-500 ml-1 animate-pulse" />
                )}
              </p>
              
              {/* Answer input appears after question is complete */}
              {progress.isComplete && (
                <div className="mt-6">
                  <label className="text-gray-300 text-sm mb-2 block">Your Answer:</label>
                  <textarea
                    value={answer}
                    onChange={handleAnswerChange}
                    className="w-full h-32 bg-white/5 border border-purple-500/20 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-all duration-300 resize-none"
                    placeholder="Type your answer here..."
                    maxLength={3000}
                  />
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-gray-400 text-sm">{charCount}/3000 characters</span>
                    <div className="space-x-3">
                      {onSubmitAnswer && (
                        <button
                          onClick={() => onSubmitAnswer(answer.trim())}
                          disabled={!answer.trim() || feedbackLoading}
                          className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:from-gray-500 disabled:to-gray-600 text-white px-8 py-3 rounded-full transform transition-all duration-300 hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
                        >
                          {feedbackLoading ? 'Getting Feedback...' : 'Get Feedback'}
                        </button>
                      )}
                      <button
                        onClick={onComplete}
                        className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-3 rounded-full transform transition-all duration-300 hover:scale-105"
                      >
                        Switch to Full UI
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Progress Steps */}
        <div className="flex justify-center space-x-4">
          {Array.from({ length: progress.totalSteps }, (_, index) => (
            <div
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index < progress.step 
                  ? 'bg-purple-500 scale-110' 
                  : index === progress.step
                  ? 'bg-purple-400 scale-110 animate-pulse'
                  : 'bg-gray-600'
              }`}
            />
          ))}
        </div>

        {/* Skip option (after 5 seconds) */}
        {!progress.isComplete && !progress.error && (
          <div className="mt-8">
            <button
              onClick={onComplete}
              className="text-gray-400 hover:text-gray-300 text-sm underline transition-colors"
            >
              Skip to question (for testing)
            </button>
          </div>
        )}
      </div>

    </section>
  );
};

export default StreamingProgress;