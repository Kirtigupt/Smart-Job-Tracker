import { useState, useEffect } from 'react';
import { BookOpen, Sparkles, UploadCloud, Target, FileQuestion, MessageSquare, ChevronDown, ChevronUp, RefreshCw, Briefcase, FileText } from 'lucide-react';
import api from '../services/api';

const InterviewPrep = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [prepData, setPrepData] = useState(null);
  
  // Flashcard visibility toggle states
  const [revealedTech, setRevealedTech] = useState({});
  const [revealedBehavioral, setRevealedBehavioral] = useState({});

  useEffect(() => {
    // Fetch saved jobs for dropdown selection
    const fetchJobs = async () => {
      try {
        const res = await api.get('/jobs');
        setJobs(res.data.data || []);
      } catch (err) {
        console.error('Failed to fetch user jobs for prep module', err);
      }
    };
    fetchJobs();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      const isDocx = file.name.toLowerCase().endsWith('.docx');
      if (!validTypes.includes(file.type) && !isDocx) {
        setError('Please upload a valid PDF or DOCX file.');
        setResumeFile(null);
        return;
      }
      setError('');
      setResumeFile(file);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedJobId && !customRole.trim()) {
      setError('Please select a saved job application or enter a target Job Role.');
      return;
    }

    setLoading(true);
    setError('');
    setPrepData(null);
    setRevealedTech({});
    setRevealedBehavioral({});

    const formData = new FormData();
    if (selectedJobId) {
      formData.append('jobId', selectedJobId);
    }
    if (customRole.trim()) {
      formData.append('role', customRole.trim());
    }
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }

    try {
      const res = await api.post('/prep/generate', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPrepData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate preparation guide. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleTechHint = (index) => {
    setRevealedTech(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleBehavioralHint = (index) => {
    setRevealedBehavioral(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
              AI Interview Preparation
            </h1>
            <p className="text-slate-400 mt-1">
              Generate role-specific technical questions, situational frameworks, and required study areas tailored to your resume.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Configuration Panel */}
        <div className="lg:col-span-1">
          <div className="glass-card sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen size={18} className="text-indigo-400" /> Configurator
            </h2>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleGenerate} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                  1. Select Saved Application
                </label>
                <div className="relative">
                  <Briefcase className="input-icon" size={18} />
                  <select
                    className="glass-input glass-input-with-icon w-full appearance-none bg-slate-800 text-sm"
                    value={selectedJobId}
                    onChange={(e) => {
                      setSelectedJobId(e.target.value);
                      if (e.target.value) setCustomRole(''); // Clear override if selection made
                    }}
                  >
                    <option value="">-- Choose Job Application --</option>
                    {jobs.map((job) => (
                      <option key={job._id} value={job._id}>
                        {job.company} - {job.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-700/50"></div>
                <span className="flex-shrink mx-4 text-slate-500 text-xs font-medium">OR</span>
                <div className="flex-grow border-t border-slate-700/50"></div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                  Custom Target Role
                </label>
                <input
                  type="text"
                  placeholder="e.g. Senior React Developer"
                  className="glass-input w-full text-sm"
                  value={customRole}
                  onChange={(e) => {
                    setCustomRole(e.target.value);
                    if (e.target.value) setSelectedJobId(''); // Clear selection if typing custom role
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                  2. Upload Resume Context (Optional)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    id="prep-resume"
                    accept=".pdf,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="prep-resume"
                    className="flex flex-col items-center justify-center p-4 border border-dashed border-slate-700/70 hover:border-indigo-500/50 rounded-xl cursor-pointer bg-slate-800/20 hover:bg-slate-800/40 transition-all text-center"
                  >
                    <UploadCloud size={24} className="text-slate-400 mb-1" />
                    <span className="text-xs font-medium text-slate-300">
                      {resumeFile ? resumeFile.name : 'Click to drop PDF / DOCX'}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5">
                      {resumeFile ? 'Click to replace file' : 'Tailors prep hints to your actual experience'}
                    </span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-95 shadow-md shadow-indigo-500/10 transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" /> Generating Guide...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} /> Generate Preparation Guide
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Preparation Contents Guide Panel */}
        <div className="lg:col-span-2">
          {loading ? (
            <div className="glass-card py-20 flex flex-col items-center justify-center text-center">
              <div className="relative mb-4">
                <div className="w-16 h-16 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
                <Sparkles className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-400" size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">Synthesizing Core Study Plan</h3>
              <p className="text-sm text-slate-400 max-w-sm">
                Analyzing role parameters and optimizing custom mock flashcards for you...
              </p>
            </div>
          ) : prepData && prepData.guide ? (
            <div className="flex flex-col gap-6">
              {/* Summary metadata strip */}
              <div className="glass border-l-4 border-l-indigo-500 p-4 rounded-r-xl flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wide">Target Objective</span>
                  <h3 className="text-xl font-bold text-white mt-0.5">
                    {prepData.role} {prepData.company ? `at ${prepData.company}` : ''}
                  </h3>
                </div>
                <div className="flex items-center gap-2 bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-700/50 text-xs text-slate-300">
                  <FileText size={14} className="text-indigo-400" />
                  <span>Resume Context: {resumeFile ? 'Integrated' : 'Generic Benchmark'}</span>
                </div>
              </div>

              {/* Core Capabilities / Required Skills */}
              <div className="glass-card">
                <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
                  <Target size={18} className="text-pink-400" /> Required Technical Stack & Capabilities
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {prepData.guide.requiredSkills?.map((item, idx) => {
                    const skillName = typeof item === 'object' ? item.skill : item;
                    const mastery = typeof item === 'object' ? item.mastery : 'Core';
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60"
                      >
                        <span className="text-sm font-medium text-slate-200">{skillName}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold tracking-wide ${
                          mastery === 'Advanced' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                          mastery === 'Intermediate' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                          'bg-slate-700/50 text-slate-400'
                        }`}>
                          {mastery}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* High-Level Focus Topics */}
              <div className="glass-card">
                <h3 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
                  <BookOpen size={18} className="text-purple-400" /> Essential Study Topics
                </h3>
                <ul className="grid gap-2.5">
                  {prepData.guide.importantTopics?.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-300 bg-slate-900/40 p-3 rounded-lg border border-slate-800">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xs mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical Questions Flashcards */}
              <div className="glass-card">
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <FileQuestion size={18} className="text-indigo-400" /> Highly Probable Technical Questions
                </h3>
                <p className="text-xs text-slate-400 mb-4">Click on any question card to reveal approaching strategies and answer hints.</p>

                <div className="grid gap-3">
                  {prepData.guide.technicalQuestions?.map((item, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900/30 transition-all hover:border-slate-600/50"
                    >
                      <button
                        onClick={() => toggleTechHint(idx)}
                        className="w-full p-4 text-left flex items-start justify-between gap-3 bg-slate-800/30 hover:bg-slate-800/50 transition-colors focus:outline-none"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 shrink-0 mt-0.5">
                            Q{idx + 1}
                          </span>
                          <span className="text-sm font-medium text-slate-200 leading-snug">
                            {typeof item === 'object' ? item.question : item}
                          </span>
                        </div>
                        {revealedTech[idx] ? (
                          <ChevronUp size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        ) : (
                          <ChevronDown size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        )}
                      </button>

                      {revealedTech[idx] && (
                        <div className="p-4 bg-indigo-950/20 border-t border-indigo-500/10 text-xs text-indigo-200/90 leading-relaxed">
                          <div className="font-semibold text-indigo-400 mb-1 flex items-center gap-1">
                            <Sparkles size={12} /> Interviewer Expected Approach:
                          </div>
                          {typeof item === 'object' ? item.hint || item.sampleAnswer || 'Review standard system implementation blueprints for this area.' : 'Study common architectural practices.'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Behavioral / Leadership Scenarios */}
              <div className="glass-card">
                <h3 className="text-base font-semibold text-white mb-1 flex items-center gap-2">
                  <MessageSquare size={18} className="text-emerald-400" /> Behavioral & Leadership Frameworks
                </h3>
                <p className="text-xs text-slate-400 mb-4">Prepare structured responses using the STAR method (Situation, Task, Action, Result).</p>

                <div className="grid gap-3">
                  {prepData.guide.behavioralQuestions?.map((item, idx) => (
                    <div
                      key={idx}
                      className="border border-slate-700/50 rounded-xl overflow-hidden bg-slate-900/30 transition-all hover:border-slate-600/50"
                    >
                      <button
                        onClick={() => toggleBehavioralHint(idx)}
                        className="w-full p-4 text-left flex items-start justify-between gap-3 bg-slate-800/30 hover:bg-slate-800/50 transition-colors focus:outline-none"
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                            B{idx + 1}
                          </span>
                          <span className="text-sm font-medium text-slate-200 leading-snug">
                            {typeof item === 'object' ? item.question : item}
                          </span>
                        </div>
                        {revealedBehavioral[idx] ? (
                          <ChevronUp size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        ) : (
                          <ChevronDown size={16} className="text-slate-400 shrink-0 mt-0.5" />
                        )}
                      </button>

                      {revealedBehavioral[idx] && (
                        <div className="p-4 bg-emerald-950/20 border-t border-emerald-500/10 text-xs text-emerald-200/90 leading-relaxed">
                          <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1">
                            <Target size={12} /> STAR Framework Alignment:
                          </div>
                          {typeof item === 'object' ? item.hint || 'Walk through specific personal experiences emphasizing team collaboration and safe mitigation.' : 'Outline specific context and results.'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card py-24 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-slate-800/60 flex items-center justify-center text-slate-500 mb-4 border border-slate-700/50">
                <FileQuestion size={32} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">Awaiting Generation Setup</h3>
              <p className="text-sm text-slate-400 max-w-md">
                Select a target Job Application from the side configurator or enter a custom role to build customized study flashcards and topics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewPrep;
