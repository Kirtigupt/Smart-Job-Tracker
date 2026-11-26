import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import api from "../services/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Input } from "../components/ui/Input";
import {
  Sparkles,
  Copy,
  ChevronDown,
  CheckCircle,
  ChevronRight,
  PlayCircle,
  Target,
  Building,
  Search,
  Check,
  Upload,
  X,
  ArrowRight,
  TrendingUp,
  Clock,
  FileText,
  BookOpen
} from "lucide-react";

export const COMPANY_CATALOG = [
  { name: 'Google', category: 'FAANG' },
  { name: 'Amazon', category: 'FAANG' },
  { name: 'Meta', category: 'FAANG' },
  { name: 'Apple', category: 'FAANG' },
  { name: 'Netflix', category: 'FAANG' },
  { name: 'Microsoft', category: 'Product-Based' },
  { name: 'Uber', category: 'Product-Based' },
  { name: 'Airbnb', category: 'Product-Based' },
  { name: 'Stripe', category: 'Product-Based' },
  { name: 'Atlassian', category: 'Product-Based' },
  { name: 'Adobe', category: 'Product-Based' },
  { name: 'Salesforce', category: 'Product-Based' },
  { name: 'Oracle', category: 'Product-Based' },
  { name: 'Cisco', category: 'Product-Based' },
  { name: 'TCS', category: 'Service-Based' },
  { name: 'Infosys', category: 'Service-Based' },
  { name: 'Wipro', category: 'Service-Based' },
  { name: 'HCL', category: 'Service-Based' },
  { name: 'Cognizant', category: 'Service-Based' },
  { name: 'Accenture', category: 'Service-Based' },
  { name: 'Capgemini', category: 'Service-Based' },
  { name: 'IBM', category: 'Service-Based' },
  { name: 'Goldman Sachs', category: 'Finance' },
  { name: 'JPMorgan Chase', category: 'Finance' },
  { name: 'Morgan Stanley', category: 'Finance' },
  { name: 'Bloomberg', category: 'Finance' },
  { name: 'Citadel', category: 'Finance' },
  { name: 'Two Sigma', category: 'Finance' },
  { name: 'Coinbase', category: 'Startup' },
  { name: 'Discord', category: 'Startup' },
  { name: 'Notion', category: 'Startup' },
  { name: 'Figma', category: 'Startup' },
  { name: 'Vercel', category: 'Startup' },
  { name: 'Supabase', category: 'Startup' },
  { name: 'Linear', category: 'Startup' },
  { name: 'Anthropic', category: 'Startup' },
  { name: 'OpenAI', category: 'Startup' },
  { name: 'Databricks', category: 'Product-Based' },
  { name: 'Snowflake', category: 'Product-Based' },
  { name: 'Palantir', category: 'Product-Based' },
  { name: 'Rippling', category: 'Startup' },
  { name: 'Plaid', category: 'Finance' },
  { name: 'Robinhood', category: 'Finance' },
  { name: 'Square', category: 'Finance' },
  { name: 'PayPal', category: 'Product-Based' },
  { name: 'Intuit', category: 'Product-Based' },
  { name: 'Flipkart', category: 'Product-Based' },
  { name: 'Swiggy', category: 'Startup' },
  { name: 'Zomato', category: 'Startup' },
  { name: 'Cred', category: 'Startup' },
  { name: 'Paytm', category: 'Startup' }
];

const InterviewPrep = () => {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("Beginner");
  const [techStack, setTechStack] = useState("");
  const [numQuestions, setNumQuestions] = useState(10);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [openCategory, setOpenCategory] = useState(null);
  
  const [interviewStyle, setInterviewStyle] = useState("General Interview");
  const [targetCompany, setTargetCompany] = useState("");
  const [companyStats, setCompanyStats] = useState([]);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [searchCompany, setSearchCompany] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [jobDescription, setJobDescription] = useState("");
  const [interviewMode, setInterviewMode] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);

  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [uploadingResume, setUploadingResume] = useState(false);
  const [autoStarting, setAutoStarting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state && location.state.jobDescription) {
      setJobDescription(location.state.jobDescription);
      if (location.state.targetCompany) setTargetCompany(location.state.targetCompany);
      if (location.state.targetRole) setRole(location.state.targetRole);
    }
    
    // Check if we navigated from the Resume Builder with state
    if (location.state && location.state.resumeId) {
      if (location.state.targetRole) setRole(location.state.targetRole);
      if (location.state.interviewStyle)
        setInterviewStyle(location.state.interviewStyle);
      setSelectedResumeId(location.state.resumeId);
      setAutoStarting(true);

      // Auto-trigger generation
      const autoGenerate = async () => {
        try {
          const response = await api.post("/interview/generate", {
            role: location.state.targetRole || "General Role",
            experience: "Intermediate",
            techStack: "General",
            numQuestions: 10,
            interviewStyle: location.state.interviewStyle || "General Interview",
            targetCompany: location.state.targetCompany || "",
            resumeId: location.state.resumeId,
            jobDescription: location.state.jobDescription || "",
            interviewMode: location.state.interviewMode || "Technical",
          });
          navigate("/interview-session", {
            state: {
              questionsData: response.data.data,
              isPreparationMode: response.data.isPreparationMode,
              targetCompany: location.state.targetCompany || "",
              role: location.state.targetRole || "General Role",
              interviewStyle: location.state.interviewStyle || "General Interview",
              jobDescription: location.state.jobDescription || "",
              interviewMode: location.state.interviewMode || "Technical",
            },
          });
        } catch (err) {
          setError(
            err.response?.data?.error ||
              err.message ||
              "An error occurred during auto-start.",
          );
          setAutoStarting(false);
        }
      };
      autoGenerate();
    }

    const fetchResumes = async () => {
      try {
        const response = await api.get("/resume/history");
        setResumes(response.data.data || []);
      } catch (err) {
        console.error("Failed to load resumes:", err);
      }
    };

    const fetchCompanyStats = async () => {
      try {
        const response = await api.get("/interview/company-stats");
        setCompanyStats(response.data || []);
      } catch (err) {
        console.error("Failed to load company stats:", err);
      }
    };

    const fetchInterviewHistory = async () => {
      try {
        const response = await api.get("/interview/history");
        setInterviewHistory(response.data.data || []);
      } catch (err) {
        console.error("Failed to load interview history:", err);
      }
    };

    fetchResumes();
    fetchCompanyStats();
    fetchInterviewHistory();
  }, [location.state, navigate]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('resume', file);
    
    setUploadingResume(true);
    try {
      const response = await api.post('/resume/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (response.data && response.data.resume) {
        setResumes(prev => [response.data.resume, ...prev]);
        setSelectedResumeId(response.data.resume._id);
        setError(""); // Clear any errors
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload and parse resume.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (interviewMode !== 'HR' && !role) {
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
        numQuestions: parseInt(numQuestions, 10) || 10,
        interviewStyle: targetCompany ? null : interviewStyle,
        targetCompany,
        resumeId: selectedResumeId,
        jobDescription,
        interviewMode,
      });
      setData(response.data.data);
      navigate("/interview-session", {
        state: { 
          questionsData: response.data.data, 
          isPreparationMode: response.data.isPreparationMode,
          targetCompany,
          role, 
          interviewStyle: targetCompany ? null : interviewStyle,
          jobDescription,
          interviewMode
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.error || err.message || "An error occurred.",
      );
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

  if (autoStarting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-500"></div>
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 w-6 h-6 animate-pulse" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">
            Preparing Your Personalized Interview
          </h2>
          <p className="text-[#a3a3a3]">
            Analyzing your resume, extracting your skills, and generating
            company-specific questions tailored to{" "}
            {location.state?.targetCompany || "your role"}...
          </p>
        </div>
      </div>
    );
  }

  if (!interviewMode) {
    const stats = interviewHistory && interviewHistory.length > 0 ? {
      total: interviewHistory.length,
      avgScore: Math.round(interviewHistory.reduce((acc, curr) => acc + (curr.overallScore || 0), 0) / interviewHistory.length),
      recent: interviewHistory[0]
    } : null;

    return (
      <div className="w-full pb-12 pt-4">
        <main className="max-w-6xl mx-auto space-y-8">
          
          {/* Hero Section */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f101f] via-[#15122e] to-[#0a0f1d] border border-blue-900/30 p-8 md:p-12 shadow-2xl">
            <div className="absolute top-0 right-0 w-full h-full opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 70% 30%, rgba(59, 130, 246, 0.4) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(168, 85, 247, 0.3) 0%, transparent 40%)' }}></div>
            <div className="relative z-10">
              <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 mb-4 px-3 py-1">AI Mock Interview Studio</Badge>
              <h1 className="text-4xl md:text-5xl font-extrabold text-[#fafafa] m-0 tracking-tight mb-4">
                Practice smarter. Build confidence. <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">Get interview-ready.</span>
              </h1>
              <p className="text-lg text-[#a3a3a3] max-w-2xl mt-4">
                Experience highly realistic AI-driven mock interviews. Practice both HR behavioral questions and deep technical rounds tailored to your role, experience, and target company.
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              
              {/* Interview Modes */}
              <section>
                <h2 className="text-xl font-bold text-[#fafafa] mb-4 flex items-center gap-2">
                  <PlayCircle className="text-blue-500" size={20} /> Select Interview Mode
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* HR Mode */}
                  <div className="bg-[#111116] border border-[#26262f] rounded-2xl p-6 flex flex-col justify-between hover:border-blue-500/50 transition-all group">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Target className="w-6 h-6 text-blue-500" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">HR Interview</h3>
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-start gap-2 text-sm text-[#a3a3a3]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> Behavioral and situational questions.
                        </li>
                        <li className="flex items-start gap-2 text-sm text-[#a3a3a3]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> Communication and teamwork scenarios.
                        </li>
                        <li className="flex items-start gap-2 text-sm text-[#a3a3a3]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> Progressive interview flow.
                        </li>
                      </ul>
                    </div>
                    <button 
                      onClick={() => setInterviewMode("HR")}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-sm transition-colors shadow-lg"
                    >
                      Start HR Practice →
                    </button>
                  </div>

                  {/* Technical Mode */}
                  <div className="bg-[#111116] border border-[#26262f] rounded-2xl p-6 flex flex-col justify-between hover:border-emerald-500/50 transition-all group">
                    <div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Copy className="w-6 h-6 text-emerald-500" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">Technical Interview</h3>
                      <ul className="space-y-2 mb-6">
                        <li className="flex items-start gap-2 text-sm text-[#a3a3a3]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> Role-specific technical questions.
                        </li>
                        <li className="flex items-start gap-2 text-sm text-[#a3a3a3]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> Programming fundamentals and DSA.
                        </li>
                        <li className="flex items-start gap-2 text-sm text-[#a3a3a3]">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> Job-description-based personalization.
                        </li>
                      </ul>
                    </div>
                    <button 
                      onClick={() => setInterviewMode("Technical")}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium text-sm transition-colors shadow-lg"
                    >
                      Start Technical Practice →
                    </button>
                  </div>

                </div>
              </section>

              {/* Recent Sessions */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-[#fafafa] flex items-center gap-2">
                    <Clock className="text-purple-500" size={20} /> Recent Sessions
                  </h2>
                </div>
                {interviewHistory && interviewHistory.length > 0 ? (
                  <div className="space-y-3">
                    {interviewHistory.slice(0, 3).map((session, idx) => (
                      <div key={session._id || idx} className="bg-[#111116] border border-[#26262f] rounded-xl p-4 flex items-center justify-between group hover:border-[#3f3f46] transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${session.interviewMode === 'HR' ? 'bg-blue-500/10 text-blue-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            {session.interviewMode === 'HR' ? <Target size={20} /> : <Copy size={20} />}
                          </div>
                          <div>
                            <h4 className="text-[#fafafa] font-bold text-sm">
                              {session.role || 'General Role'} <span className="text-zinc-500 font-normal">at {session.targetCompany || 'Any Company'}</span>
                            </h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-[10px] text-zinc-400">{new Date(session.date).toLocaleDateString()}</span>
                              <span className="text-[10px] text-zinc-400">• {session.interviewMode || 'Technical'} Mode</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <div className="text-lg font-black text-white">{session.overallScore || 0}<span className="text-xs text-zinc-500">/100</span></div>
                          </div>
                          <Link to={`/interview-feedback?id=${session._id}`} className="p-2 bg-[#1e1e2d] hover:bg-[#2d2d44] rounded-md text-zinc-300 transition-colors">
                            <ArrowRight size={16} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-[#111116] border border-[#26262f] rounded-2xl p-8 flex flex-col items-center justify-center text-center">
                    <BookOpen size={32} className="text-[#3f3f46] mb-3" />
                    <p className="text-zinc-300 font-medium mb-1">No interview history</p>
                    <p className="text-xs text-zinc-500 max-w-sm">Completed mock interviews and detailed evaluation feedback will appear here.</p>
                  </div>
                )}
              </section>

            </div>

            {/* Sidebar Column */}
            <div className="space-y-6">
              
              {/* Progress Overview */}
              <section>
                <h2 className="text-xl font-bold text-[#fafafa] mb-4 flex items-center gap-2">
                  <TrendingUp className="text-amber-500" size={20} /> Performance
                </h2>
                <div className="bg-[#111116] border border-[#26262f] rounded-2xl p-6">
                  {stats ? (
                    <div className="space-y-6">
                      <div className="text-center">
                        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-4 border-amber-500/20 mb-3 relative">
                           <div className="absolute inset-0 border-4 border-amber-500 rounded-full" style={{ clipPath: `inset(${100 - stats.avgScore}% 0 0 0)` }}></div>
                           <span className="text-3xl font-black text-white">{stats.avgScore}</span>
                        </div>
                        <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Avg Score</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#26262f]">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white">{stats.total}</p>
                          <p className="text-[10px] text-zinc-500 uppercase">Interviews</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-white">{stats.recent.overallScore || 0}</p>
                          <p className="text-[10px] text-zinc-500 uppercase">Latest Score</p>
                        </div>
                      </div>
                      {stats.recent.weaknesses && stats.recent.weaknesses.length > 0 && (
                        <div className="pt-4 border-t border-[#26262f]">
                           <p className="text-[10px] text-zinc-500 uppercase mb-2">Area to Improve</p>
                           <p className="text-xs text-zinc-300">{stats.recent.weaknesses[0]}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <TrendingUp size={24} className="mx-auto text-[#3f3f46] mb-2" />
                      <p className="text-sm text-zinc-400">Take your first mock interview to establish a baseline score.</p>
                    </div>
                  )}
                </div>
              </section>

              {/* Resume Context Upsell */}
              <section>
                <div className="bg-gradient-to-b from-[#161226] to-[#0f0e16] border border-[#2d234a] rounded-2xl p-6 relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500"></div>
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4 text-purple-400">
                    <FileText size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">Resume-Based Practice</h3>
                  <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
                    Upload your resume during setup. Our AI will analyze your experience and ask highly personalized questions, just like a real recruiter.
                  </p>
                  <button onClick={() => setInterviewMode("Technical")} className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg font-medium text-sm transition-colors border border-white/10">
                    Try it out →
                  </button>
                </div>
              </section>

            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="w-full pb-12 pt-6">
      <main className="max-w-5xl mx-auto space-y-8 relative">
        <Button 
          variant="outline" 
          onClick={() => setInterviewMode(null)} 
          className="absolute left-0 top-0 text-[#a3a3a3] hover:text-white"
        >
          ← Back
        </Button>
        <header className="text-center space-y-4">
          <Badge
            variant={selectedResumeId ? "secondary" : "primary"}
            className={`mb-4 gap-2 px-3 py-1 text-sm border ${
              selectedResumeId
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : "bg-blue-500/10 text-blue-500 border-blue-500/20"
            }`}
          >
            <Sparkles size={16} />
            {selectedResumeId
              ? "Mode 1: Resume-Based Company Interview"
              : "Mode 2: Practice Interview"}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-extrabold text-[#fafafa] m-0 tracking-tight">
            {interviewMode === 'HR' ? 'AIHireX HR Interview' : 'AIHireX Technical Interview'}
          </h1>
          <p className="text-lg text-[#a3a3a3] max-w-2xl mx-auto mt-4">
            {interviewMode === 'HR' 
              ? "Practice behavioral, situational, communication, and motivation questions tailored to your role and experience."
              : (selectedResumeId
                ? "We will analyze your resume to generate deeply personalized technical and company-specific questions."
                : "Generate highly relevant, AI-powered interview questions tailored to your exact domain and experience level.")
            }
          </p>
        </header>

        <Card className="p-6 md:p-8">
          <form
            onSubmit={handleGenerate}
            className="grid grid-cols-1 md:grid-cols-4 gap-6"
          >
            <div className={`flex flex-col space-y-2 ${interviewMode === 'HR' ? 'md:col-span-2' : 'md:col-span-1'}`}>
              <label
                htmlFor="role"
                className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider"
              >
                {selectedResumeId ? "Target Role" : "Domain / Job Role"} {interviewMode === 'HR' && <span className="text-[#a3a3a3]/50 lowercase normal-case ml-1">(Optional)</span>}
              </label>
              <Input
                id="role"
                type="text"
                placeholder={interviewMode === 'HR' ? "e.g., Software Engineer, Sales Executive, Marketing Intern" : "e.g. Frontend Engineer"}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>

            <div className="flex flex-col space-y-2 md:col-span-1">
              <label
                htmlFor="experience"
                className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider"
              >
                Experience
              </label>
              <select
                id="experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-3 text-sm text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {interviewMode === 'Technical' && (
              <div className="flex flex-col space-y-2 md:col-span-1">
                <label
                  htmlFor="techStack"
                  className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider"
                >
                  Tech Stack
                </label>
                <Input
                  id="techStack"
                  type="text"
                  placeholder="e.g. React"
                  value={techStack}
                  onChange={(e) => setTechStack(e.target.value)}
                />
              </div>
            )}

            <div className="flex flex-col space-y-2 md:col-span-1">
              <label
                htmlFor="numQuestions"
                className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider"
              >
                # of Questions
              </label>
              <Input
                id="numQuestions"
                type="number"
                min="1"
                max="100"
                value={numQuestions}
                onChange={(e) => setNumQuestions(e.target.value)}
              />
            </div>

            <div className="flex flex-col space-y-2 md:col-span-4">
              <label
                htmlFor="jobDescription"
                className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider"
              >
                Paste Job Description (Optional)
              </label>
              <textarea
                id="jobDescription"
                rows="4"
                placeholder="Paste the job description here to generate highly targeted questions..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-3 text-sm text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              ></textarea>
            </div>

            <div className="flex flex-col space-y-2 md:col-span-2 relative">
              <label className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider">
                Target Company
              </label>
              
              <div 
                className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-3 text-sm text-[#fafafa] flex items-center justify-between cursor-pointer hover:border-[#3f3f46] transition-colors"
                onClick={() => setIsSelectorOpen(!isSelectorOpen)}
              >
                <div className="flex items-center gap-3">
                  {targetCompany ? (
                    <>
                      <img src={`https://logo.clearbit.com/${targetCompany.toLowerCase().replace(/\s+/g, '')}.com`} onError={(e) => {e.target.style.display='none'}} className="w-5 h-5 rounded object-contain bg-white/10" alt=""/>
                      <span className="font-bold">{targetCompany}</span>
                      {(() => {
                        const stat = companyStats.find(s => s.name.toLowerCase() === targetCompany.toLowerCase());
                        const count = stat ? stat.count : 0;
                        if (count > 0) {
                          return <Badge className="bg-emerald-500/10 text-emerald-400 border-0 py-0 h-5 px-1.5 ml-2">{count} Verified</Badge>;
                        }
                        return <Badge className="bg-orange-500/10 text-orange-400 border-0 py-0 h-5 px-1.5 ml-2">Prep Mode</Badge>;
                      })()}
                    </>
                  ) : (
                    <span className="text-[#a3a3a3]">Select a Target Company (Optional)</span>
                  )}
                </div>
                <ChevronDown size={16} className={`text-[#a3a3a3] transition-transform ${isSelectorOpen ? 'rotate-180' : ''}`} />
              </div>

              {isSelectorOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#111113] border border-[#262626] rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[400px]">
                  <div className="p-3 border-b border-[#262626] space-y-3 shrink-0">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a3a3a3]" />
                      <Input 
                        placeholder="Search 50+ companies..." 
                        value={searchCompany}
                        onChange={(e) => setSearchCompany(e.target.value)}
                        className="pl-9 bg-[#0a0a0a] border-[#262626]"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["All", "FAANG", "Product-Based", "Service-Based", "Startup", "Finance"].map(cat => (
                        <Badge 
                          key={cat}
                          onClick={(e) => { e.stopPropagation(); setActiveCategory(cat); }}
                          className={`cursor-pointer hover:bg-blue-500/20 ${activeCategory === cat ? 'bg-blue-500 text-white' : 'bg-[#171717] text-[#a3a3a3] border-[#3f3f46]'}`}
                        >
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="overflow-y-auto flex-1 p-2 custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                      <div 
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${!targetCompany ? 'bg-blue-500/10 text-blue-400' : 'hover:bg-[#1a1a1c] text-[#fafafa]'}`}
                        onClick={() => {
                          setTargetCompany("");
                          setIsSelectorOpen(false);
                        }}
                      >
                        <span className="font-medium">None (General Interview)</span>
                        {!targetCompany && <Check size={16} />}
                      </div>

                      {COMPANY_CATALOG
                        .filter(c => activeCategory === "All" || c.category === activeCategory)
                        .filter(c => c.name.toLowerCase().includes(searchCompany.toLowerCase()))
                        .map((company, idx) => {
                          const isSelected = targetCompany === company.name;
                          const stat = companyStats.find(s => s.name.toLowerCase() === company.name.toLowerCase());
                          const count = stat ? stat.count : 0;

                          return (
                            <div 
                              key={idx}
                              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${isSelected ? 'bg-blue-500/10 border border-blue-500/30' : 'hover:bg-[#1a1a1c] border border-transparent'}`}
                              onClick={() => {
                                setTargetCompany(company.name);
                                setIsSelectorOpen(false);
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <img src={`https://logo.clearbit.com/${company.name.toLowerCase().replace(/\s+/g, '')}.com`} onError={(e) => {e.target.style.display='none'}} className="w-6 h-6 rounded-md object-contain bg-white/5" alt=""/>
                                <div className="flex flex-col">
                                  <span className={`font-medium ${isSelected ? 'text-blue-400' : 'text-white'}`}>{company.name}</span>
                                  <span className="text-[10px] text-[#a3a3a3] uppercase">{company.category}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {count > 0 ? (
                                  <Badge className="bg-emerald-500/10 text-emerald-400 border-0 py-0 h-5 px-1.5 text-[10px]">{count} Qs</Badge>
                                ) : (
                                  <Badge className="bg-orange-500/10 text-orange-400 border-0 py-0 h-5 px-1.5 text-[10px]">Prep Mode</Badge>
                                )}
                              </div>
                            </div>
                          );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col space-y-2 md:col-span-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="selectedResumeId"
                  className="text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider"
                >
                  Resume Context (Optional)
                </label>
                <label className={`text-xs text-blue-400 hover:text-blue-300 cursor-pointer flex items-center gap-1 ${uploadingResume ? 'opacity-50 pointer-events-none' : ''}`}>
                  <Upload size={14} />
                  <span>Upload New</span>
                  <input 
                    type="file" 
                    accept=".pdf,.docx" 
                    className="hidden" 
                    onChange={handleResumeUpload} 
                    disabled={uploadingResume}
                  />
                </label>
              </div>
              <div className="relative">
                <select
                  id="selectedResumeId"
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  disabled={uploadingResume}
                  className={`w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-4 py-3 text-sm text-[#fafafa] focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none ${uploadingResume ? 'opacity-50' : ''}`}
                >
                  <option value="">None (Generic Questions)</option>
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.isBuilt ? "Built: " : "Uploaded: "} {r.fileName || 'Untitled'} - Score:{" "}
                      {r.score}
                    </option>
                  ))}
                </select>
                {uploadingResume && (
                  <div className="absolute inset-y-0 right-10 flex items-center">
                    <div className="w-4 h-4 border-2 border-blue-500/30 rounded-full animate-spin border-t-blue-500"></div>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col sm:flex-row items-center justify-between mt-4">
              {error ? (
                <span className="text-red-500 font-medium mb-4 sm:mb-0 text-sm">
                  {error}
                </span>
              ) : (
                <span />
              )}
              <Button
                type="submit"
                disabled={loading}
                size="lg"
                className="w-full sm:w-auto"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Starting Mock Interview...
                  </span>
                ) : (
                  <>
                    <Sparkles size={16} className="mr-2" />
                    Start Mock Interview
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse mt-8">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="p-6">
                <div className="h-6 bg-[#262626] rounded w-1/3 mb-4"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-[#262626] rounded w-full"></div>
                  <div className="h-4 bg-[#262626] rounded w-5/6"></div>
                  <div className="h-4 bg-[#262626] rounded w-4/6"></div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

function CategorySection({ title, questions, isOpen, onToggle }) {
  if (!questions || questions.length === 0) return null;

  return (
    <Card className="overflow-hidden transition-all duration-300">
      <button
        onClick={onToggle}
        className="w-full flex justify-between items-center p-6 bg-transparent border-none cursor-pointer hover:bg-[#171717] transition-colors"
      >
        <h3 className="text-lg font-bold text-[#fafafa] m-0 flex items-center gap-2">
          {title}{" "}
          <Badge variant="secondary" className="ml-2">
            {questions.length}
          </Badge>
        </h3>
        <ChevronDown
          size={20}
          className={`text-[#a3a3a3] transform transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? "max-h-[3000px] opacity-100 border-t border-[#262626]" : "max-h-0 opacity-0"}`}
      >
        <div className="p-6 space-y-4">
          {questions.map((q, idx) => (
            <QuestionCard key={idx} question={q} />
          ))}
        </div>
      </div>
    </Card>
  );
}

function QuestionCard({ question }) {
  const [showHint, setShowHint] = useState(false);

  const getBadgeVariant = (difficulty) => {
    switch (difficulty) {
      case "Advanced":
        return "destructive";
      case "Intermediate":
        return "warning";
      default:
        return "primary";
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-[#262626] p-5 rounded-xl hover:border-[#3f3f46] transition-colors">
      <div className="flex justify-between items-start gap-4 mb-3">
        <p className="text-[#fafafa] font-medium leading-relaxed m-0 text-sm">
          {question.question}
        </p>
        <div className="flex flex-col gap-2 items-end shrink-0">
          <Badge variant={getBadgeVariant(question.difficulty)}>
            {question.difficulty}
          </Badge>
          {question.company && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Building size={10} /> {question.company}
            </Badge>
          )}
        </div>
      </div>

      {question.hint && (
        <div className="mt-4 pt-4 border-t border-[#262626]">
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-xs font-semibold text-blue-500 hover:text-blue-400 transition-colors flex items-center gap-1 bg-transparent border-none cursor-pointer p-0"
          >
            {showHint ? "Hide Hint" : "Show Hint"}
          </button>

          {showHint && (
            <div className="mt-2 text-sm text-[#a3a3a3] bg-[#111113] p-3 rounded-lg border border-[#262626]">
              <span className="font-semibold text-[#fafafa] mr-1">
                💡 Hint:
              </span>
              {question.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default InterviewPrep;
