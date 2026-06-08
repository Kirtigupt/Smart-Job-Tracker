import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from '../services/api';

const InterviewPrep = () => {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [techStack, setTechStack] = useState("");
  const [numQuestions, setNumQuestions] = useState(10);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [openCategory, setOpenCategory] = useState(null);
  const [targetCompany, setTargetCompany] = useState("");
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await api.get('/resume/history');
        setResumes(response.data || []);
      } catch (err) {
        console.error('Failed to load resumes:', err);
      }
    };
    fetchResumes();
  }, []);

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
      const response = await api.post("/interview/generate", { 
        role, 
        experience, 
        techStack, 
        numQuestions,
        targetCompany,
        resumeId: selectedResumeId
      });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "An error occurred.");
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
    <div className="w-full font-sans text-white pb-12">
      <main className="max-w-5xl mx-auto p-6 md:p-12">
        <header className="mb-12 text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
            InterviewGenius
          </h1>
          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto">
            Generate highly relevant, AI-powered interview questions tailored to your exact role and experience level.
          </p>
        </header>

        <section className="bg-slate-800/40 backdrop-blur-lg border border-slate-700/50 p-6 md:p-8 rounded-3xl shadow-2xl mb-12">
          <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex flex-col space-y-2 md:col-span-1">
              <label htmlFor="role" className="font-medium text-slate-300">Job Role</label>
              <input
                id="role"
                type="text"
                placeholder="e.g. Frontend"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-white placeholder-slate-500"
              />
            </div>
            
            <div className="flex flex-col space-y-2 md:col-span-1">
              <label htmlFor="experience" className="font-medium text-slate-300">Experience</label>
              <select
                id="experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-white appearance-none"
                style={{ backgroundColor: 'rgb(15, 23, 42)' }}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            
            <div className="flex flex-col space-y-2 md:col-span-1">
              <label htmlFor="techStack" className="font-medium text-slate-300">Tech Stack</label>
              <input
                id="techStack"
                type="text"
                placeholder="e.g. React"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-white placeholder-slate-500"
              />
            </div>
            
            <div className="flex flex-col space-y-2 md:col-span-1">
              <label htmlFor="numQuestions" className="font-medium text-slate-300"># of Questions</label>
              <input
                id="numQuestions"
                type="number"
                min="1"
                max="100"
                value={numQuestions}
                onChange={(e) => setNumQuestions(e.target.value)}
                className="px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-white"
              />
            </div>

            <div className="flex flex-col space-y-2 md:col-span-2">
              <label htmlFor="targetCompany" className="font-medium text-slate-300">Target Company (Optional)</label>
              <select
                id="targetCompany"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                className="px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-white appearance-none"
                style={{ backgroundColor: 'rgb(15, 23, 42)' }}
              >
                <option value="">General (No specific company)</option>
                <option value="Google">Google</option>
                <option value="Amazon">Amazon</option>
                <option value="Microsoft">Microsoft</option>
                <option value="Meta">Meta</option>
                <option value="Apple">Apple</option>
                <option value="Netflix">Netflix</option>
                <option value="TCS">TCS</option>
                <option value="Infosys">Infosys</option>
                <option value="Accenture">Accenture</option>
                <option value="Wipro">Wipro</option>
              </select>
            </div>

            <div className="flex flex-col space-y-2 md:col-span-2">
              <label htmlFor="selectedResumeId" className="font-medium text-slate-300">Link Resume Context</label>
              <select
                id="selectedResumeId"
                value={selectedResumeId}
                onChange={(e) => setSelectedResumeId(e.target.value)}
                className="px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-white appearance-none"
                style={{ backgroundColor: 'rgb(15, 23, 42)' }}
              >
                <option value="">None (Generic Questions)</option>
                {resumes.map(r => (
                  <option key={r._id} value={r._id}>
                    {r.isBuilt ? 'Built: ' : 'Uploaded: '} {r.fileName} - Score: {r.score}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 flex flex-col sm:flex-row items-center justify-between mt-4">
              {error ? <span className="text-red-400 font-medium mb-4 sm:mb-0">{error}</span> : <span />}
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 rounded-xl font-bold text-white shadow-lg shadow-emerald-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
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
              <div key={i} className="bg-slate-800/40 rounded-3xl p-6 border border-slate-700/50">
                <div className="h-6 bg-slate-700/50 rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-slate-700/50 rounded w-full"></div>
                  <div className="h-4 bg-slate-700/50 rounded w-5/6"></div>
                  <div className="h-4 bg-slate-700/50 rounded w-4/6"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {data && !loading && (
          <div className="space-y-8 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">Your Interview Questions</h2>
              <button
                onClick={copyToClipboard}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-sm font-medium transition-colors"
              >
                Copy All JSON
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <CategorySection 
                title="Technical Skills" 
                questions={data.technical} 
                color="blue" 
                isOpen={openCategory === "Technical Skills"} 
                onToggle={() => setOpenCategory(openCategory === "Technical Skills" ? null : "Technical Skills")} 
              />
              <CategorySection 
                title="System Design" 
                questions={data.systemDesign} 
                color="cyan" 
                isOpen={openCategory === "System Design"} 
                onToggle={() => setOpenCategory(openCategory === "System Design" ? null : "System Design")} 
              />
              <CategorySection 
                title="Behavioral" 
                questions={data.behavioral} 
                color="green" 
                isOpen={openCategory === "Behavioral"} 
                onToggle={() => setOpenCategory(openCategory === "Behavioral" ? null : "Behavioral")} 
              />
              <CategorySection 
                title="HR / Cultural Fit" 
                questions={data.hr} 
                color="emerald" 
                isOpen={openCategory === "HR / Cultural Fit"} 
                onToggle={() => setOpenCategory(openCategory === "HR / Cultural Fit" ? null : "HR / Cultural Fit")} 
              />
            </div>
            
            <div className="mt-16 flex justify-center animate-fade-in-up">
              <button
                onClick={() => navigate('/interview-session', { state: { questionsData: data, role } })}
                className="px-10 py-5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 rounded-2xl font-bold text-white text-xl md:text-2xl shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all transform hover:-translate-y-2 flex items-center gap-3"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" x2="12" y1="19" y2="22"></line></svg>
                Start Mock Interview
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

function CategorySection({ title, questions, color, isOpen, onToggle }) {
  if (!questions || questions.length === 0) return null;

  const colorVariants = {
    blue: "from-blue-500/10 to-blue-600/5 border-blue-500/20 text-blue-300",
    cyan: "from-cyan-500/10 to-cyan-600/5 border-cyan-500/20 text-cyan-300",
    green: "from-green-500/10 to-green-600/5 border-green-500/20 text-green-300",
    emerald: "from-emerald-500/10 to-emerald-600/5 border-emerald-500/20 text-emerald-300",
  };

  const badgeVariants = {
    Beginner: "bg-green-500/20 text-green-300 border-green-500/30",
    Intermediate: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    Advanced: "bg-red-500/20 text-red-300 border-red-500/30",
  };

  return (
    <div className={`bg-gradient-to-br ${colorVariants[color].split(" text-")[0]} border rounded-3xl p-6 shadow-xl transition-all duration-300`}>
      <button 
        onClick={onToggle} 
        className="w-full flex justify-between items-center focus:outline-none"
      >
        <h3 className={`text-xl font-bold ${colorVariants[color].split(" ")[2]}`}>
          {title} <span className="text-sm opacity-80 font-medium">({questions.length} questions)</span>
        </h3>
        <span className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} ${colorVariants[color].split(" ")[2]}`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
        </span>
      </button>
      
      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[3000px] mt-6 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="space-y-4">
          {questions.map((q, idx) => (
            <QuestionCard key={idx} question={q} badgeColor={badgeVariants[q.difficulty] || badgeVariants["Beginner"]} />
          ))}
        </div>
      </div>
    </div>
  );
}

function QuestionCard({ question, badgeColor }) {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="bg-slate-900/50 hover:bg-slate-800/80 transition-colors border border-slate-700/50 p-5 rounded-2xl">
      <div className="flex justify-between items-start gap-4 mb-3">
        <p className="text-slate-200 font-medium leading-relaxed">{question.question}</p>
        <div className="flex flex-col gap-2 items-end">
          <span className={`text-xs font-semibold px-2 py-1 rounded-full border whitespace-nowrap ${badgeColor}`}>
            {question.difficulty}
          </span>
          {question.company && (
            <span className="text-[10px] font-bold px-2 py-1 bg-slate-800 text-slate-300 rounded border border-slate-600 whitespace-nowrap uppercase tracking-wider">
              🏢 {question.company}
            </span>
          )}
        </div>
      </div>
      
      {question.hint && (
        <div className="mt-4 pt-4 border-t border-slate-700/50">
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
          >
            {showHint ? "Hide Hint" : "Show Hint"}
          </button>
          
          {showHint && (
            <div className="mt-2 text-sm text-slate-300 bg-black/40 p-3 rounded-xl italic">
              💡 {question.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default InterviewPrep;
