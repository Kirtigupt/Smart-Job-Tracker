import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const InterviewFeedback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { evaluation, role, timeElapsed, emotionStats } = location.state || {};

  if (!evaluation) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center text-white">
        <h2 className="text-2xl font-bold mb-4">No evaluation data found.</h2>
        <button onClick={() => navigate('/interview-prep')} className="px-6 py-3 bg-purple-600 rounded-xl font-bold">Back to Dashboard</button>
      </div>
    );
  }

  const formatTime = (seconds) => {
    if (!seconds) return "00:00";
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getScoreColor = (score) => {
    if (score >= 90) return "text-emerald-400";
    if (score >= 75) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBg = (score) => {
    if (score >= 90) return "bg-emerald-500/20 border-emerald-500/30";
    if (score >= 75) return "bg-yellow-500/20 border-yellow-500/30";
    return "bg-red-500/20 border-red-500/30";
  };

  const getRecommendationStyle = (rec) => {
    if (rec === "Strong Hire") return "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(52,211,153,0.3)]";
    if (rec === "Hire") return "bg-blue-500/20 text-blue-400 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]";
    return "bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]";
  };

  return (
    <div className="w-full font-sans text-white pb-12 pt-6">
      <main className="max-w-5xl mx-auto p-6 animate-fade-in-up">
        
        {/* Header Section */}
        <header className="mb-10 text-center space-y-4 relative">
          <div className="inline-block px-4 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-purple-400 text-sm font-semibold tracking-wide mb-2 shadow-inner">
            INTERVIEW COMPLETED
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
            Your Performance Report
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-6">
            Role: <span className="text-slate-200 font-semibold">{role || "Candidate"}</span> • Time: <span className="text-slate-200 font-semibold">{formatTime(timeElapsed)}</span>
          </p>
          
          {evaluation.hiringRecommendation && (
            <div className={`inline-flex items-center gap-2 px-6 py-2 rounded-full border-2 font-bold text-lg uppercase tracking-wider ${getRecommendationStyle(evaluation.hiringRecommendation)}`}>
              {evaluation.hiringRecommendation === "Strong Hire" && <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>}
              {evaluation.hiringRecommendation === "Needs Improvement" && <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" x2="12" y1="9" y2="13"></line><line x1="12" x2="12.01" y1="17" y2="17"></line></svg>}
              {evaluation.hiringRecommendation}
            </div>
          )}
        </header>

        {/* Top Scores Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-10">
          <ScoreCard title="Overall Score" score={evaluation.overallScore} isMain />
          <ScoreCard title="Technical" score={evaluation.technicalScore} />
          <ScoreCard title="Communication" score={evaluation.communicationScore} />
          <ScoreCard title="Confidence" score={evaluation.confidenceScore} />
        </div>

        {/* Summary Card */}
        <div className="bg-slate-800/60 backdrop-blur-md border border-slate-700/50 p-8 rounded-3xl shadow-xl mb-10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg>
            AI Performance Summary
          </h2>
          <p className="text-lg leading-relaxed text-slate-300">
            {evaluation.summary}
          </p>
        </div>

        {/* Behavioral Analysis (Webcam Data) */}
        {emotionStats && (
          <div className="bg-slate-800/60 border border-slate-700/50 p-8 rounded-3xl shadow-xl mb-10">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-400"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              Behavioral Analysis (Webcam Tracking)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Focus & Eye Contact</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-extrabold text-blue-400">{emotionStats.focusLevel}%</span>
                </div>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Positivity / Smile Rate</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-extrabold text-emerald-400">{emotionStats.smileFrequency}%</span>
                </div>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Micro-Nervousness</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-extrabold text-red-400">{emotionStats.nervousness}%</span>
                </div>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Avg Visual Confidence</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-extrabold text-purple-400">{emotionStats.avgConfidence}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <ListCard 
            title="Core Strengths" 
            items={evaluation.strengths} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400 mt-1"><polyline points="20 6 9 17 4 12"></polyline></svg>}
            bgClass="bg-emerald-500/5 border-emerald-500/20"
            titleColor="text-emerald-400"
          />
          <ListCard 
            title="Areas for Improvement" 
            items={evaluation.weaknesses} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-400 mt-1"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>}
            bgClass="bg-yellow-500/5 border-yellow-500/20"
            titleColor="text-yellow-400"
          />
        </div>

        {/* Missing Concepts */}
        {evaluation.missingConcepts && evaluation.missingConcepts.length > 0 && (
          <div className="bg-slate-800/40 border border-slate-700/50 p-8 rounded-3xl mb-10">
            <h2 className="text-xl font-bold mb-6 text-slate-200">Missing Concepts to Review</h2>
            <div className="flex flex-wrap gap-3">
              {evaluation.missingConcepts.map((concept, idx) => (
                <span key={idx} className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-300 text-sm font-medium">
                  {concept}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Per-Question Analysis */}
        {evaluation.questionAnalysis && evaluation.questionAnalysis.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-slate-200 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              Per-Question Analysis
            </h2>
            <div className="space-y-4">
              {evaluation.questionAnalysis.map((qa, idx) => (
                <div key={idx} className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl">
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <h3 className="font-semibold text-lg text-slate-200 flex-1">Q: {qa.question}</h3>
                    <span className={`px-3 py-1 rounded-lg text-sm font-bold border ${qa.score >= 80 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : qa.score >= 50 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                      Score: {qa.score}/100
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-slate-400 mb-1">Your Answer:</p>
                    <p className="text-slate-300 italic bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">"{qa.providedAnswer}"</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400 mb-1">AI Feedback:</p>
                    <p className={`text-sm ${qa.score >= 80 ? 'text-emerald-300' : qa.score >= 50 ? 'text-yellow-300' : 'text-red-300'}`}>{qa.feedback}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ideal Answer Section */}
        <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-8 rounded-3xl mb-12 shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-indigo-300 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            The Ideal AI Answer Format
          </h2>
          <p className="text-slate-300 leading-relaxed italic border-l-4 border-indigo-500/50 pl-4 py-1">
            "{evaluation.idealAnswer}"
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex justify-center gap-6">
          <button
            onClick={() => navigate('/interview-prep')}
            className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-2xl font-bold text-white transition-all shadow-lg"
          >
            Dashboard
          </button>
          <button
            onClick={() => navigate('/interview-session', { state: { questionsData: null, role } })}
            className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-2xl font-bold text-white transition-all shadow-xl shadow-purple-500/30 flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
            Try Again
          </button>
        </div>

      </main>
    </div>
  );
};

const ScoreCard = ({ title, score, isMain }) => {
  const getScoreColor = (score) => {
    if (score >= 90) return "text-emerald-400";
    if (score >= 75) return "text-yellow-400";
    return "text-red-400";
  };
  
  const getScoreBg = (score) => {
    if (score >= 90) return "bg-emerald-500/10 border-emerald-500/30";
    if (score >= 75) return "bg-yellow-500/10 border-yellow-500/30";
    return "bg-red-500/10 border-red-500/30";
  };

  return (
    <div className={`flex flex-col items-center justify-center p-6 rounded-3xl border ${isMain ? 'bg-slate-800 border-slate-600 shadow-xl scale-105' : 'bg-slate-800/40 border-slate-700/50'} transition-all hover:scale-[1.02]`}>
      <h3 className={`text-sm font-semibold text-slate-400 mb-4 text-center ${isMain ? 'text-slate-300' : ''}`}>{title}</h3>
      <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full border-[6px] flex items-center justify-center ${getScoreBg(score)} shadow-inner relative`}>
        <span className={`text-2xl md:text-3xl font-extrabold ${getScoreColor(score)}`}>{score}</span>
        <span className="text-xs text-slate-500 absolute bottom-2">%</span>
      </div>
    </div>
  );
};

const ListCard = ({ title, items, icon, bgClass, titleColor }) => {
  if (!items || items.length === 0) return null;
  return (
    <div className={`p-8 rounded-3xl border ${bgClass}`}>
      <h3 className={`text-xl font-bold mb-6 ${titleColor}`}>{title}</h3>
      <ul className="space-y-4">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-3">
            <div className="shrink-0">{icon}</div>
            <p className="text-slate-300 leading-relaxed">{item}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default InterviewFeedback;
