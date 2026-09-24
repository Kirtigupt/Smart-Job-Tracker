import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { Target, Activity, FileText, CheckCircle, TrendingUp, AlertCircle, ArrowRight, Download, Zap, BrainCircuit, Sparkles, BookOpen, GraduationCap, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CircularProgress = ({ value, label, color }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg className="w-32 h-32 transform -rotate-90">
        <circle cx="64" cy="64" r={radius} stroke="#1f2937" strokeWidth="10" fill="transparent" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          stroke={color}
          strokeWidth="10"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-black text-white">{value}</span>
      </div>
      <span className="text-sm font-bold text-zinc-400 mt-2 uppercase tracking-wider">{label}</span>
    </div>
  );
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/analytics/progress');
        setData(res.data);
      } catch (error) {
        console.error('Failed to fetch unified analytics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const handleDownloadReport = async () => {
    try {
      const response = await api.get('/analytics/report', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Career_Report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Failed to download report', error);
      alert('Failed to generate report.');
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
       <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
       <p className="text-emerald-400 font-bold uppercase tracking-widest text-sm animate-pulse">Loading Command Center...</p>
    </div>
  );

  if (!data) return <div className="p-8 text-center text-red-400">Failed to load analytics.</div>;

  const { readinessScore, timelineData, skillIntelligence, roadmapStats, jobStats, aiInsights } = data;

  // Radar data for skills
  const radarData = [
    { subject: 'ATS Resumes', A: timelineData[timelineData.length - 1]?.atsScore || 0, fullMark: 100 },
    { subject: 'Interviews', A: timelineData[timelineData.length - 1]?.interviewScore || 0, fullMark: 100 },
    { subject: 'Learning', A: roadmapStats.percentage || 0, fullMark: 100 },
    { subject: 'Job Success', A: Math.min(jobStats.successRate * 5, 100) || 0, fullMark: 100 },
    { subject: 'Skill Growth', A: skillIntelligence.skillGapReduction || 0, fullMark: 100 },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-20 text-slate-200">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold tracking-wider mb-2">
            <Zap size={14} /> UNIFIED PROGRESS ENGINE
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Career Command Center</h1>
          <p className="text-zinc-400 mt-1">Holistic tracking of your journey from learning to landing.</p>
        </div>
        <button onClick={handleDownloadReport} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold transition-colors shadow-[0_0_15px_rgba(16,185,129,0.2)]">
          <Download size={18} /> Monthly Report
        </button>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Readiness */}
        <div className="lg:col-span-1 bg-[#111113] border border-[#262626] rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <h2 className="text-lg font-bold text-white mb-6">Job Readiness Score</h2>
          <CircularProgress 
            value={readinessScore} 
            label={aiInsights.readinessLabel} 
            color={readinessScore >= 80 ? '#10b981' : readinessScore >= 50 ? '#f59e0b' : '#ef4444'} 
          />
          <p className="text-xs text-zinc-500 text-center mt-6">Calculated from your ATS, Interview, and Learning progression.</p>
        </div>

        {/* Growth Timeline Chart */}
        <div className="lg:col-span-2 bg-[#111113] border border-[#262626] rounded-2xl p-6 relative">
          <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="text-blue-400" size={20} /> Longitudinal Growth Trajectory
          </h2>
          <div className="h-64 w-full">
            {timelineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorReadiness" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis dataKey="date" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#262626', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="readinessScore" name="Readiness Score" stroke="#10b981" strokeWidth={3} fill="url(#colorReadiness)" />
                  <Line type="monotone" dataKey="atsScore" name="ATS Score" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="interviewScore" name="Interview Score" stroke="#a855f7" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500">No longitudinal data yet.</div>
            )}
          </div>
        </div>

      </div>

      {/* Secondary Data Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* ATS Intelligence */}
        <div className="bg-[#111113] border border-[#262626] rounded-2xl p-5 hover:border-blue-500/30 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">ATS Health</p>
            <FileText className="text-blue-400" size={18} />
          </div>
          <h3 className="text-3xl font-black text-white">{timelineData[timelineData.length - 1]?.atsScore || 0}<span className="text-sm text-zinc-500">/100</span></h3>
          <p className="text-xs text-blue-400 mt-2 flex items-center gap-1">Based on latest resume</p>
        </div>

        {/* Skill Gap Reduction */}
        <div className="bg-[#111113] border border-[#262626] rounded-2xl p-5 hover:border-emerald-500/30 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Skill Gap Reduced</p>
            <BrainCircuit className="text-emerald-400" size={18} />
          </div>
          <h3 className="text-3xl font-black text-white">{skillIntelligence.skillGapReduction}<span className="text-sm text-zinc-500">%</span></h3>
          <p className="text-xs text-zinc-400 mt-2">{skillIntelligence.skillsMissing.length} skills still missing</p>
        </div>

        {/* Roadmap Progress */}
        <div className="bg-[#111113] border border-[#262626] rounded-2xl p-5 hover:border-purple-500/30 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Learning Progress</p>
            <GraduationCap className="text-purple-400" size={18} />
          </div>
          <h3 className="text-3xl font-black text-white">{roadmapStats.percentage}<span className="text-sm text-zinc-500">%</span></h3>
          <p className="text-xs text-zinc-400 mt-2">{roadmapStats.completedTopics} / {roadmapStats.totalTopics} topics mastered</p>
        </div>

        {/* Job Funnel */}
        <div className="bg-[#111113] border border-[#262626] rounded-2xl p-5 hover:border-amber-500/30 transition-colors">
          <div className="flex justify-between items-start mb-4">
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Success Rate</p>
            <Briefcase className="text-amber-400" size={18} />
          </div>
          <h3 className="text-3xl font-black text-white">{jobStats.successRate}<span className="text-sm text-zinc-500">%</span></h3>
          <p className="text-xs text-zinc-400 mt-2">{jobStats.offers} offers from {jobStats.applied} apps</p>
        </div>

      </div>

      {/* Bottom Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Radar Balance */}
        <div className="bg-[#111113] border border-[#262626] rounded-2xl p-6">
           <h2 className="text-sm font-bold text-white mb-4">Profile Balance</h2>
           <div className="h-48 w-full flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#262626" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="You" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                </RadarChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* AI Insights & Strengths */}
        <div className="lg:col-span-2 bg-gradient-to-br from-[#111113] to-[#1a1a1d] border border-[#262626] rounded-2xl p-6 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
           <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
             <Sparkles className="text-blue-400" size={20} /> Smart Recommendations
           </h2>
           
           <div className="bg-black/50 p-4 rounded-xl border border-[#262626] mb-4">
             <p className="text-zinc-300 text-sm leading-relaxed border-l-2 border-emerald-500 pl-3">
               {aiInsights.recommendation}
             </p>
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#111113] border border-[#262626] rounded-xl p-4">
                <p className="text-xs font-bold text-zinc-500 uppercase mb-2">Core Strengths</p>
                <div className="flex flex-wrap gap-2">
                  {aiInsights.strengths.map((s, i) => <span key={i} className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-xs">{s}</span>)}
                </div>
              </div>
              <div className="bg-[#111113] border border-[#262626] rounded-xl p-4">
                <p className="text-xs font-bold text-zinc-500 uppercase mb-2">Key Weaknesses</p>
                <div className="flex flex-wrap gap-2">
                  {aiInsights.weaknesses.map((w, i) => <span key={i} className="px-2 py-1 bg-amber-500/10 text-amber-400 rounded text-xs">{w}</span>)}
                </div>
              </div>
           </div>
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
