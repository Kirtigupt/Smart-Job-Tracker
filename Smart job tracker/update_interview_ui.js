const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/InterviewGenerator.jsx', 'utf8');

// Add lucide icons
if (!content.includes('lucide-react')) {
  content = content.replace(
    'import React, { useState } from "react";',
    'import React, { useState } from "react";\nimport { Building2, FileText, Bot } from "lucide-react";'
  );
}

// Update the QuestionCard
const qCardRegex = /function QuestionCard\(\{ question, badgeColor \}\) \{([\s\S]*?)(?=export default function|\n$|$)/;

const newQCard = `function QuestionCard({ question, badgeColor }) {
  const [showHint, setShowHint] = useState(false);

  const getSourceBadge = () => {
    if (!question.sourceType) return null;
    if (question.sourceType === 'Company Question') {
      return <span className="flex items-center gap-1 text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded-full"><Building2 size={10}/> Company</span>;
    }
    if (question.sourceType === 'Resume-Based Question') {
      return <span className="flex items-center gap-1 text-[10px] font-bold bg-green-500/20 text-green-300 border border-green-500/30 px-2 py-0.5 rounded-full"><FileText size={10}/> Resume-Based</span>;
    }
    return <span className="flex items-center gap-1 text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full"><Bot size={10}/> AI Follow-Up</span>;
  };

  return (
    <div className="bg-white/5 hover:bg-white/10 transition-colors border border-white/5 p-5 rounded-2xl relative">
      <div className="flex justify-between items-start gap-4 mb-3">
        <p className="text-slate-200 font-medium leading-relaxed pr-16">{question.question}</p>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className={\`text-xs font-semibold px-2 py-1 rounded-full border whitespace-nowrap \${badgeColor}\`}>
            {question.difficulty}
          </span>
          {getSourceBadge()}
        </div>
      </div>
      
      {question.hint && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <button
            onClick={() => setShowHint(!showHint)}
            className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
          >
            {showHint ? "Hide Hint" : "Show Hint"}
          </button>
          
          {showHint && (
            <div className="mt-2 text-sm text-slate-400 bg-black/20 p-3 rounded-xl italic">
              💡 {question.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}`;

content = content.replace(qCardRegex, newQCard);

// Also we need to add targetCompany to the InterviewGenerator form
const formInputsRegex = /(<div className="flex flex-col space-y-2">\s*<label htmlFor="techStack"[\s\S]*?<\/div>)/;
const newCompanyInput = `$1
            
            <div className="flex flex-col space-y-2">
              <label htmlFor="targetCompany" className="font-medium text-slate-300">Target Company (Optional)</label>
              <input
                id="targetCompany"
                type="text"
                placeholder="e.g. Google, Amazon, TCS"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                className="px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white placeholder-slate-500"
              />
            </div>`;

if (!content.includes('targetCompany')) {
  content = content.replace('const [techStack, setTechStack] = useState("");', 'const [techStack, setTechStack] = useState("");\n  const [targetCompany, setTargetCompany] = useState("");');
  content = content.replace('role, experience, techStack }', 'role, experience, techStack, targetCompany }');
  content = content.replace(formInputsRegex, newCompanyInput);
}

fs.writeFileSync('frontend/src/pages/InterviewGenerator.jsx', content, 'utf8');
console.log('Successfully updated InterviewGenerator.jsx');
