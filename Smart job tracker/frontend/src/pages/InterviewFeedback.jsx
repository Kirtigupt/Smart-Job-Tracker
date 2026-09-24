import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

const InterviewFeedback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { evaluation, role, timeElapsed, emotionStats } = location.state || {};
  
  const [saveStatus, setSaveStatus] = useState('pending'); // 'pending', 'saving', 'saved', 'error'
  const hasSavedRef = useRef(false);

  useEffect(() => {
    const saveResults = async () => {
      if (!evaluation || hasSavedRef.current) return;
      hasSavedRef.current = true;
      setSaveStatus('saving');
      
      try {
        await api.post('/interview/save', {
          role,
          overallScore: evaluation.overallScore,
          technicalScore: evaluation.technicalScore,
          communicationScore: evaluation.communicationScore,
          confidenceScore: evaluation.confidenceScore,
          strengths: evaluation.strengths,
          weaknesses: evaluation.weaknesses,
          weakTopics: evaluation.weakTopics,
          feedback: evaluation.summary
        });
        setSaveStatus('saved');
      } catch (error) {
        console.error("Failed to save interview result:", error);
        setSaveStatus('error');
      }
    };

    saveResults();
  }, [evaluation, role]);

  if (!evaluation) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center text-white font-sans bg-slate-950">
        <h2 className="text-2xl font-bold mb-4 text-slate-300">No evaluation data found.</h2>
        <button onClick={() => navigate('/interview-prep')} className="px-6 py-3 bg-emerald-600 rounded-xl font-bold hover:bg-emerald-500 transition-colors">Back to Dashboard</button>
      </div>
    );
  }

  const formatTime = (seconds) => {
    if (!seconds) return "00:00";
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const getRecommendationStyle = (rec) => {
    if (rec === "Strong Hire") return "bg-emerald-500/10 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
    if (rec === "Hire") return "bg-cyan-500/10 text-cyan-400 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]";
    return "bg-red-500/10 text-red-400 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]";
  };

  return (
    <div className="w-full font-sans text-white pb-12 pt-6">
      <main className="max-w-5xl mx-auto p-6 animate-fade-in-up">
        
        {/* Save Status Banner */}
        {saveStatus === 'saved' && (
          <div className="mb-6 flex items-center justify-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 py-2 px-4 rounded-xl border border-emerald-500/20 max-w-fit mx-auto">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
            Results saved to Performance Dashboard
          </div>
        )}

        {/* Header Section */}
        <header className="mb-10 text-center space-y-4 relative">
          <div className="inline-block px-4 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-emerald-400 text-sm font-semibold tracking-wide mb-2 shadow-inner">
            INTERVIEW COMPLETED
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white">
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
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-8 rounded-3xl shadow-xl mb-10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg>
            AI Performance Summary
          </h2>
          <p className="text-lg leading-relaxed text-slate-300">
            {evaluation.summary}
          </p>
        </div>

        {/* Data Sourcing Analytics */}
        <div className="bg-slate-900/60 border border-slate-700/50 p-8 rounded-3xl shadow-xl mb-10">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-200">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-400"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
            True Attribution Sourcing
          </h2>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-full md:w-1/2">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-bold text-emerald-400">Directly Company-Attributed</span>
                <span className="text-sm font-bold text-slate-300">{location.state?.companyAttributedCount || 0}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-bold text-blue-400">Generic Curated Datasets</span>
                <span className="text-sm font-bold text-slate-300">{location.state?.genericCuratedCount || 0}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-bold text-purple-400">AI Personalization (Resume / Gaps)</span>
                <span className="text-sm font-bold text-slate-300">{location.state?.aiQuestionCount || 0}</span>
              </div>
              
              {(() => {
                const total = (location.state?.companyAttributedCount || 0) + (location.state?.genericCuratedCount || 0) + (location.state?.aiQuestionCount || 1);
                const w1 = ((location.state?.companyAttributedCount || 0) / total) * 100;
                const w2 = ((location.state?.genericCuratedCount || 0) / total) * 100;
                const w3 = ((location.state?.aiQuestionCount || 0) / total) * 100;
                return (
                  <div className="w-full bg-slate-800 rounded-full h-3 mt-4 overflow-hidden flex">
                    <div className="bg-emerald-500 h-3 transition-all duration-500" style={{ width: `${w1}%` }}></div>
                    <div className="bg-blue-500 h-3 transition-all duration-500" style={{ width: `${w2}%` }}></div>
                    <div className="bg-purple-500 h-3 transition-all duration-500" style={{ width: `${w3}%` }}></div>
                  </div>
                );
              })()}
            </div>
            <div className="w-full md:w-1/2 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 text-sm text-slate-400 leading-relaxed">
              This interview relies on our strict <strong>3-Tier Priority System</strong>. Questions are explicitly matched to the company only when there is documented evidence. We fall back to generic rigorous prep questions or AI personalization only when specific company data is exhausted.
            </div>
          </div>
        </div>

        {/* Behavioral Analysis (Webcam Data) */}
        {emotionStats && (
          <div className="bg-slate-900/60 border border-slate-700/50 p-8 rounded-3xl shadow-xl mb-10">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              Behavioral Analysis (Webcam Tracking)
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Focus & Eye Contact</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-cyan-400">{emotionStats.focusLevel}%</span>
                </div>
              </div>
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Positivity / Smile Rate</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-emerald-400">{emotionStats.smileFrequency}%</span>
                </div>
              </div>
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Micro-Nervousness</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-red-400">{emotionStats.nervousness}%</span>
                </div>
              </div>
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/50">
                <p className="text-xs text-slate-400 font-bold uppercase mb-2">Avg Visual Confidence</p>
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-black text-emerald-400">{emotionStats.avgConfidence}%</span>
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
            bgClass="bg-slate-900/60 border border-slate-700/50 shadow-xl"
            titleColor="text-emerald-400"
          />
          <ListCard 
            title="Areas for Improvement" 
            items={evaluation.weaknesses} 
            icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-400 mt-1"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>}
            bgClass="bg-slate-900/60 border border-slate-700/50 shadow-xl"
            titleColor="text-yellow-400"
          />
        </div>

        {/* Missing Concepts */}
        {evaluation.missingConcepts && evaluation.missingConcepts.length > 0 && (
          <div className="bg-slate-900/60 border border-slate-700/50 p-8 rounded-3xl mb-10 shadow-xl">
            <h2 className="text-xl font-bold mb-6 text-slate-200">Missing Concepts to Review</h2>
            <div className="flex flex-wrap gap-3">
              {evaluation.missingConcepts.map((concept, idx) => (
                <span key={idx} className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-300 text-sm font-medium">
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
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-cyan-400"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" x2="8" y1="13" y2="13"></line><line x1="16" x2="8" y1="17" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              Per-Question Analysis
            </h2>
            <div className="space-y-4">
              {evaluation.questionAnalysis.map((qa, idx) => (
                <div key={idx} className="bg-slate-900/60 border border-slate-700/50 p-6 rounded-2xl shadow-lg">
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <h3 className="font-semibold text-lg text-slate-200 flex-1">Q: {qa.question}</h3>
                    <span className={`px-3 py-1 rounded-lg text-sm font-bold border ${qa.score >= 80 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : qa.score >= 50 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                      Score: {qa.score}/100
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-slate-400 mb-1">Your Answer:</p>
                    <p className="text-slate-300 italic bg-slate-800/50 p-3 rounded-xl border border-slate-700/30">"{qa.providedAnswer}"</p>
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
        <div className="bg-gradient-to-br from-emerald-500/5 to-cyan-500/5 border border-emerald-500/20 p-8 rounded-3xl mb-12 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <h2 className="text-2xl font-bold mb-4 text-emerald-400 flex items-center gap-2 relative z-10">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            The Ideal AI Answer Format
          </h2>
          <p className="text-slate-300 leading-relaxed italic border-l-4 border-emerald-500/50 pl-4 py-1 relative z-10">
            "{evaluation.idealAnswer}"
          </p>
        </div>

        {/* Bottom Actions */}
        <div className="flex justify-center gap-6">
          <button
            onClick={() => navigate('/performance')}
            className="px-8 py-4 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-2xl font-bold text-white transition-all shadow-lg"
          >
            View Growth Analytics
          </button>
          <button
            onClick={() => navigate('/interview-session', { state: { questionsData: null, role } })}
            className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-600 hover:to-cyan-700 rounded-2xl font-bold text-white transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center gap-2"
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
    <div className={`flex flex-col items-center justify-center p-6 rounded-3xl border ${isMain ? 'bg-slate-900/80 border-slate-600 shadow-xl scale-105' : 'bg-slate-900/60 border-slate-700/50'} transition-all hover:scale-[1.02]`}>
      <h3 className={`text-sm font-semibold text-slate-400 mb-4 text-center ${isMain ? 'text-slate-300' : ''}`}>{title}</h3>
      <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full border-[6px] flex items-center justify-center ${getScoreBg(score)} shadow-inner relative`}>
        <span className={`text-2xl md:text-3xl font-black ${getScoreColor(score)}`}>{score}</span>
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
