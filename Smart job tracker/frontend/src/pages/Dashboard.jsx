import React, { useState, useEffect, useContext } from 'react';
import { Target, FileText, Briefcase, BookOpen, Map, ArrowRight, Zap, Loader2, Sparkles, MapPin, Search, Plus, CheckCircle2, Clock, Circle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

const SmallCircularProgress = ({ value, color }) => {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-14 h-14 shrink-0">
      <svg className="w-14 h-14 transform -rotate-90">
        <circle cx="28" cy="28" r={radius} stroke="#1f2937" strokeWidth="4" fill="transparent" />
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke={color}
          strokeWidth="4"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs font-bold text-white">
        {value}%
      </div>
    </div>
  );
};

const MediumCircularProgress = ({ value, color }) => {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-24 h-24 shrink-0">
      <svg className="w-24 h-24 transform -rotate-90">
        <circle cx="48" cy="48" r={radius} stroke="#1f2937" strokeWidth="6" fill="transparent" />
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke={color}
          strokeWidth="6"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xl font-bold text-white">
        {value}%
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/analytics/progress');
        setData(res.data);
        
        // Fetch jobs based on target role or general
        const roleQuery = res.data.timelineData?.length > 0 ? 'software' : '';
        
        api.get(`/job-search?limit=3&query=${roleQuery}`)
          .then(jobRes => setRecommendedJobs(jobRes.data.jobs || []))
          .catch(e => console.error(e))
          .finally(() => setJobsLoading(false));

      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          <p className="text-[#a3a3a3] text-sm">Loading your career hub...</p>
        </div>
      </div>
    );
  }

  const { readinessScore, timelineData, skillIntelligence, roadmapStats, jobStats } = data || {};
  const hasHistory = timelineData && timelineData.length > 0;
  const latestTimeline = hasHistory ? timelineData[timelineData.length - 1] : null;

  let coachAction = {
    title: "Upload Your Resume",
    desc: "Start your journey by uploading your resume. We'll analyze it and build a personalized roadmap.",
    link: "/resume",
    btnText: "Analyze Resume"
  };

  if (data?.hasResume) {
    if (latestTimeline?.atsScore < 60) {
      coachAction = {
        title: "Improve Your ATS Score",
        desc: `Your current ATS score is ${latestTimeline.atsScore}/100. Let's fix those missing keywords.`,
        link: "/resume",
        btnText: "Build Resume"
      };
    } else if (!data?.roadmapStats || data?.roadmapStats?.percentage < 40) {
      coachAction = {
        title: "Master New Skills",
        desc: `You have missing skills holding you back. Continue your Career Roadmap to stay ahead.`,
        link: "/roadmap",
        btnText: "Continue Learning"
      };
    } else if (!data?.hasInterview || latestTimeline?.interviewScore < 70) {
      coachAction = {
        title: "Practice Mock Interviews",
        desc: "Your interview readiness needs work. Practice answering behavioral and technical questions.",
        link: "/interview-prep",
        btnText: "Start Mock Interview"
      };
    } else {
      coachAction = {
        title: "Start Applying",
        desc: "You are highly job-ready! Start sending out applications to top companies.",
        link: "/job-search",
        btnText: "Find Jobs"
      };
    }
  }

  const userName = user?.name?.split(' ')[0] || 'User';

  return (
    <div className="w-full pb-12 pt-2">
      <main className="mx-auto space-y-6">
        
        {/* Welcome Hero - Mountain/Starry Background */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f101f] via-[#15122e] to-[#0a0f1d] border border-blue-900/30 p-8 md:p-10 shadow-2xl">
          {/* Abstract background elements */}
          <div className="absolute top-0 right-0 w-full h-full opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 70% 30%, rgba(59, 130, 246, 0.4) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(168, 85, 247, 0.3) 0%, transparent 40%)' }}></div>
          <div className="absolute bottom-0 right-10 w-96 h-64 bg-gradient-to-t from-blue-900/40 to-transparent blur-3xl opacity-60"></div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="max-w-xl">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mb-3">Your Career. Your Next Move.</p>
              <h1 className="text-4xl md:text-5xl font-extrabold text-[#fafafa] tracking-tight mb-4">
                Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">{userName}!</span> 👋
              </h1>
              <p className="text-[#a1a1aa] text-sm leading-relaxed mb-8 max-w-md">
                Take the next step toward your career goals with AI-driven insights and actionable preparation.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link to="/job-search" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-sm transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)]">
                  <Search size={16} /> Explore Jobs <ArrowRight size={14} className="ml-1" />
                </Link>
                <Link to="/resume-builder" className="px-5 py-2.5 bg-[#1e1e2d]/60 hover:bg-[#2d2d44] border border-[#3f3f5a] text-[#fafafa] rounded-lg font-medium text-sm transition-colors flex items-center gap-2 backdrop-blur-sm">
                  <FileText size={16} /> Build Your Resume
                </Link>
                <Link to="/interview-prep" className="px-5 py-2.5 bg-[#1e1e2d]/60 hover:bg-[#2d2d44] border border-purple-500/30 text-[#fafafa] rounded-lg font-medium text-sm transition-colors flex items-center gap-2 backdrop-blur-sm shadow-[0_0_15px_rgba(168,85,247,0.1)]">
                  <BookOpen size={16} /> Practice Interview
                </Link>
              </div>
            </div>

            {/* Inspirational Quote Box */}
            <div className="hidden md:block border border-white/10 bg-white/5 backdrop-blur-md p-6 rounded-2xl max-w-xs relative">
               <div className="absolute top-4 left-4 w-6 h-6 text-blue-400 opacity-20">"</div>
               <p className="text-zinc-300 text-sm leading-relaxed relative z-10 font-medium italic">
                 "Small steps today lead to big opportunities tomorrow."
               </p>
               <div className="w-8 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mt-4 rounded-full"></div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Career Journey */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#fafafa] flex items-center gap-2">
                    <Target className="text-blue-500" size={18} /> Your Career Journey
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">Track your progress and complete the steps to get job ready</p>
                </div>
                <Link to="/performance" className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1">
                  View All <ArrowRight size={12} />
                </Link>
              </div>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Resume Card */}
                <Link to={data?.hasResume ? "/resume" : "/resume-builder"} className="bg-[#111116] border border-[#26262f] rounded-2xl p-4 flex flex-col justify-between h-44 group hover:border-blue-500/40 transition-colors">
                  <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm mb-3">
                    <FileText size={16} /> Resume
                  </div>
                  {data?.hasResume ? (
                    <>
                      <div className="flex items-center gap-3">
                        <SmallCircularProgress value={latestTimeline?.atsScore || 0} color="#0ea5e9" />
                        <div>
                          <div className="text-lg font-bold text-white">{latestTimeline?.atsScore || 0}<span className="text-xs text-zinc-500">/100</span></div>
                          <div className="text-[10px] text-zinc-400">ATS Score</div>
                        </div>
                      </div>
                      <div className="mt-4 text-[10px] bg-blue-500/10 text-blue-400 py-1.5 px-3 rounded-md text-center hover:bg-blue-500/20 transition-colors font-medium">
                        Improve Resume →
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex-1 flex flex-col justify-center text-zinc-500 text-xs">
                        No resume uploaded
                      </div>
                      <div className="mt-4 text-[10px] bg-blue-500/10 text-blue-400 py-1.5 px-3 rounded-md text-center hover:bg-blue-500/20 transition-colors font-medium">
                        Upload Resume →
                      </div>
                    </>
                  )}
                </Link>

                {/* Skills Card */}
                <Link to="/roadmap" className="bg-[#111116] border border-[#26262f] rounded-2xl p-4 flex flex-col justify-between h-44 group hover:border-purple-500/40 transition-colors">
                  <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm mb-3">
                    <Zap size={16} /> Skills
                  </div>
                  {skillIntelligence?.skillGapReduction !== null ? (
                    <>
                      <div className="flex items-center gap-3">
                        <SmallCircularProgress value={skillIntelligence?.skillGapReduction || 0} color="#a855f7" />
                        <div>
                          <div className="text-lg font-bold text-white">{skillIntelligence?.skillsMissing?.length || 0}</div>
                          <div className="text-[10px] text-zinc-400">Skill Gaps Left</div>
                        </div>
                      </div>
                      <div className="mt-4 text-[10px] bg-purple-500/10 text-purple-400 py-1.5 px-3 rounded-md text-center hover:bg-purple-500/20 transition-colors font-medium">
                        Continue Learning →
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex-1 flex flex-col justify-center text-zinc-500 text-xs">
                        Not assessed yet
                      </div>
                      <div className="mt-4 text-[10px] bg-purple-500/10 text-purple-400 py-1.5 px-3 rounded-md text-center hover:bg-purple-500/20 transition-colors font-medium">
                        View Skills →
                      </div>
                    </>
                  )}
                </Link>

                {/* Interview Prep Card */}
                <Link to="/interview-prep" className="bg-[#111116] border border-[#26262f] rounded-2xl p-4 flex flex-col justify-between h-44 group hover:border-amber-500/40 transition-colors">
                  <div className="flex items-center gap-2 text-amber-500 font-semibold text-sm mb-3">
                    <BookOpen size={16} /> Interview Prep
                  </div>
                  {data?.hasInterview ? (
                    <>
                      <div className="flex items-center gap-3">
                        <SmallCircularProgress value={latestTimeline?.interviewScore || 0} color="#f59e0b" />
                        <div>
                          <div className="text-lg font-bold text-white">{latestTimeline?.interviewScore || 0}<span className="text-xs text-zinc-500">/100</span></div>
                          <div className="text-[10px] text-zinc-400">Average Score</div>
                        </div>
                      </div>
                      <div className="mt-4 text-[10px] bg-amber-500/10 text-amber-500 py-1.5 px-3 rounded-md text-center hover:bg-amber-500/20 transition-colors font-medium">
                        Start Practice →
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex-1 flex flex-col justify-center text-zinc-500 text-xs">
                        Not started
                      </div>
                      <div className="mt-4 text-[10px] bg-amber-500/10 text-amber-500 py-1.5 px-3 rounded-md text-center hover:bg-amber-500/20 transition-colors font-medium">
                        Start Practice →
                      </div>
                    </>
                  )}
                </Link>

                {/* Job Apps Card */}
                <Link to="/jobs" className="bg-[#111116] border border-[#26262f] rounded-2xl p-4 flex flex-col justify-between h-44 group hover:border-emerald-500/40 transition-colors">
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm mb-3">
                    <Briefcase size={16} /> Job Applications
                  </div>
                  {jobStats?.totalApplications > 0 ? (
                    <>
                      <div className="flex items-center gap-3">
                        <SmallCircularProgress value={jobStats?.successRate || 0} color="#10b981" />
                        <div>
                          <div className="text-lg font-bold text-white">{jobStats?.totalApplications || 0}</div>
                          <div className="text-[10px] text-zinc-400">Tracked Apps</div>
                        </div>
                      </div>
                      <div className="mt-4 text-[10px] bg-emerald-500/10 text-emerald-400 py-1.5 px-3 rounded-md text-center hover:bg-emerald-500/20 transition-colors font-medium">
                        View Applications →
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex-1 flex flex-col justify-center text-zinc-500 text-xs">
                        No applications tracked
                      </div>
                      <div className="mt-4 text-[10px] bg-emerald-500/10 text-emerald-400 py-1.5 px-3 rounded-md text-center hover:bg-emerald-500/20 transition-colors font-medium">
                        Explore Jobs →
                      </div>
                    </>
                  )}
                </Link>

              </div>
            </section>

            {/* Career Roadmap Mini */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#fafafa] flex items-center gap-2">
                    <Map className="text-pink-500" size={18} /> Career Roadmap
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">Follow a structured learning path to achieve your career goals</p>
                </div>
                <Link to="/roadmap" className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1">
                  View Full Roadmap <ArrowRight size={12} />
                </Link>
              </div>

              {roadmapStats && roadmapStats.totalTopics > 0 ? (
                <div className="bg-[#111116] border border-[#26262f] rounded-2xl p-6 flex flex-col md:flex-row items-center gap-8">
                  <div className="flex items-center gap-6 shrink-0">
                    <MediumCircularProgress value={roadmapStats.percentage || 0} color="#0ea5e9" />
                    <div>
                      <p className="text-xs text-zinc-400 mb-1">Your path to becoming a</p>
                      <h3 className="text-lg font-bold text-white mb-2">{data?.targetRole || 'Full Stack Developer'}</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-emerald-400">In Progress</span>
                        <span className="text-[10px] text-zinc-400">• {roadmapStats.completedTopics || 0} of {roadmapStats.totalTopics || 0} topics completed</span>
                      </div>
                      <div className="w-full bg-[#26262f] h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${roadmapStats.percentage || 0}%` }}></div>
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-px md:w-px md:h-20 bg-[#26262f] shrink-0"></div>
                  <div className="flex-1 w-full space-y-3">
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 size={14} className="text-emerald-400" /> <span className="text-zinc-300">Phase 1 Foundations</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Circle size={14} className="text-blue-500 fill-blue-500/20" /> <span className="text-white font-medium">Phase 2 Core</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Circle size={14} className="text-zinc-600" /> <span className="text-zinc-500">Phase 3 Advanced</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-[#111116] border border-[#26262f] rounded-2xl p-8 flex flex-col items-center justify-center text-center">
                  <Map size={32} className="text-[#3f3f46] mb-3" />
                  <p className="text-zinc-300 font-medium mb-1">Choose your career goal to build your roadmap.</p>
                  <p className="text-xs text-zinc-500 mb-4">You need a target role to generate a learning path.</p>
                  <Link to="/roadmap" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-sm font-medium transition-colors shadow-lg">
                    <Plus size={16} /> Create Roadmap
                  </Link>
                </div>
              )}
            </section>

            {/* Recent Activity Mini */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#fafafa] flex items-center gap-2">
                  <Clock className="text-purple-400" size={18} /> Recent Activity
                </h2>
              </div>
              
              {data?.recentActivity && data.recentActivity.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {data.recentActivity.slice(0, 3).map((activity, idx) => (
                    <Link to={activity.link} key={idx} className="bg-[#111116] border border-[#26262f] rounded-xl p-4 flex items-center justify-between group hover:bg-[#15151a] hover:border-blue-500/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-md ${activity.type === 'Resume' ? 'bg-blue-500/10 text-blue-400' : activity.type === 'Interview' ? 'bg-purple-500/10 text-purple-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                          {activity.type === 'Resume' ? <FileText size={16} /> : activity.type === 'Interview' ? <BookOpen size={16} /> : <Search size={16} />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">{activity.title}</p>
                          <p className="text-[10px] text-zinc-500">{new Date(activity.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <ArrowRight size={14} className="text-zinc-600 group-hover:text-blue-400 transition-colors" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="bg-[#111116] border border-[#26262f] rounded-xl p-6 flex flex-col items-center justify-center text-center">
                  <Clock size={24} className="text-[#3f3f46] mb-2" />
                  <p className="text-zinc-300 font-medium text-sm mb-1">No activity yet</p>
                  <p className="text-xs text-zinc-500 mb-4">Completed actions like analyzing resumes or applying to jobs will appear here.</p>
                  <Link to="/job-search" className="text-xs font-medium text-blue-400 hover:text-blue-300 bg-blue-500/10 px-3 py-1.5 rounded-md transition-colors">
                    Explore Jobs
                  </Link>
                </div>
              )}
            </section>

          </div>

          {/* Right Column */}
          <div className="space-y-6">
            
            {/* AI Career Coach Panel */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-[#fafafa] flex items-center gap-2">
                  <Sparkles className="text-emerald-400" size={18} /> AI Career Coach
                </h2>
                <span className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer">
                  See All <ArrowRight size={12} />
                </span>
              </div>
              <div className="bg-gradient-to-b from-[#161226] to-[#0f0e16] border border-[#2d234a] rounded-2xl p-6 relative overflow-hidden flex flex-col items-center text-center group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-blue-500"></div>
                
                {/* 3D Robot Placeholder / Icon */}
                <div className="w-24 h-24 mb-4 relative flex items-center justify-center">
                  <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full"></div>
                  <Sparkles size={48} className="text-purple-400 relative z-10" />
                </div>
                
                <h3 className="text-lg font-bold text-[#fafafa] mb-2">{coachAction.title}</h3>
                <p className="text-xs text-zinc-400 mb-6 leading-relaxed max-w-[200px]">
                  {coachAction.desc}
                </p>
                <Link to={coachAction.link} className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white rounded-lg font-medium text-sm transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] group-hover:shadow-[0_0_25px_rgba(168,85,247,0.5)]">
                  {coachAction.btnText} →
                </Link>
              </div>
            </section>

            {/* Recommended Jobs */}
            <section>
              <div className="flex items-center justify-between mb-4">
                 <h2 className="text-lg font-bold text-[#fafafa] flex items-center gap-2">
                  <Briefcase className="text-amber-500" size={18} /> Recommended Jobs
                </h2>
                <Link to="/job-search" className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1">
                  View All <ArrowRight size={12} />
                </Link>
              </div>
              
              <div className="space-y-3">
                {jobsLoading ? (
                  <div className="flex justify-center py-8 bg-[#111116] border border-[#26262f] rounded-2xl">
                    <Loader2 className="w-6 h-6 text-[#52525b] animate-spin" />
                  </div>
                ) : recommendedJobs.length > 0 ? (
                  recommendedJobs.map((job) => (
                    <div key={job._id || job.id} className="bg-[#111116] border border-[#26262f] rounded-xl p-4 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-white rounded-md flex items-center justify-center p-1 shrink-0 overflow-hidden">
                          {job.companyLogo ? (
                             <img src={job.companyLogo} alt={job.company} className="w-full h-full object-contain" />
                          ) : (
                             <span className="text-black font-black text-lg">{job.company?.[0] || 'C'}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[#fafafa] font-bold text-sm truncate">{job.title || job.role}</h4>
                          <p className="text-zinc-400 text-xs mt-0.5 truncate">{job.companyName || job.company}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-[10px] text-zinc-500 flex items-center gap-1"><MapPin size={10} /> {job.location || 'Remote'}</span>
                            <span className="text-[10px] text-zinc-500 flex items-center gap-1"><Briefcase size={10} /> Full-time</span>
                          </div>
                        </div>
                        <a href={job.url || job.applyLink || `/job-search/${job._id}`} target="_blank" rel="noreferrer" className="shrink-0 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-md transition-colors shadow-lg">
                          Apply →
                        </a>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 bg-[#111116] border border-[#26262f] rounded-xl">
                    <Briefcase size={24} className="mx-auto text-[#52525b] mb-2" />
                    <p className="text-zinc-400 text-xs px-4">Upload a resume to get personalized job recommendations.</p>
                  </div>
                )}
              </div>
            </section>
            
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
