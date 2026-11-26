import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Target, Activity, Calendar, ArrowRight, BrainCircuit, Sparkles, ChevronRight, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

const PerformanceDashboard = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/interview/history');
        const rawList = Array.isArray(response.data) ? response.data : (response.data?.data || []);
        // Format dates for charts
        const formattedHistory = rawList.map((item, index) => ({
          ...item,
          displayDate: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          attempt: `Int. ${index + 1}`
        }));
        setHistory(formattedHistory);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
          <p className="text-emerald-400 font-bold tracking-widest uppercase text-sm animate-pulse">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  const latestScore = history.length > 0 ? history[history.length - 1].overallScore : 0;
  const previousScore = history.length > 1 ? history[history.length - 2].overallScore : latestScore;
  const improvement = latestScore - previousScore;
  
  const avgConfidence = history.length > 0 ? Math.round(history.reduce((acc, curr) => acc + curr.confidenceScore, 0) / history.length) : 0;

  return (
    <div className="w-full min-h-screen font-sans text-slate-300 pb-20 pt-6">
      <main className="max-w-7xl mx-auto p-6">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-bold tracking-wider mb-2">
              <Activity size={16} /> CAREER TRAJECTORY
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
              Performance <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Analytics</span>
            </h1>
            <p className="text-slate-400 mt-2 max-w-xl">
              Track your mock interview progress, identify skill gaps, and measure your growth over time.
            </p>
          </div>
          <button 
            onClick={() => navigate('/interview-prep')}
            className="px-6 py-3 bg-slate-800/80 hover:bg-emerald-600 border border-slate-700/50 hover:border-emerald-500/50 rounded-xl font-bold text-white shadow-lg transition-all flex items-center gap-2 group"
          >
            New Interview
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.header>

        {history.length === 0 ? (
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-16 text-center shadow-2xl">
            <BrainCircuit size={64} className="mx-auto text-emerald-500/40 mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">No Interview Data Yet</h2>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
              Take your first AI mock interview to establish a baseline and start tracking your improvement.
            </p>
            <button 
              onClick={() => navigate('/interview-prep')}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-bold text-white shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
            >
              Start First Interview
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: Key Metrics & Chart */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Latest Score</p>
                    <Award className="text-emerald-400" size={20} />
                  </div>
                  <h3 className="text-4xl font-black text-white mb-2">{latestScore}<span className="text-xl text-slate-500 font-medium">/100</span></h3>
                  <p className={`text-sm font-bold flex items-center gap-1 ${improvement > 0 ? 'text-emerald-400' : improvement < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                    {improvement > 0 ? <TrendingUp size={14} /> : null}
                    {improvement > 0 ? `+${improvement} points` : improvement < 0 ? `${improvement} points` : 'No change'}
                  </p>
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 relative overflow-hidden group hover:border-cyan-500/30 transition-colors">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Avg Confidence</p>
                    <Target className="text-cyan-400" size={20} />
                  </div>
                  <h3 className="text-4xl font-black text-white mb-2">{avgConfidence}<span className="text-xl text-slate-500 font-medium">%</span></h3>
                  <p className="text-sm text-slate-400 font-medium">Based on webcam AI</p>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 relative overflow-hidden group hover:border-purple-500/30 transition-colors">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                  <div className="flex justify-between items-start mb-4 relative z-10">
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Interviews</p>
                    <Activity className="text-purple-400" size={20} />
                  </div>
                  <h3 className="text-4xl font-black text-white mb-2">{history.length}</h3>
                  <p className="text-sm text-slate-400 font-medium">Total sessions completed</p>
                </motion.div>
              </div>

              {/* Main Chart */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-xl">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <TrendingUp className="text-emerald-400" size={24} /> Growth Trajectory
                  </h2>
                </div>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="displayDate" stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} />
                      <YAxis stroke="#64748b" tick={{fill: '#64748b', fontSize: 12}} tickLine={false} axisLine={false} domain={['dataMin - 10', 100]} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                        itemStyle={{ color: '#10b981', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="overallScore" name="Overall Score" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                      <Area type="monotone" dataKey="technicalScore" name="Tech Score" stroke="#06b6d4" strokeWidth={2} fillOpacity={0} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Right Column: Timeline & Insights */}
            <div className="space-y-8">
              
              {/* AI Insights (based on latest) */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} className="bg-gradient-to-br from-slate-900 to-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                  <Sparkles className="text-emerald-400" size={20} /> AI Consistency Insights
                </h2>
                <div className="space-y-4">
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/30">
                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Top Strength</p>
                    <p className="text-emerald-300 text-sm font-medium">
                      {history[history.length - 1].strengths[0] || "General communication"}
                    </p>
                  </div>
                  <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/30">
                    <p className="text-xs text-slate-400 font-bold uppercase mb-1">Needs Focus</p>
                    <p className="text-yellow-300 text-sm font-medium">
                      {history[history.length - 1].weaknesses[0] || "Advanced edge cases"}
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* History Timeline */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 }} className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-xl max-h-[500px] overflow-y-auto custom-scrollbar">
                <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2 sticky top-0 bg-slate-900 pb-2 z-10">
                  <Calendar className="text-cyan-400" size={20} /> Interview History
                </h2>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-700 before:to-transparent">
                  
                  {[...history].reverse().map((item, idx) => (
                    <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-900 bg-slate-800 group-hover:bg-emerald-500 text-slate-400 group-hover:text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 transition-colors z-10">
                        <Award size={16} />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-slate-800/50 border border-slate-700/50 p-4 rounded-2xl group-hover:border-emerald-500/30 transition-colors">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold text-white text-sm">{item.role}</h4>
                          <span className="text-emerald-400 font-black">{item.overallScore}</span>
                        </div>
                        <p className="text-xs text-slate-400">{new Date(item.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}

                </div>
              </motion.div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default PerformanceDashboard;
