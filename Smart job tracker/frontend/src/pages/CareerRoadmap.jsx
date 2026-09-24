import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map, Target, Clock, BookOpen, CheckCircle, ChevronRight, PlayCircle, ExternalLink, X, Activity, Award, Network, Rocket, Loader2, Code, ChevronDown, ChevronUp } from "lucide-react";
import api from "../services/api";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Input } from "../components/ui/Input";

const CareerRoadmap = () => {
  const [roadmap, setRoadmap] = useState(null);
  const [dsaBlueprint, setDsaBlueprint] = useState(null);
  const [viewMode, setViewMode] = useState('career'); // 'career' or 'dsa'
  const [expandedDSAGroups, setExpandedDSAGroups] = useState({});
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  
  const [targetRole, setTargetRole] = useState("");
  const [targetCompany, setTargetCompany] = useState("");

  const [activeNode, setActiveNode] = useState(null);

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      const [res, dsaRes] = await Promise.all([
        api.get('/roadmap').catch(() => ({ data: null })),
        api.get('/roadmap/dsa').catch(() => ({ data: null }))
      ]);
      if (res.data) setRoadmap(res.data);
      if (dsaRes.data) {
        setDsaBlueprint(dsaRes.data);
        // Expand first group by default
        if (dsaRes.data.length > 0) {
          setExpandedDSAGroups({ [dsaRes.data[0].group]: true });
        }
      }
    } catch (err) {
      console.log("No existing roadmap found or error.");
      setRoadmap(null);
    } finally {
      setLoading(false);
    }
  };

  const generateRoadmap = async () => {
    if (!targetRole) return alert("Target role is required");
    try {
      setGenerating(true);
      const res = await api.post('/roadmap/generate', { targetRole, targetCompany });
      setRoadmap(res.data);
      setShowGenerateModal(false);
    } catch (err) {
      console.error(err);
      alert("Failed to generate roadmap.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleComplete = async (nodeId, currentlyComplete, isDsa = false) => {
    try {
      if (isDsa) {
        const res = await api.put('/roadmap/dsa/complete', { nodeId, isComplete: !currentlyComplete });
        setRoadmap(prev => ({ ...prev, dsaCompletedNodes: res.data.dsaCompletedNodes }));
      } else {
        const res = await api.put('/roadmap/complete', { nodeId, isComplete: !currentlyComplete });
        setRoadmap(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="p-20 text-center text-white">Loading your career path...</div>;
  }

  if (!roadmap) {
    return (
      <div className="w-full pb-12 pt-6 flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-2xl px-6">
          <Badge variant="primary" className="mb-6 gap-2 px-3 py-1 text-sm bg-purple-500/10 text-purple-400 border border-purple-500/20 mx-auto">
            <Network size={16} /> Intelligent Career Ecosystem
          </Badge>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">Your AI-Powered Career Roadmap</h1>
          <p className="text-[#a3a3a3] text-lg mb-10">
            We will analyze your ATS Resume gaps and Interview weaknesses to generate a highly personalized skill tree from Beginner to Advanced, complete with curated YouTube tutorials, docs, and projects.
          </p>

          <Card className="p-8 bg-[#0a0a0a] border-[#262626]">
            <div className="space-y-4 text-left">
              <div>
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-2 block">Target Job Role</label>
                <Input placeholder="e.g. Senior Frontend Developer" value={targetRole} onChange={e => setTargetRole(e.target.value)} className="bg-[#111113]" />
              </div>
              <div>
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-2 block">Target Company (Optional)</label>
                <Input placeholder="e.g. Google, Amazon, Startup" value={targetCompany} onChange={e => setTargetCompany(e.target.value)} className="bg-[#111113]" />
              </div>
              <Button onClick={generateRoadmap} disabled={generating} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg mt-4">
                {generating ? <><Loader2 className="animate-spin mr-2" /> Architecting Your Roadmap...</> : <><Rocket className="mr-2" /> Generate Personalized Roadmap</>}
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const allNodes = [...(roadmap.beginnerNodes||[]), ...(roadmap.intermediateNodes||[]), ...(roadmap.advancedNodes||[]), ...(roadmap.improvementNodes||[])];
  const completedCount = roadmap.completedNodes?.length || 0;
  const progressPercent = Math.round((completedCount / (allNodes.length || 1)) * 100);

  let totalProjects = 0;
  allNodes.forEach(n => {
    totalProjects += (n.projects?.length || 0) + (n.projectSuggestions?.length || 0);
  });

  const renderLevel = (title, nodes, colorClass) => {
    if (!nodes || nodes.length === 0) return null;
    
    const completedInSection = nodes.filter(n => roadmap.completedNodes?.includes(n.id)).length;
    const sectionProgress = Math.round((completedInSection / nodes.length) * 100);

    return (
      <div className="mb-16 relative">
        <div className="flex justify-between items-end mb-8">
          <h3 className={`text-2xl font-bold flex items-center gap-3 ${colorClass}`}>
            <span className="w-8 h-8 rounded-full border-2 flex items-center justify-center bg-black/50 text-sm">✓</span>
            {title} Level
          </h3>
          <div className="text-right">
            <span className={`text-sm font-bold ${colorClass}`}>{sectionProgress}%</span>
            <span className="text-xs text-[#a3a3a3] ml-2 block">Completed</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10 pl-4 md:pl-10 border-l-2 border-[#262626]">
          {nodes.map(node => {
            const isCompleted = roadmap.completedNodes?.includes(node.id);
            return (
              <motion.div whileHover={{ scale: 1.02, y: -2 }} key={node.id}>
                <Card 
                  className={`cursor-pointer border transition-all duration-300 group overflow-hidden ${isCompleted ? 'bg-emerald-500/5 border-emerald-500/20 hover:border-emerald-500/50' : 'bg-[#111113] border-[#262626] hover:border-purple-500/50 hover:bg-[#1a1a1c]'}`}
                  onClick={() => setActiveNode(node)}
                >
                  <CardContent className="p-6 relative">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className={`font-bold text-lg transition-colors ${isCompleted ? 'text-emerald-400' : 'text-white group-hover:text-purple-400'}`}>{node.title}</h4>
                      {isCompleted ? <CheckCircle className="text-emerald-500" size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-[#3f3f46] group-hover:border-purple-500 transition-colors"></div>}
                    </div>
                    <p className="text-sm text-[#a3a3a3] line-clamp-2 mb-4 group-hover:text-slate-300 transition-colors">{node.description}</p>
                    <div className="flex justify-between items-center">
                      <div className="flex gap-3 text-xs font-medium">
                        <span className="flex items-center gap-1 text-purple-400 bg-purple-500/10 px-2 py-1 rounded-md"><Clock size={12}/> {node.timeEstimate}</span>
                        <span className="flex items-center gap-1 text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md"><BookOpen size={12}/> {node.resources?.length || 0} Resources</span>
                      </div>
                      <div className={`text-xs font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${isCompleted ? 'text-emerald-400' : 'text-purple-400'}`}>
                        Details <ChevronRight size={14} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  };

  const toggleProblemComplete = async (problemId, currentlyComplete) => {
    try {
      const res = await api.put('/roadmap/dsa/problem', { problemId, isComplete: !currentlyComplete });
      setRoadmap(prev => ({ 
        ...prev, 
        dsaCompletedProblems: res.data.dsaCompletedProblems,
        dsaStreak: res.data.dsaStreak 
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const renderDSA = () => {
    if (!dsaBlueprint) return null;

    let totalDSATopics = 0;
    let totalProblems = 0;
    const completedProblems = roadmap.dsaCompletedProblems || [];

    dsaBlueprint.forEach(group => {
      totalDSATopics += group.topics.length;
      group.topics.forEach(topic => {
         totalProblems += (topic.leetcode.easy.length + topic.leetcode.medium.length + topic.leetcode.hard.length);
      });
    });

    const problemsSolved = completedProblems.length;
    const dsaProgressPercent = Math.round((problemsSolved / (totalProblems || 1)) * 100);

    let placementStatus = 'Beginner';
    let statusColor = 'text-blue-400';
    let statusBg = 'bg-blue-500/10';
    if (problemsSolved >= 5) { placementStatus = 'Intermediate'; statusColor = 'text-yellow-400'; statusBg = 'bg-yellow-500/10'; }
    if (problemsSolved >= 15) { placementStatus = 'Interview Ready'; statusColor = 'text-purple-400'; statusBg = 'bg-purple-500/10'; }
    if (problemsSolved >= 25) { placementStatus = 'Placement Ready'; statusColor = 'text-emerald-400'; statusBg = 'bg-emerald-500/10'; }

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-[#0a0a0a] border-[#262626] p-6 flex flex-col justify-center">
            <h4 className="text-sm text-[#a3a3a3] font-bold uppercase tracking-wider mb-2">Topics</h4>
            <span className="text-3xl font-black text-white">{totalDSATopics}</span>
          </Card>
          <Card className="bg-[#0a0a0a] border-[#262626] p-6 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/10 rounded-bl-full"></div>
            <h4 className="text-sm text-[#a3a3a3] font-bold uppercase tracking-wider mb-2">Current Streak</h4>
            <span className="text-3xl font-black text-orange-400 flex items-center gap-2">
              {roadmap.dsaStreak || 0} Days <Award size={20}/>
            </span>
          </Card>
          <Card className="bg-[#0a0a0a] border-[#262626] p-6 flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-bl-full"></div>
            <h4 className="text-sm text-[#a3a3a3] font-bold uppercase tracking-wider mb-2">Problems Solved</h4>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-black text-blue-400">{problemsSolved}</span>
              <span className="text-sm text-[#a3a3a3] mb-1">/ {totalProblems}</span>
            </div>
            <div className="h-1.5 w-full bg-[#171717] rounded-full mt-3">
              <motion.div initial={{ width: 0 }} animate={{ width: `${dsaProgressPercent}%` }} className="h-full bg-blue-500 rounded-full" />
            </div>
          </Card>
          <Card className={`bg-[#0a0a0a] border-[#262626] p-6 flex flex-col justify-center border-b-4 ${statusColor.replace('text', 'border')}`}>
            <h4 className="text-sm text-[#a3a3a3] font-bold uppercase tracking-wider mb-2">Status</h4>
            <Badge className={`${statusBg} ${statusColor} text-sm px-3 py-1 w-fit border-0`}>{placementStatus}</Badge>
          </Card>
        </div>

        {dsaBlueprint.map((groupObj, gIdx) => {
          const isExpanded = expandedDSAGroups[groupObj.group];
          
          let groupTotalProblems = 0;
          let groupCompletedProblems = 0;

          groupObj.topics.forEach(topic => {
            const allProblems = [...topic.leetcode.easy, ...topic.leetcode.medium, ...topic.leetcode.hard];
            groupTotalProblems += allProblems.length;
            groupCompletedProblems += allProblems.filter(p => completedProblems.includes(p.id)).length;
          });

          const groupProgress = Math.round((groupCompletedProblems / (groupTotalProblems || 1)) * 100);

          return (
            <div key={gIdx} className="mb-6 border border-[#262626] rounded-xl overflow-hidden bg-[#0a0a0a]">
              <div 
                className="flex items-center justify-between p-5 cursor-pointer bg-[#111113] hover:bg-[#1a1a1c] transition-colors"
                onClick={() => setExpandedDSAGroups(prev => ({ ...prev, [groupObj.group]: !isExpanded }))}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold text-sm">
                    {gIdx + 1}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">{groupObj.group}</h3>
                    <p className="text-xs text-[#a3a3a3]">{groupObj.topics.length} Topics • {groupCompletedProblems}/{groupTotalProblems} Problems Solved</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-blue-400">{groupProgress}%</span>
                  {isExpanded ? <ChevronUp className="text-[#a3a3a3]" /> : <ChevronDown className="text-[#a3a3a3]" />}
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} 
                    animate={{ height: "auto", opacity: 1 }} 
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                      {groupObj.topics.map(topic => {
                        const allProbs = [...topic.leetcode.easy, ...topic.leetcode.medium, ...topic.leetcode.hard];
                        const solvedProbs = allProbs.filter(p => completedProblems.includes(p.id)).length;
                        const isCompleted = allProbs.length > 0 && solvedProbs === allProbs.length;

                        return (
                          <Card 
                            key={topic.id}
                            className={`cursor-pointer border transition-all duration-300 group ${isCompleted ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-[#111113] border-[#262626] hover:border-blue-500/50'}`}
                            onClick={() => setActiveNode({ ...topic, isDsa: true })}
                          >
                            <CardContent className="p-5 flex justify-between items-start">
                              <div>
                                <h4 className={`font-bold text-base mb-1 ${isCompleted ? 'text-emerald-400' : 'text-white'}`}>{topic.title}</h4>
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge className="bg-[#171717] text-[#a3a3a3] border-[#3f3f46] text-[10px]">{topic.difficulty}</Badge>
                                  <span className="text-xs text-[#a3a3a3]">{solvedProbs}/{allProbs.length} Problems</span>
                                </div>
                              </div>
                              {isCompleted ? <CheckCircle className="text-emerald-500 shrink-0 mt-1" size={18} /> : <div className="w-4 h-4 rounded-full border-2 border-[#3f3f46] group-hover:border-blue-500 transition-colors shrink-0 mt-1"></div>}
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="w-full pb-12 pt-6 flex">
      <main className={`flex-1 transition-all duration-500 ${activeNode ? 'mr-[450px]' : ''} max-w-5xl mx-auto px-6 space-y-8`}>
        
        {/* Header & Tabs */}
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <Badge variant="primary" className="mb-4 gap-2 px-3 py-1 text-sm bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Target size={16} /> Targeted for {roadmap.targetRole} {roadmap.targetCompany ? `at ${roadmap.targetCompany}` : ''}
              </Badge>
              <h1 className="text-4xl font-extrabold text-white m-0">Your Learning Paths</h1>
            </div>
            
            <div className="flex flex-col items-end gap-3">
              <Button onClick={() => setShowGenerateModal(true)} className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm px-4 py-2">
                <Rocket size={16} className="mr-2" /> Generate New Roadmap
              </Button>
              <div className="flex gap-2 bg-[#111113] p-1 rounded-lg border border-[#262626]">
                <button 
                  onClick={() => setViewMode('career')}
                  className={`px-4 py-2 rounded-md text-sm font-bold transition-all ${viewMode === 'career' ? 'bg-purple-600 text-white' : 'text-[#a3a3a3] hover:text-white'}`}
                >
                  Career Roadmap
                </button>
                <button 
                  onClick={() => setViewMode('dsa')}
                  className={`px-4 py-2 rounded-md text-sm font-bold transition-all flex items-center gap-2 ${viewMode === 'dsa' ? 'bg-blue-600 text-white' : 'text-[#a3a3a3] hover:text-white'}`}
                >
                  <Code size={16} /> DSA Mastery
                </button>
              </div>
            </div>
          </div>

          {viewMode === 'career' && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-[#0a0a0a] border-[#262626] p-5">
                <h4 className="text-xs font-bold text-[#a3a3a3] uppercase mb-1">Overall Progress</h4>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">{progressPercent}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#171717] rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${progressPercent}%` }} className="h-full bg-gradient-to-r from-purple-500 to-blue-500" />
                </div>
              </Card>
              <Card className="bg-[#0a0a0a] border-[#262626] p-5">
                <h4 className="text-xs font-bold text-[#a3a3a3] uppercase mb-1">Topics Mastered</h4>
                <span className="text-2xl font-black text-white">{completedCount} <span className="text-sm text-[#a3a3a3] font-normal">/ {allNodes.length}</span></span>
              </Card>
              <Card className="bg-[#0a0a0a] border-[#262626] p-5">
                <h4 className="text-xs font-bold text-[#a3a3a3] uppercase mb-1">Total Projects</h4>
                <span className="text-2xl font-black text-emerald-400">{totalProjects}</span>
              </Card>
              <Card className="bg-[#0a0a0a] border-[#262626] p-5">
                <h4 className="text-xs font-bold text-[#a3a3a3] uppercase mb-1">Skills Covered</h4>
                <span className="text-2xl font-black text-blue-400">{allNodes.length} Core Skills</span>
              </Card>
            </div>
          )}
        </motion.header>

        {/* Dynamic Render based on view mode */}
        <div className="mt-12">
          {viewMode === 'career' ? (
            <>
              {roadmap.improvementNodes?.length > 0 && renderLevel("Targeted Improvements", roadmap.improvementNodes, "text-amber-400 border-amber-500/30")}
              {renderLevel("Beginner", roadmap.beginnerNodes, "text-blue-400 border-blue-500/30")}
              {renderLevel("Intermediate", roadmap.intermediateNodes, "text-purple-400 border-purple-500/30")}
              {renderLevel("Advanced", roadmap.advancedNodes, "text-pink-400 border-pink-500/30")}
            </>
          ) : (
            renderDSA()
          )}
        </div>
      </main>

      {/* Side Panel */}
      <AnimatePresence>
        {activeNode && (
          <motion.div 
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 w-[450px] h-screen bg-[#0a0a0a] border-l border-[#262626] shadow-2xl overflow-y-auto z-50 flex flex-col"
          >
            <div className="p-6 border-b border-[#262626] flex justify-between items-start sticky top-0 bg-[#0a0a0a]/90 backdrop-blur-md z-10">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">{activeNode.title}</h2>
                <div className="flex items-center gap-3 text-sm font-medium text-[#a3a3a3]">
                  <span className="flex items-center gap-1"><Clock size={14}/> {activeNode.timeEstimate}</span>
                </div>
              </div>
              <button onClick={() => setActiveNode(null)} className="p-2 hover:bg-[#171717] rounded-full text-[#a3a3a3] hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex-1 space-y-8">
              <div>
                <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Why learn this?</h4>
                <p className="text-sm text-slate-300 leading-relaxed bg-[#111113] p-4 rounded-xl border border-[#262626] border-l-4 border-l-purple-500">
                  {activeNode.description || activeNode.explanation}
                </p>
              </div>

              {activeNode.youtubeEmbed && (
                <div className="rounded-xl overflow-hidden border border-[#262626] aspect-video">
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={activeNode.youtubeEmbed} 
                    title={`${activeNode.title} Tutorial`}
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen
                  ></iframe>
                </div>
              )}

              {activeNode.prerequisites && activeNode.prerequisites.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Prerequisites</h4>
                  <div className="flex flex-wrap gap-2">
                    {activeNode.prerequisites.map((req, i) => (
                      <span key={i} className="text-xs font-medium text-amber-400 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20">{req}</span>
                    ))}
                  </div>
                </div>
              )}

              {activeNode.objectives && activeNode.objectives.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Learning Objectives</h4>
                  <ul className="space-y-2">
                    {activeNode.objectives.map((obj, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                        <Target size={16} className="text-blue-400 mt-0.5 shrink-0" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeNode.isDsa && activeNode.leetcode && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">
                    Practice Problems
                  </h4>
                  
                  <div className="space-y-6">
                    {activeNode.leetcode.easy.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-emerald-400 block mb-3">EASY</span>
                        <div className="space-y-2">
                          {activeNode.leetcode.easy.map(prob => {
                            const isProbCompleted = roadmap.dsaCompletedProblems?.includes(prob.id);
                            return (
                              <div key={prob.id} className="flex flex-col p-3 rounded bg-[#111113] border border-[#262626] group">
                                <div className="flex items-center justify-between">
                                  <span className={`text-sm ${isProbCompleted ? 'text-emerald-400 line-through opacity-70' : 'text-slate-300'}`}>{prob.title}</span>
                                  <button onClick={() => toggleProblemComplete(prob.id, isProbCompleted)} className="p-1">
                                    {isProbCompleted ? <CheckCircle className="text-emerald-500" size={16} /> : <div className="w-4 h-4 rounded-full border-2 border-[#3f3f46] group-hover:border-emerald-500 transition-colors"></div>}
                                  </button>
                                </div>
                                {(prob.sheets.length > 0 || prob.companies.length > 0) && (
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    {prob.sheets.map(s => <Badge key={s} className="bg-orange-500/10 text-orange-400 border-orange-500/20 text-[9px] px-1 py-0">{s}</Badge>)}
                                    {prob.companies.slice(0,3).map(c => <Badge key={c} className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[9px] px-1 py-0">{c}</Badge>)}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                    {activeNode.leetcode.medium.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-yellow-400 block mb-3">MEDIUM</span>
                        <div className="space-y-2">
                          {activeNode.leetcode.medium.map(prob => {
                            const isProbCompleted = roadmap.dsaCompletedProblems?.includes(prob.id);
                            return (
                              <div key={prob.id} className="flex flex-col p-3 rounded bg-[#111113] border border-[#262626] group">
                                <div className="flex items-center justify-between">
                                  <span className={`text-sm ${isProbCompleted ? 'text-yellow-400 line-through opacity-70' : 'text-slate-300'}`}>{prob.title}</span>
                                  <button onClick={() => toggleProblemComplete(prob.id, isProbCompleted)} className="p-1">
                                    {isProbCompleted ? <CheckCircle className="text-yellow-500" size={16} /> : <div className="w-4 h-4 rounded-full border-2 border-[#3f3f46] group-hover:border-yellow-500 transition-colors"></div>}
                                  </button>
                                </div>
                                {(prob.sheets.length > 0 || prob.companies.length > 0) && (
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    {prob.sheets.map(s => <Badge key={s} className="bg-orange-500/10 text-orange-400 border-orange-500/20 text-[9px] px-1 py-0">{s}</Badge>)}
                                    {prob.companies.slice(0,3).map(c => <Badge key={c} className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[9px] px-1 py-0">{c}</Badge>)}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                    {activeNode.leetcode.hard.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-red-400 block mb-3">HARD</span>
                        <div className="space-y-2">
                          {activeNode.leetcode.hard.map(prob => {
                            const isProbCompleted = roadmap.dsaCompletedProblems?.includes(prob.id);
                            return (
                              <div key={prob.id} className="flex flex-col p-3 rounded bg-[#111113] border border-[#262626] group">
                                <div className="flex items-center justify-between">
                                  <span className={`text-sm ${isProbCompleted ? 'text-red-400 line-through opacity-70' : 'text-slate-300'}`}>{prob.title}</span>
                                  <button onClick={() => toggleProblemComplete(prob.id, isProbCompleted)} className="p-1">
                                    {isProbCompleted ? <CheckCircle className="text-red-500" size={16} /> : <div className="w-4 h-4 rounded-full border-2 border-[#3f3f46] group-hover:border-red-500 transition-colors"></div>}
                                  </button>
                                </div>
                                {(prob.sheets.length > 0 || prob.companies.length > 0) && (
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    {prob.sheets.map(s => <Badge key={s} className="bg-orange-500/10 text-orange-400 border-orange-500/20 text-[9px] px-1 py-0">{s}</Badge>)}
                                    {prob.companies.slice(0,3).map(c => <Badge key={c} className="bg-blue-500/10 text-blue-400 border-blue-500/20 text-[9px] px-1 py-0">{c}</Badge>)}
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeNode.documentation && activeNode.documentation.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Official Documentation</h4>
                  <div className="space-y-2">
                    {activeNode.documentation.map((doc, i) => (
                      <a key={i} href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-[#111113] border border-[#262626] hover:border-blue-500/50 hover:bg-[#171717] transition-all group">
                        <div className="flex items-center gap-3">
                          <BookOpen className="text-blue-500" size={18} />
                          <span className="text-sm font-medium text-slate-200 group-hover:text-white line-clamp-1">{doc.name}</span>
                        </div>
                        <ExternalLink size={14} className="text-[#a3a3a3] group-hover:text-white shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeNode.youtubePlaylists && activeNode.youtubePlaylists.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">YouTube Playlists</h4>
                  <div className="space-y-2">
                    {activeNode.youtubePlaylists.map((res, i) => (
                      <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-[#111113] border border-[#262626] hover:border-red-500/50 hover:bg-[#171717] transition-all group">
                        <div className="flex items-center gap-3">
                          <PlayCircle className="text-red-500" size={18} />
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-200 group-hover:text-white line-clamp-1">{res.title}</span>
                            <span className={`text-[10px] font-bold mt-1 uppercase w-fit px-1.5 py-0.5 rounded ${res.level === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-purple-500/10 text-purple-400'}`}>{res.level}</span>
                          </div>
                        </div>
                        <ExternalLink size={14} className="text-[#a3a3a3] group-hover:text-white shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeNode.practiceQuestions && activeNode.practiceQuestions.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Practice Platforms</h4>
                  <div className="space-y-2">
                    {activeNode.practiceQuestions.map((res, i) => (
                      <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-[#111113] border border-[#262626] hover:border-emerald-500/50 hover:bg-[#171717] transition-all group">
                        <div className="flex items-center gap-3">
                          <Code className="text-emerald-500" size={18} />
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-slate-200 group-hover:text-white line-clamp-1">{res.title}</span>
                            <span className="text-[10px] font-bold mt-1 text-[#a3a3a3] uppercase w-fit">{res.platform}</span>
                          </div>
                        </div>
                        <ExternalLink size={14} className="text-[#a3a3a3] group-hover:text-white shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {(!activeNode.documentation && activeNode.resources?.length > 0) && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Learning Resources</h4>
                  <div className="space-y-3">
                    {activeNode.resources.map((res, i) => (
                      <a key={i} href={res.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-lg bg-[#111113] border border-[#262626] hover:border-blue-500/50 hover:bg-[#171717] transition-all group">
                        <div className="flex items-center gap-3">
                          {res.type === 'youtube' ? <PlayCircle className="text-red-500" size={18} /> : <BookOpen className="text-blue-500" size={18} />}
                          <span className="text-sm font-medium text-slate-200 group-hover:text-white line-clamp-1">{res.title}</span>
                        </div>
                        <ExternalLink size={14} className="text-[#a3a3a3] group-hover:text-white shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeNode.projectSuggestions && activeNode.projectSuggestions.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Project Suggestions</h4>
                  <div className="space-y-3">
                    {activeNode.projectSuggestions.map((proj, i) => {
                      let bgDiff = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                      if (proj.difficulty === 'Intermediate') bgDiff = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                      if (proj.difficulty === 'Production-grade') bgDiff = "bg-red-500/10 text-red-400 border-red-500/20";
                      return (
                        <div key={i} className="flex flex-col gap-2 p-4 rounded-lg bg-[#111113] border border-[#262626]">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white">{proj.title}</span>
                            <Badge className={`${bgDiff} border text-[9px] px-1 py-0`}>{proj.difficulty}</Badge>
                          </div>
                          <span className="text-xs text-slate-300 leading-relaxed">{proj.description}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {(!activeNode.projectSuggestions && activeNode.projects?.length > 0) && (
                <div>
                  <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Mini-Projects</h4>
                  <div className="space-y-3">
                    {activeNode.projects.map((proj, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-[#111113] border border-[#262626]">
                        <Code className="text-purple-400 shrink-0 mt-0.5" size={16} />
                        <span className="text-sm text-slate-300">{proj}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#262626] bg-[#0a0a0a] sticky bottom-0">
              {(() => {
                const isCompleted = activeNode.isDsa 
                  ? (() => {
                      const allProbs = [...activeNode.leetcode.easy, ...activeNode.leetcode.medium, ...activeNode.leetcode.hard];
                      const solvedProbs = allProbs.filter(p => roadmap.dsaCompletedProblems?.includes(p.id)).length;
                      return allProbs.length > 0 && solvedProbs === allProbs.length;
                    })()
                  : roadmap.completedNodes?.includes(activeNode.id);
                  
                return (
                  <Button 
                    onClick={() => {
                       if (activeNode.isDsa) {
                         alert("Please toggle individual problems instead.");
                       } else {
                         toggleComplete(activeNode.id, isCompleted, false);
                       }
                    }}
                    className={`w-full text-lg py-6 flex items-center justify-center gap-2 ${isCompleted ? 'bg-[#171717] hover:bg-[#262626] text-white border border-[#3f3f46]' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}
                  >
                    {isCompleted ? (
                      <><CheckCircle size={20} className="text-emerald-500" /> Topic Mastered</>
                    ) : (
                      <><Award size={20} /> Mark Topic as Complete</>
                    )}
                  </Button>
                );
              })()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-[#0a0a0a] border border-[#262626] p-8 rounded-xl w-full max-w-lg relative shadow-2xl">
            <button onClick={() => setShowGenerateModal(false)} className="absolute top-4 right-4 text-[#a3a3a3] hover:text-white">
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2"><Rocket className="text-purple-500"/> Generate New Roadmap</h2>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-2 block">Quick Start Domains</label>
                <div className="flex flex-wrap gap-2">
                  {["Java Developer", "Full Stack Developer", "Data Scientist", "AI Engineer", "Backend Developer", "Cybersecurity Engineer"].map(role => (
                    <button 
                      key={role} 
                      onClick={() => setTargetRole(role)}
                      className={`text-xs px-3 py-1.5 rounded-md border transition-all ${targetRole === role ? 'bg-purple-600 border-purple-500 text-white' : 'bg-[#111113] border-[#262626] text-[#a3a3a3] hover:text-white hover:border-[#3f3f46]'}`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-2 block">Target Job Role</label>
                <Input placeholder="Search or type any domain..." value={targetRole} onChange={e => setTargetRole(e.target.value)} className="bg-[#111113] border-[#262626]" />
              </div>
              
              <div>
                <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-2 block">Target Company (Optional)</label>
                <Input placeholder="e.g. Google, Amazon, Startup" value={targetCompany} onChange={e => setTargetCompany(e.target.value)} className="bg-[#111113] border-[#262626]" />
              </div>
              
              <Button onClick={generateRoadmap} disabled={generating || !targetRole} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg mt-4 shadow-lg shadow-purple-500/20">
                {generating ? <><Loader2 className="animate-spin mr-2" /> Architecting Roadmap...</> : 'Generate Personalized Roadmap'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CareerRoadmap;
