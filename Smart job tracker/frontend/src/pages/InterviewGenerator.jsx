import React, { useState } from "react";

export default function InterviewGenerator() {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [techStack, setTechStack] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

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
      const response = await fetch("http://localhost:5000/api/interview/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, experience, techStack }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate questions");
      }

      const result = await response.json();
      setData(result);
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

            <div className="md:col-span-3 flex flex-col sm:flex-row items-center justify-between mt-4">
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
          <div className="space-y-8 animate-fade-in-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">Your Interview Questions</h2>
              <button
                onClick={copyToClipboard}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-medium transition-colors"
              >
                Copy All JSON
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <CategorySection title="Technical Skills" questions={data.technical} color="blue" />
              <CategorySection title="System Design" questions={data.systemDesign} color="purple" />
              <CategorySection title="Behavioral" questions={data.behavioral} color="green" />
              <CategorySection title="HR / Cultural Fit" questions={data.hr} color="pink" />
            </div>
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

  return (
    <div className="bg-white/5 hover:bg-white/10 transition-colors border border-white/5 p-5 rounded-2xl">
      <div className="flex justify-between items-start gap-4 mb-3">
        <p className="text-slate-200 font-medium leading-relaxed">{question.question}</p>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full border whitespace-nowrap ${badgeColor}`}>
          {question.difficulty}
        </span>
      </div>
      
      {question.hint && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
          >
            {showHint ? "Hide Hint" : "Show Hint"}
          </button>
          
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
