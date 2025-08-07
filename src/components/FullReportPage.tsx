import React, { useEffect } from 'react';
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import * as echarts from 'echarts';
import type { FeedbackData, SessionData } from "../types/module2";

interface FullReportPageProps {
  onClose?: () => void;
  feedbackData: FeedbackData | null;
  sessionData: SessionData | null;
  generateLinkedInPost: (insights: string, feeling: string) => Promise<string | null>;
  loading: boolean;
  isSharedSession?: boolean;
}

const FullReportPage: React.FC<FullReportPageProps> = ({ 
  onClose, 
  feedbackData, 
  sessionData,
  generateLinkedInPost,
  loading,
  isSharedSession = false,
}) => {

  // UI State
  const [showLinkedInModal, setShowLinkedInModal] = React.useState(false);
  const [selectedFeeling, setSelectedFeeling] = React.useState("");
  const [insight, setInsight] = React.useState("");
  const [showDraftModal, setShowDraftModal] = React.useState(false);
  const [copySuccess, setCopySuccess] = React.useState(false);
  const [buttonHidden, setButtonHidden] = React.useState(false);
  const [draftContent, setDraftContent] = React.useState("");
  // const [showWaitlistModal, setShowWaitlistModal] = React.useState(false);
  const [showLeaderboard, setShowLeaderboard] = React.useState(false);

  // Computed values from API data, safely parsed
  const keyMetrics = feedbackData?.["Key Metrics"];
  const overallScore = keyMetrics?.Overall ?? 0;
  
  const chartData = keyMetrics 
    ? Object.entries(keyMetrics).map(([name, value]) => ({ name, value: value || 0 }))
    : [];

  const highlights = feedbackData?.Highlights ? Object.entries(feedbackData.Highlights) : [];
  const improvements = feedbackData?.["Areas for Improvement"] ? Object.entries(feedbackData["Areas for Improvement"]) : [];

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

  // Handle Share Your Win functionality
  const handleShareYourWin = async () => {
    try {
      // Generate shared URL with session_id and shared=true parameters
      const baseUrl = window.location.origin + window.location.pathname;
      const sessionId = sessionData?.session_id || 'demo-session';
      const sharedUrl = `${baseUrl}?session_id=${sessionId}&shared=true`;
      
      // Copy to clipboard
      await navigator.clipboard.writeText(sharedUrl);
      setCopySuccess(true);
      
      // Show success message for 2 seconds, then open LinkedIn post modal
      setTimeout(() => {
        setCopySuccess(false);
        setShowLinkedInModal(true);
      }, 2000);
      
    } catch (err) {
      console.error('Failed to copy shared URL: ', err);
      // Fallback: still open LinkedIn post modal
      setShowLinkedInModal(true);
    }
  };

  // Generate LinkedIn post using the passed-in function
  const handleGenerateLinkedInPost = async () => {
    if (!selectedFeeling.trim()) {
      // You can add an error state here to inform the user
      console.error("Feeling is required to generate a post.");
      return;
    }

    try {
      const post = await generateLinkedInPost(insight, selectedFeeling);
      if (post) {
        // Add shared URL to the post content
        const sessionId = sessionData?.session_id || 'demo-session';
        const sharedUrl = `${window.location.origin}${window.location.pathname}?session_id=${sessionId}&shared=true`;
        const enhancedPost = `${post}\n\nCheck my full report card: ${sharedUrl}`;
        
        setDraftContent(enhancedPost);
        setShowLinkedInModal(false);
        setShowDraftModal(true);
      }
    } catch (error) {
      console.error('Failed to generate LinkedIn post:', error);
    }
  };

  const handleLinkedInShare = async () => {
    try {
      // Copy to clipboard
      await navigator.clipboard.writeText(draftContent);
      setCopySuccess(true);
      
      // Show success message for 2 seconds, then open LinkedIn
      setTimeout(() => {
        window.open('https://www.linkedin.com/feed/', '_blank');
        // Hide the button after LinkedIn opens
        setButtonHidden(true);
        // Hide success message after LinkedIn opens
        setTimeout(() => setCopySuccess(false), 1000);
      }, 2000);
      
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback: still open LinkedIn after a brief delay
      window.open('https://www.linkedin.com/feed/', '_blank');
      setButtonHidden(true);
    }
  };

  useEffect(() => {
    const chartDom = document.getElementById('metricsChart');
    if (chartDom) {
      const myChart = echarts.init(chartDom);
      const option = {
        animation: false,
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          },
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          borderColor: '#a855f7',
          textStyle: {
            color: '#fff'
          }
        },
        grid: {
          top: '3%',
          left: '3%',
          right: '4%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: {
          type: 'value',
          max: 100,
          axisLabel: {
            color: '#9ca3af'
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        },
        yAxis: {
          type: 'category',
          data: chartData.map(item => item.name),
          axisLabel: {
            color: '#9ca3af'
          }
        },
        series: [
          {
            name: 'Score',
            type: 'bar',
            data: chartData.map(item => ({
              value: item.value,
                itemStyle: {
                  color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                    { offset: 0, color: '#4c1d95' },
                    { offset: 1, color: '#a855f7' }
                  ])
                }
            })),
            label: {
              show: true,
              position: 'right',
              color: '#fff',
              formatter: '{c}%'
            },
            barWidth: '40%',
            emphasis: {
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                  { offset: 0, color: '#6d28d9' },
                  { offset: 1, color: '#c084fc' }
                ])
              }
            }
          }
        ]
      };
      
      myChart.setOption(option);
      
      const handleResize = () => {
        myChart.resize();
      };
      
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        myChart.dispose();
      };
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1F] text-white font-sans">
      {/* Main Content */}
      <div className="container mx-auto px-6 pt-32 pb-32 max-w-4xl">
        <Card className="bg-black/30 backdrop-blur-sm border border-purple-500/20 p-8">
          <div className="space-y-12">
            {/* Header Section with CTA */}
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </div>
                <div>
                  <h1 className="text-5xl font-bold text-white mb-2">
                Overall Score: <span className="text-purple-300">{overallScore}%</span>
                  </h1>
                </div>
              </div>
              {isSharedSession ? (
                <div className="flex flex-col items-end space-y-2">
                  <Button 
                    onClick={() => setShowWaitlistModal(true)}
                    className="bg-gradient-to-r from-green-500 via-green-600 to-emerald-600 hover:from-green-600 hover:via-green-700 hover:to-emerald-700 text-white px-6 py-3 text-lg rounded-full whitespace-nowrap cursor-pointer shadow-lg shadow-green-500/20 transform transition-all duration-300 hover:scale-105"
                  >
                    Join The Waitlist
                  </Button>
                  <p className="text-gray-400 text-sm">Get your own report</p>
                </div>
              ) : (
                <div className="flex flex-col items-end space-y-2">
              {!buttonHidden && (
                <Button 
                      onClick={handleShareYourWin}
                  className="bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white px-4 py-2 text-sm rounded-full whitespace-nowrap cursor-pointer shadow-lg shadow-purple-500/20 transform transition-all duration-300 hover:scale-105"
                >
                  <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  Share Your Win
                </Button>
                  )}
                  {copySuccess && (
                    <div className="text-green-400 text-xs bg-green-900/20 border border-green-500/30 rounded-lg p-2 mt-2">
                      <div className="flex items-center space-x-1">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                        </svg>
                        <span>Share link copied! Creating post...</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Key Metrics Grid */}
            <div>
              <h2 className="text-2xl font-bold text-gray-200 mb-8">Key Metrics</h2>
              <div className="w-full h-[300px]" id="metricsChart"></div>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent"></div>

            {/* Highlights Section */}
            <div>
              <h2 className="text-3xl font-bold text-purple-300 mb-8">HIGHLIGHTS</h2>
              <div className="space-y-6">
                {highlights.map(([key, value], index) => (
                  <div key={index}>
                  <h3 className="text-xl font-bold text-white mb-3">
                      <span className="text-purple-300">•</span> {key}:
                  </h3>
                  <p className="text-gray-300 leading-relaxed pl-6">
                      {value}
                  </p>
                </div>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent"></div>

            {/* Areas of Improvement Section */}
            <div>
              <h2 className="text-3xl font-bold text-purple-300 mb-8">AREAS OF IMPROVEMENT</h2>
              <div className="space-y-6">
                {improvements.map(([key, value], index) => (
                  <div key={index}>
                <h3 className="text-xl font-bold text-white mb-3">
                      <span className="text-purple-300">•</span> {key}:
                </h3>
                <p className="text-gray-300 leading-relaxed pl-6">
                      {value}
                </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Bottom CTA */}
      <div className="text-center mt-20">
        {isSharedSession ? (
          <>
            <Button 
              onClick={() => {
                window.location.href = "https://getlaunchlist.com/s/xfJAvJ";
  }}
            
              className="bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white px-12 py-6 text-xl rounded-full whitespace-nowrap cursor-pointer shadow-lg shadow-purple-500/20 transform transition-all duration-300 hover:scale-105"
            >
              {/*               onClick={() => setShowWaitlistModal(true)} */}
              Join Waitlist
            </Button>
            <p className="text-gray-400 mt-6 text-lg mb-16">
              Want detailed feedback like this for your interviews?
            </p>
          </>
        ) : (
          <>
            <Button 
              onClick={() => {
                window.location.href = "https://getlaunchlist.com/s/xfJAvJ";
  }}
              className="bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white px-12 py-6 text-xl rounded-full whitespace-nowrap cursor-pointer shadow-lg shadow-purple-500/20 transform transition-all duration-300 hover:scale-105"
            >
            {/*               onClick={() => setShowWaitlistModal(true)} */}
              Join the Waitlist
        </Button>
        <p className="text-gray-400 mt-6 text-lg mb-16">
              Get early access to our premium features and detailed AI feedback
        </p>
          </>
        )}
      </div>

      {/* LinkedIn Post Modal - First popup */}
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
                onClick={handleGenerateLinkedInPost}
                disabled={loading || !selectedFeeling}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-500 disabled:to-gray-600 text-white py-3 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed"
              >
                {loading ? 'GENERATING...' : 'GENERATE DRAFT'}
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
              <textarea
                value={draftContent}
                onChange={(e) => setDraftContent(e.target.value)}
                className="w-full bg-white/5 border border-purple-500/20 rounded-xl p-6 min-h-[200px] text-gray-300 text-base leading-relaxed resize-none focus:outline-none focus:border-purple-500/50 transition-colors"
                placeholder="Edit your LinkedIn post draft..."
              />
            </div>
            
            {/* Share Button */}
            <div className="text-center">
              {copySuccess && (
                <div className="mb-4 text-green-400 text-lg font-semibold animate-fade-in bg-green-900/20 border border-green-500/30 rounded-lg p-4">
                  <div className="flex items-center justify-center space-x-2">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                    <span>Post content copied to clipboard!</span>
                  </div>
                  <p className="text-sm mt-2 text-green-300">LinkedIn will open shortly. Just paste (Ctrl+V) when ready!</p>
                </div>
              )}
              {!copySuccess && (
                <button 
                  onClick={handleLinkedInShare}
                  className="flex items-center justify-center space-x-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white px-8 py-3 rounded-full transform transition-all duration-300 hover:scale-105 text-sm font-bold uppercase tracking-wide mx-auto"
                >
                  <span>SHARE YOUR WIN ON</span>
                  <svg className="w-5 h-5 ml-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </button>
              )}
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

    </div>
  );
};

export default FullReportPage;
