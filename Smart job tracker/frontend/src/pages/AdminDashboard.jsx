import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend
} from 'recharts';
import { Users, Target, TrendingUp, Award, Search, Filter, Download, ArrowUpRight } from 'lucide-react';

// --- MOCK DATA GENERATOR ---
const generateMockCandidates = (count) => {
  const roles = ['Frontend Engineer', 'Backend Engineer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer'];
  const recommendations = ['Strong Hire', 'Hire', 'Needs Improvement'];
  const names = ['Alex Rivera', 'Jordan Lee', 'Taylor Smith', 'Casey Morgan', 'Riley Chen', 'Sam Wilson', 'Jamie Fox', 'Drew Patel', 'Avery Davis', 'Quinn Kim'];
  
  return Array.from({ length: count }).map((_, i) => {
    const role = roles[Math.floor(Math.random() * roles.length)];
    const overallScore = Math.floor(Math.random() * 40) + 55; // 55-95
    let recommendation = 'Needs Improvement';
    if (overallScore >= 85) recommendation = 'Strong Hire';
    else if (overallScore >= 70) recommendation = 'Hire';

    return {
      id: `CAND-${1000 + i}`,
      name: names[Math.floor(Math.random() * names.length)] + ` ${Math.floor(Math.random() * 100)}`,
      role,
      appliedDate: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      atsScore: Math.floor(Math.random() * 30) + 65,
      technicalScore: overallScore + Math.floor(Math.random() * 10 - 5),
      communicationScore: overallScore + Math.floor(Math.random() * 15 - 5),
      confidenceScore: overallScore + Math.floor(Math.random() * 15 - 5),
      overallScore,
      recommendation
    };
  });
};

const MOCK_CANDIDATES = generateMockCandidates(54);

// Chart Data
const trendData = [
  { month: 'Jan', candidates: 45, hires: 12 },
  { month: 'Feb', candidates: 52, hires: 15 },
  { month: 'Mar', candidates: 38, hires: 10 },
  { month: 'Apr', candidates: 65, hires: 22 },
  { month: 'May', candidates: 84, hires: 28 },
  { month: 'Jun', candidates: 70, hires: 20 },
];

const radarData = [
  { subject: 'System Design', Frontend: 65, Backend: 90, Data: 70, fullMark: 100 },
  { subject: 'Algorithms', Frontend: 75, Backend: 85, Data: 95, fullMark: 100 },
  { subject: 'Communication', Frontend: 90, Backend: 70, Data: 75, fullMark: 100 },
  { subject: 'Confidence', Frontend: 85, Backend: 80, Data: 70, fullMark: 100 },
  { subject: 'Architecture', Frontend: 60, Backend: 95, Data: 65, fullMark: 100 },
];

const AdminDashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [recFilter, setRecFilter] = useState('All');

  // Aggregated Stats
  const totalCandidates = MOCK_CANDIDATES.length;
  const avgATS = Math.round(MOCK_CANDIDATES.reduce((acc, c) => acc + c.atsScore, 0) / totalCandidates);
  const avgInterview = Math.round(MOCK_CANDIDATES.reduce((acc, c) => acc + c.overallScore, 0) / totalCandidates);
  const strongHires = MOCK_CANDIDATES.filter(c => c.recommendation === 'Strong Hire').length;
  const hireRate = Math.round((strongHires / totalCandidates) * 100);

  // Filtered Table Data
  const filteredCandidates = useMemo(() => {
    return MOCK_CANDIDATES.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'All' || c.role === roleFilter;
      const matchesRec = recFilter === 'All' || c.recommendation === recFilter;
      return matchesSearch && matchesRole && matchesRec;
    }).sort((a, b) => b.overallScore - a.overallScore);
  }, [searchTerm, roleFilter, recFilter]);

  const uniqueRoles = ['All', ...new Set(MOCK_CANDIDATES.map(c => c.role))];

  const getRecBadge = (rec) => {
    if (rec === 'Strong Hire') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
    if (rec === 'Hire') return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
    return 'bg-red-500/20 text-red-400 border-red-500/50';
  };

  return (
    <div className="w-full min-h-screen font-sans text-slate-300 pb-12 pt-6">
      <main className="max-w-7xl mx-auto p-6 space-y-8 animate-fade-in-up">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
                <Users size={24} />
              </div>
              Recruitment Command Center
            </h1>
            <p className="text-slate-400 mt-1 ml-12">Enterprise ATS & Interview Analytics Platform</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold transition-colors">
            <Download size={18} />
            Export Report
          </button>
        </div>

        {/* Top Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard title="Total Candidates Analyzed" value={totalCandidates} trend="+12% this month" icon={Users} />
          <MetricCard title="Average ATS Match Score" value={`${avgATS}%`} trend="+5% vs last quarter" icon={Target} />
          <MetricCard title="Average AI Interview Score" value={`${avgInterview}/100`} trend="-2% vs last quarter" icon={TrendingUp} />
          <MetricCard title="Top Tier Conversion Rate" value={`${hireRate}%`} subtitle={`${strongHires} Strong Hires`} icon={Award} highlight />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Area Chart */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 lg:col-span-2 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-6">Candidate Pipeline Volume</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCands" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Area type="monotone" dataKey="candidates" name="Total Candidates" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorCands)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-2">Skill Breakdown by Role</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Backend" dataKey="Backend" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                  <Radar name="Frontend" dataKey="Frontend" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Candidate Database Table */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="p-6 border-b border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h3 className="text-xl font-bold text-white">Candidate Database</h3>
            
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search candidates..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
              
              <div className="flex items-center gap-2 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2">
                <Filter size={16} className="text-slate-500" />
                <select 
                  value={roleFilter} 
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-transparent text-sm text-slate-300 focus:outline-none cursor-pointer"
                >
                  {uniqueRoles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>

              <select 
                value={recFilter} 
                onChange={(e) => setRecFilter(e.target.value)}
                className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Strong Hire">Strong Hire</option>
                <option value="Hire">Hire</option>
                <option value="Needs Improvement">Needs Improvement</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 uppercase bg-slate-800/50 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Candidate</th>
                  <th className="px-6 py-4 font-semibold">Applied</th>
                  <th className="px-6 py-4 font-semibold">ATS Match</th>
                  <th className="px-6 py-4 font-semibold">AI Interview</th>
                  <th className="px-6 py-4 font-semibold">Recommendation</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredCandidates.length > 0 ? (
                  filteredCandidates.map((candidate) => (
                    <tr key={candidate.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-200">{candidate.name}</div>
                        <div className="text-xs text-slate-500">{candidate.role} • {candidate.id}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-400">{candidate.appliedDate}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-800 rounded-full h-1.5">
                            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${candidate.atsScore}%` }}></div>
                          </div>
                          <span className="font-mono text-slate-300">{candidate.atsScore}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-800 rounded-full h-1.5">
                            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${candidate.overallScore}%` }}></div>
                          </div>
                          <span className="font-mono text-slate-300">{candidate.overallScore}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md border ${getRecBadge(candidate.recommendation)}`}>
                          {candidate.recommendation}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-slate-400 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors">
                          <ArrowUpRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                      No candidates match your search filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};

const MetricCard = ({ title, value, trend, subtitle, icon: Icon, highlight }) => (
  <div className={`bg-slate-900/60 border ${highlight ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'border-slate-800'} rounded-3xl p-6 relative overflow-hidden`}>
    {highlight && <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>}
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-sm font-semibold text-slate-400 w-2/3">{title}</h3>
      <div className={`p-2 rounded-xl ${highlight ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
        <Icon size={20} />
      </div>
    </div>
    <div className="space-y-1">
      <h2 className="text-4xl font-black text-white">{value}</h2>
      {trend && <p className="text-xs text-emerald-400 font-medium">{trend}</p>}
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
    </div>
  </div>
);

export default AdminDashboard;
