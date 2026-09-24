const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/ResumeEditor.jsx', 'utf8');

// 1. We need to add the ATS tab rendering inside the sidebar
// It goes right after `activeTab === "design" && (...)`

const atsTabRegex = /\{activeTab === "design" && \([\s\S]*?\}\)[\s\S]*?<\/div>[\s\S]*?<\/div>/;

const atsComponent = `
            {activeTab === "ats" && (
              <div className="space-y-6">
                <div className="bg-[#111113] border border-[#262626] rounded-lg p-4">
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                    <Target size={16} className="text-blue-400" /> Target Job Role
                  </h3>
                  <Input 
                    placeholder="e.g. Senior Frontend Developer" 
                    value={atsJobRole}
                    onChange={(e) => setAtsJobRole(e.target.value)}
                    className="mb-3 bg-[#0a0a0a]"
                  />
                  <textarea 
                    placeholder="Paste Job Description (Optional)" 
                    value={atsJobDescription}
                    onChange={(e) => setAtsJobDescription(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#262626] rounded-md p-2 text-sm text-white min-h-[80px] mb-3"
                  />
                  <Button 
                    onClick={runAtsAnalysis} 
                    disabled={atsLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {atsLoading ? "Analyzing Resume..." : (atsFeedback ? "Re-Run Analysis" : "Run ATS Analysis")}
                  </Button>
                </div>

                {atsLoading && (
                  <div className="flex flex-col items-center justify-center py-10 space-y-4">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm text-[#a3a3a3]">Scanning with AI...</p>
                  </div>
                )}

                {!atsLoading && atsFeedback && (
                  <div className="space-y-6 pb-20">
                    {/* Top Scores */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-[#111113] border border-[#262626] rounded-xl p-4 flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-bl-full"></div>
                        <svg width="80" height="80" className="transform -rotate-90">
                          <circle cx="40" cy="40" r="36" stroke="#262626" strokeWidth="8" fill="none" />
                          <circle cx="40" cy="40" r="36" stroke={atsFeedback.score > 75 ? "#10b981" : atsFeedback.score > 50 ? "#f59e0b" : "#ef4444"} strokeWidth="8" fill="none" strokeDasharray="226" strokeDashoffset={226 - (226 * atsFeedback.score) / 100} className="transition-all duration-1000 ease-out" />
                        </svg>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center mt-[-8px]">
                          <span className="text-2xl font-black text-white">{atsFeedback.score}</span>
                        </div>
                        <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mt-2">Overall ATS Score</span>
                      </div>
                      
                      <div className="grid grid-rows-2 gap-2">
                         <div className="bg-[#111113] border border-[#262626] rounded-xl p-3 flex flex-col justify-center">
                           <span className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider mb-1">Role Match</span>
                           <div className="flex items-end gap-2">
                             <span className="text-xl font-bold text-white">{atsFeedback.roleMatchScore}%</span>
                             <div className="flex-1 h-2 bg-[#262626] rounded-full overflow-hidden mb-1">
                               <div className="h-full bg-indigo-500" style={{ width: \`\${atsFeedback.roleMatchScore}%\` }}></div>
                             </div>
                           </div>
                         </div>
                         <div className="bg-[#111113] border border-[#262626] rounded-xl p-3 flex flex-col justify-center">
                           <span className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider mb-1">Resume Health</span>
                           <div className="flex items-end gap-2">
                             <span className="text-xl font-bold text-white">{atsFeedback.healthScore}%</span>
                             <div className="flex-1 h-2 bg-[#262626] rounded-full overflow-hidden mb-1">
                               <div className="h-full bg-emerald-500" style={{ width: \`\${atsFeedback.healthScore}%\` }}></div>
                             </div>
                           </div>
                         </div>
                      </div>
                    </div>

                    {/* Breakdown Progress Bars */}
                    <div className="bg-[#111113] border border-[#262626] rounded-lg p-4 space-y-4">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Category Breakdown</h4>
                      {Object.entries(atsFeedback.breakdown || {}).map(([key, value]) => (
                        <div key={key}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#a3a3a3] capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                            <span className="text-white font-medium">{value}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#262626] rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: \`\${value}%\` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Missing Keywords & Recommended Skills */}
                    <div className="space-y-3">
                       <h4 className="text-xs font-bold text-white uppercase tracking-wider">Critical Missing Keywords</h4>
                       <div className="flex flex-wrap gap-2">
                         {(atsFeedback.missingKeywords || []).map((kw, i) => (
                           <span key={i} className="bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                             {kw}
                           </span>
                         ))}
                       </div>
                    </div>

                    <div className="space-y-3">
                       <h4 className="text-xs font-bold text-white uppercase tracking-wider">Recommended Skills to Add</h4>
                       <div className="flex flex-wrap gap-2">
                         {(atsFeedback.recommendedSkills || []).map((kw, i) => (
                           <span key={i} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
                             + {kw}
                           </span>
                         ))}
                       </div>
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="grid grid-cols-1 gap-3">
                      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-4">
                        <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                          <CheckCircleIcon size={14} /> Strengths
                        </h4>
                        <ul className="space-y-2">
                          {(atsFeedback.strengths || []).map((s, i) => (
                            <li key={i} className="text-sm text-[#a3a3a3] flex items-start gap-2">
                              <span className="text-emerald-500 mt-1">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-4">
                        <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2 mb-2">
                          <AlertTriangle size={14} /> Areas for Improvement
                        </h4>
                        <ul className="space-y-2">
                          {(atsFeedback.areasForImprovement || []).map((s, i) => (
                            <li key={i} className="text-sm text-[#a3a3a3] flex items-start gap-2">
                              <span className="text-red-500 mt-1">•</span> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Optimization Suggestions */}
                    <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-4">
                      <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2 mb-3">
                        <Bot size={14} /> ATS Optimization Steps
                      </h4>
                      <ul className="space-y-3 text-sm text-[#a3a3a3]">
                        {(atsFeedback.optimizationSuggestions || []).map((s, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold">{i+1}</span>
                            <p className="leading-tight mt-0.5">{s}</p>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                )}
              </div>
            )}
          </div>
        </div>`;

// Replace activeTab design content with the new ATS content
const replaceTarget = `{activeTab === "design" && (
              <div className="space-y-6">`;

const replaceWith = `{activeTab === "design" && (
              <div className="space-y-6">`;

// Wait, I will use regular replace with the closing div of the left sidebar.
const newContent = content.replace(/(<\/\s*div>\s*)(\{activeTab === "design"[\s\S]*?\}\s*)(<\/\s*div>\s*<\/\s*div>\s*<!-- Right Area)/, `$1$2\n${atsComponent}\n$3`);

// If it failed because of regex, let's do a multi-replace.
let isUpdated = false;
if(content.includes('activeTab === "ats"')) {
  // It's already there? No, I checked and it wasn't rendered. Let's find exactly where to insert.
  const splitIndex = content.lastIndexOf('</div>\n          </div>\n        </div>\n\n        {/* Right Area - Live Preview Canvas */}');
  
  if (splitIndex !== -1) {
    const part1 = content.slice(0, splitIndex);
    const part2 = content.slice(splitIndex);
    
    // Check if ats component is already inserted
    if (!part1.includes('{activeTab === "ats" &&')) {
       content = part1 + '\n' + atsComponent + '\n' + part2;
       fs.writeFileSync('frontend/src/pages/ResumeEditor.jsx', content, 'utf8');
       isUpdated = true;
    }
  }
}

if(isUpdated) console.log("Successfully updated ResumeEditor frontend");
else console.log("Failed to insert ATS tab UI. Doing brute force replace.");

// If failed, brute force:
if(!isUpdated) {
   const designEndIndex = content.indexOf('{/* Right Area - Live Preview Canvas */}');
   if(designEndIndex !== -1) {
       // Find the preceding </div></div>
       const insertIndex = content.lastIndexOf('</div>', designEndIndex - 10);
       const part1 = content.slice(0, insertIndex);
       const part2 = content.slice(insertIndex);
       if (!part1.includes('{activeTab === "ats" &&')) {
           fs.writeFileSync('frontend/src/pages/ResumeEditor.jsx', part1 + '\n' + atsComponent + '\n' + part2, 'utf8');
       }
   }
}
