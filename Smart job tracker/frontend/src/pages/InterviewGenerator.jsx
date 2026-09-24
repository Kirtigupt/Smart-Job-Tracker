import React, { useState } from "react";
import { Building2, FileText, Bot, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function InterviewGenerator() {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [techStack, setTechStack] = useState("");
  const [targetCompany, setTargetCompany] = useState("");
  const [type, setType] = useState("Technical");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!role) {
      setError("Please enter a job role.");
      return;
    }
    setError("");
    setLoading(true);
    setData(null);

    try {
      const response = await api.post("/interview/generate", { role, experience, techStack, type, customCompany: targetCompany });
      setData(response.data.data); // data is QuestionSet
    } catch (err) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (data) {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      alert("Copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white font-sans selection:bg-purple-500 selection:text-white pb-12">
      <main className="max-w-5xl mx-auto p-6 md:p-12">
        <header className="mb-12 text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
            InterviewGenius
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">
            Generate highly relevant, AI-powered interview questions tailored to your exact role and experience level.
          </p>
        </header>

        <section className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 md:p-8 rounded-3xl shadow-2xl mb-12">
          <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col space-y-2">
              <label htmlFor="role" className="font-medium text-slate-300">Job Role</label>
              <input
                id="role"
                type="text"
                placeholder="e.g. Frontend Engineer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white placeholder-slate-500"
              />
            </div>
            
            <div className="flex flex-col space-y-2">
              <label htmlFor="experience" className="font-medium text-slate-300">Experience Level</label>
              <select
                id="experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white appearance-none"
                style={{ backgroundColor: 'rgb(30, 41, 59)' }}
              >
                <option value="Beginner">Beginner (0-2 years)</option>
                <option value="Intermediate">Intermediate (3-5 years)</option>
                <option value="Advanced">Advanced (5+ years)</option>
              </select>
            </div>
            
            <div className="flex flex-col space-y-2">
              <label htmlFor="techStack" className="font-medium text-slate-300">Tech Stack (Optional)</label>
              <input
                id="techStack"
                type="text"
                placeholder="e.g. React, Node, AWS"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white placeholder-slate-500"
              />
            </div>
            
            <div className="flex flex-col space-y-2">
              <label htmlFor="targetCompany" className="font-medium text-slate-300">Custom Target Company (Optional)</label>
              <input
                id="targetCompany"
                type="text"
                placeholder="e.g. Google, Amazon, TCS, Local Startup"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white placeholder-slate-500"
              />
            </div>

            <div className="flex flex-col space-y-2">
              <label htmlFor="type" className="font-medium text-slate-300">Interview Type</label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white appearance-none"
                style={{ backgroundColor: 'rgb(30, 41, 59)' }}
              >
                <option value="Technical">Technical</option>
                <option value="DSA">Data Structures & Algorithms</option>
                <option value="System Design">System Design</option>
                <option value="Behavioral">Behavioral / LP</option>
                <option value="HR">HR / Cultural Fit</option>
              </select>
            </div>

            <div className="md:col-span-1 flex flex-col items-center justify-end">
              {error ? <span className="text-red-400 font-medium mb-4 sm:mb-0">{error}</span> : <span />}
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl font-bold text-white shadow-lg shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "Generate Questions"
                )}
              </button>
            </div>
          </form>
        </section>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white/5 rounded-3xl p-6 border border-white/10">
                <div className="h-6 bg-white/10 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-white/10 rounded w-full"></div>
                  <div className="h-4 bg-white/10 rounded w-5/6"></div>
                  <div className="h-4 bg-white/10 rounded w-4/6"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {data && !loading && (
          <div className="space-y-8 animate-fade-in-up bg-white/5 p-8 rounded-3xl border border-white/10 shadow-2xl text-center relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-bl-full blur-2xl"></div>
             <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/20 rounded-tr-full blur-2xl"></div>
             
             <h2 className="text-3xl font-bold text-white mb-2 relative z-10">AI Interview Generated!</h2>
             <p className="text-slate-300 max-w-lg mx-auto mb-8 relative z-10">We've constructed a highly realistic 10-question {type} interview. The AI will evaluate your answers via text or voice.</p>
             
             <button
                onClick={() => navigate('/interview-session', { state: { questionsData: data, role, targetCompany, type } })}
                className="px-10 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 rounded-full font-bold text-white text-lg shadow-xl shadow-emerald-500/30 transition-all transform hover:scale-105 flex items-center justify-center gap-3 mx-auto relative z-10"
              >
                <Play size={24} />
                Start Simulation Now
              </button>
          </div>
        )}
      </main>
    </div>
  );
}

function CategorySection({ title, questions, color }) {
  if (!questions || questions.length === 0) return null;

  const colorVariants = {
    blue: "from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-300",
    purple: "from-purple-500/20 to-purple-600/5 border-purple-500/30 text-purple-300",
    green: "from-green-500/20 to-green-600/5 border-green-500/30 text-green-300",
    pink: "from-pink-500/20 to-pink-600/5 border-pink-500/30 text-pink-300",
  };

  const badgeVariants = {
    Beginner: "bg-green-500/20 text-green-300 border-green-500/30",
    Intermediate: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    Advanced: "bg-red-500/20 text-red-300 border-red-500/30",
  };

  return (
    <div className={`bg-gradient-to-br ${colorVariants[color].split(" text-")[0]} border rounded-3xl p-6 shadow-xl`}>
      <h3 className={`text-xl font-bold mb-4 ${colorVariants[color].split(" ")[2]}`}>{title}</h3>
      <div className="space-y-4">
        {questions.map((q, idx) => (
          <QuestionCard key={idx} question={q} badgeColor={badgeVariants[q.difficulty] || badgeVariants["Beginner"]} />
        ))}
      </div>
    </div>
  );
}

function QuestionCard({ question, badgeColor }) {
  const [showHint, setShowHint] = useState(false);

  const getSourceBadge = () => {
    if (!question.sourceType) return null;
    if (question.sourceType === 'Company-Specific Question') {
      return <span className="flex items-center gap-1 text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full" title="Real question from company dataset"><Building2 size={10}/> {question.sourceType}</span>;
    }
    if (question.sourceType === 'AI-Generated Company-Style Question') {
      return <span className="flex items-center gap-1 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full" title="AI generated based on company patterns"><Bot size={10}/> {question.sourceType}</span>;
    }
    if (question.sourceType === 'Resume-Based Question') {
      return <span className="flex items-center gap-1 text-[10px] font-bold bg-green-500/20 text-green-300 border border-green-500/30 px-2 py-0.5 rounded-full"><FileText size={10}/> {question.sourceType}</span>;
    }
    return <span className="flex items-center gap-1 text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full"><Bot size={10}/> AI Follow-Up Question</span>;
  };

  return (
    <div className="bg-white/5 hover:bg-white/10 transition-colors border border-white/5 p-5 rounded-2xl relative">
      <div className="flex justify-between items-start gap-4 mb-3">
        <p className="text-slate-200 font-medium leading-relaxed pr-16">{question.question}</p>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full border whitespace-nowrap ${badgeColor}`}>
            {question.difficulty}
          </span>
          {getSourceBadge()}
        </div>
      </div>
      
      {question.hint && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowHint(!showHint)}
              className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
            >
              {showHint ? "Hide Hint" : "Show Hint"}
            </button>
            {question.source && (
              <span className="text-[10px] text-slate-500 font-medium tracking-wide uppercase">
                Source: {question.source}
              </span>
            )}
          </div>
          
          {showHint && (
            <div className="mt-2 text-sm text-slate-400 bg-black/20 p-3 rounded-xl italic">
              💡 {question.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
