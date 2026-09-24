const fs = require('fs');
let content = fs.readFileSync('frontend/src/pages/InterviewPrep.jsx', 'utf8');

// 1. Add an autoStart flag to state
content = content.replace(
  'const [selectedResumeId, setSelectedResumeId] = useState("");',
  'const [selectedResumeId, setSelectedResumeId] = useState("");\n  const [autoStarting, setAutoStarting] = useState(false);'
);

// 2. Change useEffect to auto-trigger handleGenerate if location.state.resumeId is present
const autoStartLogic = `
  useEffect(() => {
    // Check if we navigated from the Resume Builder with state
    if (location.state && location.state.resumeId) {
      if (location.state.targetRole) setRole(location.state.targetRole);
      if (location.state.targetCompany) setTargetCompany(location.state.targetCompany);
      setSelectedResumeId(location.state.resumeId);
      setAutoStarting(true);
      
      // Auto-trigger generation
      const autoGenerate = async () => {
        try {
          const response = await api.post("/interview/generate", { 
            role: location.state.targetRole || "General Role", 
            experience: "Intermediate", 
            techStack: "General", 
            numQuestions: 10,
            targetCompany: location.state.targetCompany || "",
            resumeId: location.state.resumeId
          });
          navigate('/interview-session', { state: { questionsData: response.data, role: location.state.targetRole || "General Role", targetCompany: location.state.targetCompany || "" } });
        } catch (err) {
          setError(err.response?.data?.error || err.message || "An error occurred during auto-start.");
          setAutoStarting(false);
        }
      };
      autoGenerate();
    }

    const fetchResumes = async () => {
      try {
        const response = await api.get("/resume/history");
        setResumes(response.data.data || []);
      } catch (err) {
        console.error("Failed to load resumes:", err);
      }
    };
    fetchResumes();
  }, [location.state, navigate]);
`;

content = content.replace(/useEffect\(\(\) => \{[\s\S]*?fetchResumes\(\);\n  \}, \[location\.state\]\);/, autoStartLogic);

// 3. Hide the form and show a loading screen if autoStarting is true
const returnBlock = `
  if (autoStarting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-500/30 rounded-full animate-spin border-t-blue-500"></div>
          <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 w-6 h-6 animate-pulse" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold text-white">Preparing Your Personalized Interview</h2>
          <p className="text-[#a3a3a3]">Analyzing your resume, extracting your skills, and generating company-specific questions tailored to {location.state?.targetCompany || "your role"}...</p>
        </div>
      </div>
    );
  }

  return (
`;

content = content.replace('  return (', returnBlock);

// 4. Update the handleGenerate to just be handleGenerate (no e.preventDefault if not event)
content = content.replace('const handleGenerate = async (e) => {', 'const handleGenerate = async (e) => {\n    if (e) e.preventDefault();');

fs.writeFileSync('frontend/src/pages/InterviewPrep.jsx', content, 'utf8');
console.log('Successfully updated InterviewPrep.jsx');
