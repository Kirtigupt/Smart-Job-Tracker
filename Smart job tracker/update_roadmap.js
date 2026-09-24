const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/CareerRoadmap.jsx', 'utf8');

// 1. Add api import if not present (Wait, api isn't imported in CareerRoadmap.jsx, let's check. Yes, it's not in the imports).
if (!content.includes("import api from '../services/api';")) {
  content = content.replace("import { roadmapTrees }", "import api from '../services/api';\nimport { roadmapTrees }");
}

// 2. Add new state variables
const stateVars = `
  const [activeTopicDetails, setActiveTopicDetails] = useState(null);
  const [isLoadingTopic, setIsLoadingTopic] = useState(false);
  
  const [completedSubtopics, setCompletedSubtopics] = useState(() => {
    try {
      const saved = localStorage.getItem('aihirex_completed_subtopics');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('aihirex_completed_subtopics', JSON.stringify(completedSubtopics));
  }, [completedSubtopics]);
`;
content = content.replace("const [completedNodes, setCompletedNodes]", stateVars + "\n  const [completedNodes, setCompletedNodes]");

// 3. Update handleNodeClick to fetch data
const handleNodeClickLogic = `
  const handleNodeClick = async (node) => {
    setActiveNode(node);
    setIsLoadingTopic(true);
    setActiveTopicDetails(null);
    try {
      const response = await api.post('/roadmap/generate-topic', { domain: selectedDomain, topic: node.title });
      setActiveTopicDetails(response.data);
    } catch (err) {
      console.error("Failed to load topic details", err);
    } finally {
      setIsLoadingTopic(false);
    }
  };
`;
content = content.replace(/const handleNodeClick = \(node\) => \{\n\s*setActiveNode\(node\);\n\s*\};/, handleNodeClickLogic);

// 4. Update closePanel
content = content.replace(/const closePanel = \(\) => \{\n\s*setActiveNode\(null\);\n\s*\};/, `const closePanel = () => {
    setActiveNode(null);
    setActiveTopicDetails(null);
  };`);

// 5. Add toggleSubtopicCompletion
const toggleSubtopicLogic = `
  const toggleSubtopicCompletion = (topicTitle, subtopicTitle) => {
    setCompletedSubtopics(prev => {
      const topicProgress = prev[topicTitle] || [];
      if (topicProgress.includes(subtopicTitle)) {
        return { ...prev, [topicTitle]: topicProgress.filter(t => t !== subtopicTitle) };
      } else {
        return { ...prev, [topicTitle]: [...topicProgress, subtopicTitle] };
      }
    });
  };
`;
content = content.replace("const currentTree =", toggleSubtopicLogic + "\n  const currentTree =");

// 6. Rewrite the Panel Content
const newPanelContent = `
              {/* Panel Content */}
              <div className="p-6 space-y-8 flex-1 text-[#e5e5e5]">
                {isLoadingTopic ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-500"></div>
                    <div className="text-sm font-semibold text-blue-400 animate-pulse">Generating personalized learning path...</div>
                  </div>
                ) : activeTopicDetails ? (
                  <>
                    <section className="bg-[#111113] p-4 rounded-xl border border-[#262626]">
                      <h3 className="text-lg font-bold text-white mb-2">{activeTopicDetails.topic}</h3>
                      <p className="text-sm text-[#a3a3a3] leading-relaxed mb-4">{activeTopicDetails.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Estimated Time</div>
                          <Badge variant="outline" className="text-blue-400 border-blue-500/20 bg-blue-500/10">
                            <Clock size={12} className="mr-1" /> {activeTopicDetails.estimatedTime}
                          </Badge>
                        </div>
                        <div>
                          <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Difficulty</div>
                          <Badge variant="outline" className="text-purple-400 border-purple-500/20 bg-purple-500/10">
                            <Activity size={12} className="mr-1" /> {activeTopicDetails.difficulty}
                          </Badge>
                        </div>
                      </div>
                    </section>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <section className="bg-[#111113] p-4 rounded-xl border border-[#262626]">
                        <h4 className="text-xs font-bold text-[#fafafa] mb-3 uppercase tracking-wide flex items-center gap-2"><Target size={14} className="text-emerald-500"/> Prerequisites</h4>
                        <ul className="text-sm text-[#a3a3a3] list-disc pl-4 space-y-1">
                          {activeTopicDetails.prerequisites?.map((pre, i) => <li key={i}>{pre}</li>)}
                        </ul>
                      </section>
                      <section className="bg-[#111113] p-4 rounded-xl border border-[#262626]">
                        <h4 className="text-xs font-bold text-[#fafafa] mb-3 uppercase tracking-wide flex items-center gap-2"><Map size={14} className="text-orange-500"/> Real-World Uses</h4>
                        <ul className="text-sm text-[#a3a3a3] list-disc pl-4 space-y-1">
                          {activeTopicDetails.useCases?.map((uc, i) => <li key={i}>{uc}</li>)}
                        </ul>
                      </section>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-[#fafafa] uppercase tracking-wide mb-2 flex items-center gap-2">
                        <BookOpen size={16} className="text-blue-500" /> Learning Modules
                      </h3>
                      {activeTopicDetails.subtopics?.map((sub, i) => {
                        const isSubCompleted = (completedSubtopics[activeTopicDetails.topic] || []).includes(sub.title);
                        let badgeColor = "text-gray-400 border-gray-500/20 bg-gray-500/10";
                        if (sub.importance === "Must Learn") badgeColor = "text-red-400 border-red-500/20 bg-red-500/10";
                        if (sub.importance === "Interview Important") badgeColor = "text-blue-400 border-blue-500/20 bg-blue-500/10";
                        if (sub.importance === "Advanced") badgeColor = "text-purple-400 border-purple-500/20 bg-purple-500/10";

                        return (
                          <div key={i} className={\`p-4 rounded-xl border transition-all \${isSubCompleted ? 'bg-blue-500/5 border-blue-500/30' : 'bg-[#111113] border-[#262626]'}\`}>
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => toggleSubtopicCompletion(activeTopicDetails.topic, sub.title)}
                                  className={\`w-5 h-5 rounded-md flex items-center justify-center transition-colors border \${isSubCompleted ? 'bg-blue-500 border-blue-500' : 'bg-transparent border-[#3f3f46] hover:border-blue-500'}\`}
                                >
                                  {isSubCompleted && <CheckCircle size={14} className="text-white" />}
                                </button>
                                <h4 className="text-sm font-bold text-[#fafafa] m-0">{sub.title}</h4>
                              </div>
                              <Badge className={\`text-[10px] whitespace-nowrap \${badgeColor}\`}>{sub.importance}</Badge>
                            </div>
                            
                            <div className="ml-8 space-y-4">
                              <ul className="text-xs text-[#a3a3a3] list-disc pl-4 space-y-1">
                                {sub.concepts.map((concept, idx) => <li key={idx}>{concept}</li>)}
                              </ul>

                              {sub.resources?.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {sub.resources.map((res, idx) => (
                                    <a key={idx} href={res.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#1a1a1a] hover:bg-[#262626] border border-[#333] rounded text-[11px] font-medium text-[#d4d4d4] transition-colors no-underline">
                                      {res.type === 'video' ? <PlayCircle size={12} className="text-red-400" /> : <BookOpen size={12} className="text-blue-400" />}
                                      {res.title} <ExternalLink size={10} className="ml-0.5 opacity-50" />
                                    </a>
                                  ))}
                                </div>
                              )}

                              {sub.practiceQuestions?.length > 0 && (
                                <div className="bg-[#1a1a1a] p-3 rounded-lg border border-[#262626]">
                                  <div className="text-[10px] font-bold text-emerald-500 uppercase mb-1">Practice Question</div>
                                  <div className="text-xs text-[#d4d4d4]">{sub.practiceQuestions[0]}</div>
                                </div>
                              )}
                              
                              {sub.miniProjects?.length > 0 && (
                                <div className="bg-purple-500/10 p-3 rounded-lg border border-purple-500/20">
                                  <div className="text-[10px] font-bold text-purple-400 uppercase mb-1">Mini Project Idea</div>
                                  <div className="text-xs text-[#d4d4d4]">{sub.miniProjects[0]}</div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <p className="text-[#a3a3a3] text-sm">Select a topic to view personalized learning modules.</p>
                  </div>
                )}
              </div>
`;

// Replace the old panel content with the new one
const regex = /\{\/\*\s*Panel Content\s*\*\/\}([\s\S]*?)\{\/\*\s*Panel Footer Actions\s*\*\/\}/;
content = content.replace(regex, newPanelContent + "\n\n              {/* Panel Footer Actions */}");

fs.writeFileSync('frontend/src/pages/CareerRoadmap.jsx', content, 'utf8');
console.log('Successfully updated CareerRoadmap.jsx');
