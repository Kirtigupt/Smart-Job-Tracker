const fs = require('fs');

let content = fs.readFileSync('frontend/src/pages/ResumeUpload.jsx', 'utf8');

// 1. Add state variables for jobRole and jobDescription
if (!content.includes('const [jobRole, setJobRole]')) {
  content = content.replace(
    /const \[file, setFile\] = useState\(null\);/,
    "const [file, setFile] = useState(null);\n  const [jobRole, setJobRole] = useState('');\n  const [jobDescription, setJobDescription] = useState('');"
  );
}

// 2. Add them to FormData
content = content.replace(
  /formData\.append\('resume', file\);/,
  "formData.append('resume', file);\n    if (jobRole) formData.append('jobRole', jobRole);\n    if (jobDescription) formData.append('jobDescription', jobDescription);"
);

// 3. Add input fields to the UI before the upload button
const uploadSectionRegex = /(<div className="border-2 border-dashed border-\[\#262626\] rounded-xl p-8[\s\S]*?)<div className="flex justify-center mt-6">/m;
const newUploadInputs = `$1
            {/* ATS Target Inputs */}
            <div className="mt-8 space-y-4 max-w-xl mx-auto text-left">
              <div>
                <label className="block text-sm font-medium text-[#a3a3a3] mb-1">Target Job Role (Optional)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Frontend Developer" 
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  className="w-full bg-[#111113] border border-[#262626] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#a3a3a3] mb-1">Target Job Description (Optional)</label>
                <textarea 
                  placeholder="Paste the job description here for highly targeted ATS analysis..." 
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full bg-[#111113] border border-[#262626] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors min-h-[100px]"
                />
              </div>
            </div>
            
            <div className="flex justify-center mt-6">`;
content = content.replace(uploadSectionRegex, newUploadInputs);

// 4. Update the Feedback UI to show Strengths, Weaknesses, and Role Match Score
const scoreCardRegex = /(<Card className="bg-\[\#111113\] border-\[\#262626\] col-span-1 lg:col-span-1">[\s\S]*?)<\/Card>/;
const newScoreCard = `$1
              {/* Job Role Match Gauge */}
              {feedback.roleMatchScore !== undefined && (
                <div className="mt-8 pt-6 border-t border-[#262626] text-center">
                  <h4 className="text-sm font-bold text-[#a3a3a3] uppercase tracking-wider mb-4">Job Role Match</h4>
                  <div className="w-32 h-32 mx-auto relative flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path
                        className="text-[#262626]"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className={feedback.roleMatchScore >= 80 ? "text-emerald-500" : feedback.roleMatchScore >= 60 ? "text-blue-500" : "text-orange-500"}
                        strokeDasharray={\`\${feedback.roleMatchScore}, 100\`}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                    </svg>
                    <div className="text-3xl font-bold text-white">{feedback.roleMatchScore}%</div>
                  </div>
                </div>
              )}
            </Card>`;
content = content.replace(scoreCardRegex, newScoreCard);

// Add Strengths and Weaknesses panels
const suggestionsRegex = /(<Card className="bg-\[\#111113\] border-\[\#262626\] lg:col-span-3">[\s\S]*?<CardTitle className="text-xl flex items-center gap-2 text-white">[\s\S]*?<Lightbulb className="text-yellow-500" \/>[\s\S]*?Actionable Improvements[\s\S]*?<\/CardTitle>)/;
const newStrengthsWeaknesses = `<div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:col-span-3 mb-6">
              {/* Strengths */}
              <Card className="bg-[#111113] border-[#262626]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2 text-white">
                    <Target className="text-emerald-500" /> Key Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {feedback.strengths && feedback.strengths.length > 0 ? (
                    <ul className="space-y-3">
                      {feedback.strengths.map((str, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/10">
                          <CheckCircle className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                          <span className="text-[#d4d4d4] text-sm leading-relaxed">{str}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#a3a3a3] text-sm">No specific strengths identified.</p>
                  )}
                </CardContent>
              </Card>

              {/* Weaknesses */}
              <Card className="bg-[#111113] border-[#262626]">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2 text-white">
                    <AlertTriangle className="text-orange-500" /> Critical Weaknesses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {feedback.weaknesses && feedback.weaknesses.length > 0 ? (
                    <ul className="space-y-3">
                      {feedback.weaknesses.map((weak, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-orange-500/5 p-3 rounded-lg border border-orange-500/10">
                          <AlertCircle className="text-orange-500 shrink-0 mt-0.5" size={18} />
                          <span className="text-[#d4d4d4] text-sm leading-relaxed">{weak}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#a3a3a3] text-sm">No critical weaknesses identified.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            $1`;
content = content.replace(suggestionsRegex, newStrengthsWeaknesses);

fs.writeFileSync('frontend/src/pages/ResumeUpload.jsx', content, 'utf8');
console.log('Successfully updated ResumeUpload.jsx');
