import { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Briefcase, Target, Award, AlertCircle, Lightbulb, Edit2, Check, Calendar, Clock, Building2, PenTool } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = new Date(targetDate) - new Date();
      if (difference <= 0) return 'Interview Time!';
      
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      
      if (days > 0) return `${days}d ${hours}h left`;
      return `${hours}h ${minutes}m left`;
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 60000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return <span>{timeLeft}</span>;
};

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get('/jobs/analytics');
        setAnalytics(res.data);
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-400">Loading dashboard...</div>;
  if (!analytics) return <div className="p-8 text-center text-red-400">Failed to load data</div>;

  const { totalApplications, statusCounts, interviewRate, successRate, trends, insights, upcomingInterviews } = analytics;

  const handleUpdateGoal = async () => {
    if (!newGoal || isNaN(newGoal) || Number(newGoal) <= 0) return;
    try {
      await api.put('/auth/profile', { weeklyGoal: Number(newGoal) });
      setAnalytics(prev => ({ ...prev, weeklyGoal: Number(newGoal) }));
      setIsEditingGoal(false);
    } catch (error) {
      console.error('Failed to update weekly goal', error);
    }
  };

  const pieData = [
    { name: 'Applied', value: statusCounts.applied, color: '#3b82f6' },
    { name: 'Interview', value: statusCounts.interviews, color: '#f59e0b' },
    { name: 'Offer', value: statusCounts.offers, color: '#10b981' },
    { name: 'Rejected', value: statusCounts.rejections, color: '#ef4444' },
  ].filter(item => item.value > 0);

  const StatCard = ({ title, value, subtitle, icon: Icon, colorClass }) => (
    <div className="glass-card flex items-center gap-4">
      <div className={`p-4 rounded-xl ${colorClass}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <h3 className="text-2xl font-bold text-slate-100">{value}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-slate-400 mt-1">Track your job search progress</p>
      </div>

      {/* Top Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly Goal Tracker */}
        <div className="glass-card flex flex-col justify-center">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
              <Target size={20} className="text-blue-400" /> Weekly Goal Progress
            </h3>
            <div className="flex items-center gap-2">
              {isEditingGoal ? (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-sm text-white w-16"
                    autoFocus
                  />
                  <button onClick={handleUpdateGoal} className="text-emerald-400 hover:text-emerald-300">
                    <Check size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-400">
                    {analytics.appliedThisWeek} / {analytics.weeklyGoal} Jobs
                  </span>
                  <button 
                    onClick={() => { setNewGoal(analytics.weeklyGoal); setIsEditingGoal(true); }}
                    className="text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="w-full bg-slate-700/50 rounded-full h-3 mb-1 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-3 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${Math.min((analytics.appliedThisWeek / (analytics.weeklyGoal || 1)) * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-500 text-right">
            {analytics.appliedThisWeek >= analytics.weeklyGoal 
              ? "Goal reached! Great job!" 
              : `${analytics.weeklyGoal - analytics.appliedThisWeek} more to reach your weekly goal`}
          </p>
        </div>

        {/* Upcoming Interviews */}
        <div className="glass-card flex flex-col">
          <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-purple-400" /> Upcoming Interviews
          </h3>
          <div className="flex-1 overflow-y-auto space-y-3 max-h-[200px] pr-2 custom-scrollbar">
            {upcomingInterviews && upcomingInterviews.length > 0 ? (
              upcomingInterviews.map((interview, idx) => {
                const interviewDate = new Date(interview.interviewDate);
                const isWithin24h = (interviewDate - new Date()) < 24 * 60 * 60 * 1000 && (interviewDate - new Date()) > 0;
                
                return (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-lg border transition-colors ${
                      isWithin24h 
                        ? 'bg-purple-500/10 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                        : 'bg-slate-800/50 border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Building2 size={16} className={isWithin24h ? "text-purple-400" : "text-slate-400"} />
                        <span className="font-medium text-slate-200">{interview.company}</span>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-semibold ${isWithin24h ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-700 text-slate-300'}`}>
                        <CountdownTimer targetDate={interview.interviewDate} />
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>{interviewDate.toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>{interviewDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 pb-4">
                No upcoming interviews scheduled
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Applications" 
          value={totalApplications} 
          icon={Briefcase} 
          colorClass="bg-blue-500/20 text-blue-400"
        />
        <StatCard 
          title="Interviews" 
          value={statusCounts.interviews} 
          subtitle={`${interviewRate}% interview rate`}
          icon={Target} 
          colorClass="bg-amber-500/20 text-amber-400"
        />
        <StatCard 
          title="Offers" 
          value={statusCounts.offers} 
          subtitle={`${successRate}% success rate`}
          icon={Award} 
          colorClass="bg-emerald-500/20 text-emerald-400"
        />
        <StatCard 
          title="Rejections" 
          value={statusCounts.rejections} 
          icon={AlertCircle} 
          colorClass="bg-red-500/20 text-red-400"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="glass-card lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Application Trends</h3>
          <div className="h-[300px]">
            {trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Area type="monotone" dataKey="total" name="Applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500">Not enough data to show trends</div>
            )}
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass-card">
          <h3 className="text-lg font-semibold text-slate-200 mb-4">Application Status</h3>
          <div className="h-[300px]">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500">No applications yet</div>
            )}
          </div>
        </div>
      </div>

      {/* AI Insights & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {insights.length > 0 && (
          <div className="glass-card border-l-4 border-l-blue-500 bg-blue-500/5">
            <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center gap-2">
              <Lightbulb size={20} /> Smart Insights
            </h3>
            <ul className="space-y-2">
              {insights.map((insight, idx) => (
                <li key={idx} className="text-slate-300 flex items-start gap-2">
                  <span className="text-blue-500 mt-1">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="glass-card border-l-4 border-l-emerald-500 bg-emerald-500/5 flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-emerald-400 mb-2 flex items-center gap-2">
            <PenTool size={20} /> AI-Powered Resume Builder
          </h3>
          <p className="text-slate-300 mb-4 text-sm">
            Build an ATS-optimized resume from scratch and seamlessly inject it into your upcoming Mock Interviews for highly personalized technical questions.
          </p>
          <Link to="/resume-builder" className="inline-block text-center px-4 py-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 font-semibold rounded-lg transition-colors border border-emerald-500/30">
            Build New Resume
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
