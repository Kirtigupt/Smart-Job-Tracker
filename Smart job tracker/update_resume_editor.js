const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/ResumeEditor.jsx', 'utf8');

// 1. Add lucide icons if needed
if (!content.includes('Bot')) {
  content = content.replace(/LayoutTemplate, Palette, Image as ImageIcon, Type, Trash2, Plus /, 'LayoutTemplate, Palette, Image as ImageIcon, Type, Trash2, Plus, Bot, Target, AlertTriangle, CheckCircle as CheckCircleIcon, PlayCircle, ShieldCheck ');
}

// 2. Add ATS State
if (!content.includes('atsLoading')) {
  const atsState = `
  // ATS State
  const [atsLoading, setAtsLoading] = useState(false);
  const [atsFeedback, setAtsFeedback] = useState(null);
  const [atsJobRole, setAtsJobRole] = useState('');
  const [atsJobDescription, setAtsJobDescription] = useState('');

  const runAtsAnalysis = async () => {
    setAtsLoading(true);
    setAtsFeedback(null);
    try {
      // Serialize resume data to raw text for backend
      let rawText = '';
      if(data.personalInfo.fullName) rawText += data.personalInfo.fullName + "\\n";
      if(data.personalInfo.summary) rawText += "Summary: " + data.personalInfo.summary + "\\n";
      
      data.experience?.forEach(exp => {
        rawText += \`Experience: \${exp.title} at \${exp.company} (\${exp.startDate} - \${exp.endDate})\\n\${exp.description}\\n\`;
      });
      
      data.education?.forEach(edu => {
        rawText += \`Education: \${edu.degree} at \${edu.institution}\\n\`;
      });

      data.projects?.forEach(proj => {
        rawText += \`Project: \${proj.name}\\n\${proj.description}\\n\`;
      });

      if(data.skills) {
        rawText += "Skills: " + Object.values(data.skills).join(', ') + "\\n";
      }

      const res = await api.post('/resume/analyze-text', {
        resumeText: rawText,
        jobRole: atsJobRole,
        jobDescription: atsJobDescription
      });

      if (res.data?.success) {
        setAtsFeedback(res.data.feedback);
      }
    } catch (err) {
      alert('Failed to run ATS Analysis. Please try again.');
    } finally {
      setAtsLoading(false);
    }
  };
`;
  content = content.replace(/const \[activeTab, setActiveTab\] = useState\('content'\);/, "const [activeTab, setActiveTab] = useState('content');" + atsState);
}

// 3. Add ATS Tab Button
const tabButtonsRegex = /(<button className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 \$\{activeTab === 'design' \? 'text-white border-b-2 border-blue-500 bg-\[\#171717\]' : 'text-\[\#a3a3a3\] hover:text-white'\}`} onClick=\{\(\) => setActiveTab\('design'\)\}>\s*<Palette size=\{16\} \/> Design\s*<\/button>)/;

const newTabButton = `$1
            <button className={\`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 \${activeTab === 'ats' ? 'text-white border-b-2 border-blue-500 bg-[#171717]' : 'text-[#a3a3a3] hover:text-white'}\`} onClick={() => setActiveTab('ats')}>
              <Bot size={16} /> ATS
            </button>`;

content = content.replace(tabButtonsRegex, newTabButton);


// 4. Add ATS Tab Content inside the sidebar
const atsTabContent = `
            {activeTab === 'ats' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-4 rounded-xl border border-blue-500/30">
                  <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2"><Bot size={16} className="text-blue-400"/> Live ATS Scanner</h3>
                  <p className="text-xs text-[#a3a3a3] mb-4">Analyze your current resume draft against ATS systems in real-time.</p>
                  
                  <div className="space-y-3 mb-4">
                    <div>
                      <label className="text-xs text-[#a3a3a3] font-medium block mb-1">Target Job Role</label>
                      <Input placeholder="e.g. Frontend React Developer" value={atsJobRole} onChange={e => setAtsJobRole(e.target.value)} className="bg-[#050505] border-[#262626] text-xs h-8" />
                    </div>
                    <div>
                      <label className="text-xs text-[#a3a3a3] font-medium block mb-1">Job Description (Optional)</label>
                      <textarea placeholder="Paste job description here..." value={atsJobDescription} onChange={e => setAtsJobDescription(e.target.value)} className="w-full bg-[#050505] border border-[#262626] rounded-md text-xs p-2 text-white h-20 focus:outline-none focus:border-blue-500" />
                    </div>
                  </div>

                  <Button onClick={runAtsAnalysis} disabled={atsLoading} className="w-full bg-blue-600 hover:bg-blue-500 font-bold h-9 text-xs">
                    {atsLoading ? 'Scanning...' : 'Run Analysis'}
                  </Button>
                </div>

                {atsFeedback && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                    <div className="bg-[#111113] p-4 rounded-xl border border-[#262626] text-center">
                      <div className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider mb-2">Role Match Score</div>
                      <div className={\`text-4xl font-black \${atsFeedback.roleMatchScore >= 80 ? 'text-emerald-500' : atsFeedback.roleMatchScore >= 60 ? 'text-yellow-500' : 'text-red-500'}\`}>
                        {atsFeedback.roleMatchScore}%
                      </div>
                    </div>

                    <div className="bg-[#111113] border border-[#262626] rounded-xl overflow-hidden">
                      <div className="bg-emerald-500/10 p-3 border-b border-emerald-500/20 flex items-center gap-2">
                        <Target size={14} className="text-emerald-500"/>
                        <span className="text-xs font-bold text-emerald-500">Key Strengths</span>
                      </div>
                      <ul className="p-3 space-y-2 text-xs text-[#d4d4d4]">
                        {atsFeedback.strengths?.map((s, i) => (
                          <li key={i} className="flex gap-2"><CheckCircleIcon size={12} className="text-emerald-500 shrink-0 mt-0.5"/> {s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-[#111113] border border-[#262626] rounded-xl overflow-hidden">
                      <div className="bg-orange-500/10 p-3 border-b border-orange-500/20 flex items-center gap-2">
                        <AlertTriangle size={14} className="text-orange-500"/>
                        <span className="text-xs font-bold text-orange-500">Critical Weaknesses</span>
                      </div>
                      <ul className="p-3 space-y-2 text-xs text-[#d4d4d4]">
                        {atsFeedback.weaknesses?.map((w, i) => (
                          <li key={i} className="flex gap-2"><AlertTriangle size={12} className="text-orange-500 shrink-0 mt-0.5"/> {w}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )}
`;

content = content.replace(/(<\/\s*div>\s*\{\/\* Main Workspace - Live Preview \*\/\})/, atsTabContent + '\n          $1');


fs.writeFileSync('frontend/src/pages/ResumeEditor.jsx', content, 'utf8');
console.log('Successfully updated ResumeEditor.jsx');
