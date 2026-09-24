const fs = require('fs');

const componentStr = `import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Map, Target, Clock, BookOpen, CheckCircle, ChevronRight, PlayCircle, ExternalLink, X, Activity, Award, Network, Rocket, Loader2 } from "lucide-react";
import api from "../services/api";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Input } from "../components/ui/Input";

const CareerRoadmap = () => {
  const [roadmap, setRoadmap] = useState(null);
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
      const res = await api.get('/roadmap');
      setRoadmap(res.data);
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
    } catch (err) {
      console.error(err);
      alert("Failed to generate roadmap.");
    } finally {
      setGenerating(false);
    }
  };

  const toggleComplete = async (nodeId, currentlyComplete) => {
    try {
      const res = await api.put('/roadmap/complete', { nodeId, isComplete: !currentlyComplete });
      setRoadmap(res.data);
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

  const allNodes = [...(roadmap.beginnerNodes||[]), ...(roadmap.intermediateNodes||[]), ...(roadmap.advancedNodes||[])];
  const completedCount = roadmap.completedNodes?.length || 0;
  const progressPercent = Math.round((completedCount / (allNodes.length || 1)) * 100);

  const renderLevel = (title, nodes, colorClass) => {
    if (!nodes || nodes.length === 0) return null;
    return (
      <div className="mb-16 relative">
        <h3 className={\`text-2xl font-bold mb-8 flex items-center gap-3 \${colorClass}\`}>
          <span className="w-8 h-8 rounded-full border-2 flex items-center justify-center bg-black/50 text-sm">✓</span>
          {title} Level
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10 pl-4 md:pl-10 border-l-2 border-[#262626]">
          {nodes.map(node => {
            const isCompleted = roadmap.completedNodes?.includes(node.id);
            return (
              <motion.div whileHover={{ scale: 1.02 }} key={node.id}>
                <Card 
                  className={\`cursor-pointer border transition-all duration-300 \${isCompleted ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-[#111113] border-[#262626] hover:border-purple-500/50'}\`}
                  onClick={() => setActiveNode(node)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className={\`font-bold text-lg \${isCompleted ? 'text-emerald-400' : 'text-white'}\`}>{node.title}</h4>
                      {isCompleted ? <CheckCircle className="text-emerald-500" size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-[#3f3f46]"></div>}
                    </div>
                    <p className="text-sm text-[#a3a3a3] line-clamp-2 mb-4">{node.description}</p>
                    <div className="flex gap-3 text-xs font-medium">
                      <span className="flex items-center gap-1 text-purple-400 bg-purple-500/10 px-2 py-1 rounded-md"><Clock size={12}/> {node.timeEstimate}</span>
                      <span className="flex items-center gap-1 text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md"><BookOpen size={12}/> {node.resources?.length || 0} Resources</span>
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

  return (
    <div className="w-full pb-12 pt-6 flex">
      <main className={\`flex-1 transition-all duration-500 \${activeNode ? 'mr-[450px]' : ''} max-w-5xl mx-auto px-6 space-y-8\`}>
        
        {/* Header & Progress */}
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <Badge variant="primary" className="mb-4 gap-2 px-3 py-1 text-sm bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Target size={16} /> Targeted for {roadmap.targetRole} {roadmap.targetCompany ? \`at \${roadmap.targetCompany}\` : ''}
              </Badge>
              <h1 className="text-4xl font-extrabold text-white m-0">Your Career Roadmap</h1>
            </div>
            <Button variant="outline" onClick={() => setRoadmap(null)} className="border-[#262626] text-[#a3a3a3] hover:text-white">
              Regenerate
            </Button>
          </div>

          <Card className="bg-[#0a0a0a] border-[#262626] p-6">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h3 className="text-white font-bold text-lg mb-1">Overall Progress</h3>
                <p className="text-sm text-[#a3a3a3]">{completedCount} of {allNodes.length} topics mastered</p>
              </div>
              <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">{progressPercent}%</span>
            </div>
            <div className="h-3 w-full bg-[#171717] rounded-full overflow-hidden mt-4">
              <motion.div 
                initial={{ width: 0 }} animate={{ width: \`\${progressPercent}%\` }} transition={{ duration: 1 }}
                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full"
              />
            </div>
          </Card>
        </motion.header>

        {/* Tree Render */}
        <div className="mt-12">
          {renderLevel("Beginner", roadmap.beginnerNodes, "text-blue-400 border-blue-500/30")}
          {renderLevel("Intermediate", roadmap.intermediateNodes, "text-purple-400 border-purple-500/30")}
          {renderLevel("Advanced", roadmap.advancedNodes, "text-pink-400 border-pink-500/30")}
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
                  {activeNode.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-3">Key Objectives</h4>
                <ul className="space-y-2">
                  {(activeNode.objectives || []).map((obj, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-300">
                      <Target size={16} className="text-blue-400 mt-0.5 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {activeNode.resources?.length > 0 && (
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

              {activeNode.projects?.length > 0 && (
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
              <Button 
                onClick={() => toggleComplete(activeNode.id, roadmap.completedNodes?.includes(activeNode.id))}
                className={\`w-full text-lg py-6 flex items-center justify-center gap-2 \${roadmap.completedNodes?.includes(activeNode.id) ? 'bg-[#171717] hover:bg-[#262626] text-white border border-[#3f3f46]' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}\`}
              >
                {roadmap.completedNodes?.includes(activeNode.id) ? (
                  <><CheckCircle size={20} className="text-emerald-500" /> Mark as Incomplete</>
                ) : (
                  <><Award size={20} /> Mark Topic as Complete</>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CareerRoadmap;
`;

fs.writeFileSync('frontend/src/pages/CareerRoadmap.jsx', componentStr, 'utf8');
console.log('Successfully updated CareerRoadmap.jsx');
