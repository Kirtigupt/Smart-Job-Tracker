import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Map, Target, Clock, BookOpen, Code, CheckCircle, 
  ChevronDown, ChevronUp, Briefcase, Award, Rocket, Sparkles, Terminal
} from 'lucide-react';

// --- EXPANDED DOMAIN ROADMAP GENERATOR ALGORITHM ---
const generateRoadmap = (role, level, timelineStr) => {
  const r = role.toLowerCase();
  
  const isAI = r.includes('ai') || r.includes('machine learning') || r.includes('deep learning') || r.includes('artificial intelligence');
  const isData = r.includes('data'); // Covers Data Science, Data Analyst, Big Data
  const isCyber = r.includes('cyber') || r.includes('security') || r.includes('pentest') || r.includes('hacker');
  const isDevOps = r.includes('devops') || r.includes('cloud') || r.includes('sre') || r.includes('aws') || r.includes('azure');
  const isAndroid = r.includes('android') || r.includes('ios') || r.includes('mobile') || r.includes('flutter') || r.includes('react native');
  // Default to MERN / Web if nothing else matches
  const isMERN = !isAI && !isData && !isCyber && !isDevOps && !isAndroid;
  
  const timeline = parseInt(timelineStr) || 6;
  const numPhases = Math.min(timeline, 6);
  
  let phases = [];
  
  if (isAI) {
    phases = [
      { title: "Math & Programming Prep", focus: "Python, Linear Algebra, Calculus", tasks: ["Master Matrix Operations", "Derivatives for Gradient Descent", "Advanced Python (NumPy, Pandas)"], project: "Build a statistical analysis tool from scratch.", resources: ["3Blue1Brown Math", "Kaggle Learn"] },
      { title: "Machine Learning Basics", focus: "Scikit-Learn, Regression, SVM", tasks: ["Linear & Logistic Regression", "Decision Trees & Random Forests", "Model Evaluation (F1, ROC-AUC)"], project: "Predict housing prices or customer churn.", resources: ["Andrew Ng ML Course"] },
      { title: "Deep Learning Foundations", focus: "PyTorch/TensorFlow, Neural Networks", tasks: ["Forward/Backward propagation", "Activation functions", "Loss functions and optimizers"], project: "Build a multi-layer perceptron for digit recognition.", resources: ["Fast.ai"] },
      { title: "Computer Vision & NLP", focus: "CNNs, RNNs, Transformers", tasks: ["Image classification with CNNs", "Sequence modeling with LSTMs", "Understand Attention Mechanisms"], project: "Train an image classifier and a sentiment analysis bot.", resources: ["Hugging Face Course"] },
      { title: "Generative AI & LLMs", focus: "Fine-tuning, RAG, LangChain", tasks: ["Fine-tune a local LLM", "Build a Retrieval-Augmented Generation pipeline", "Prompt Engineering"], project: "Create an AI agent that chats with your PDF documents.", resources: ["LangChain Docs", "OpenAI Cookbook"] },
      { title: "MLOps & Deployment", focus: "Docker, FastAPI, Model Monitoring", tasks: ["Containerize ML models", "Serve models via FastAPI", "Track drift and latency"], project: "Deploy your LLM application to production.", resources: ["MLflow Docs"] }
    ];
  } else if (isData) {
    phases = [
      { title: "Data Analysis Core", focus: "SQL, Excel, Statistics", tasks: ["Complex SQL Joins & Window Functions", "Descriptive/Inferential Stats", "Data cleaning techniques"], project: "Clean and analyze a massive messy dataset.", resources: ["Mode SQL Tutorial", "Khan Academy Stats"] },
      { title: "Python for Data Science", focus: "Pandas, NumPy, EDA", tasks: ["Advanced DataFrame manipulation", "Handling missing data", "Exploratory Data Analysis workflows"], project: "Perform EDA on a Kaggle dataset and present findings.", resources: ["Python for Data Analysis Book"] },
      { title: "Data Visualization", focus: "Tableau, PowerBI, Matplotlib/Seaborn", tasks: ["Build interactive dashboards", "Statistical plotting", "Data storytelling principles"], project: "Create a C-level dashboard tracking business KPIs.", resources: ["Storytelling with Data"] },
      { title: "Predictive Modeling", focus: "Scikit-Learn, Regression, Classification", tasks: ["Feature engineering", "Cross-validation", "Hyperparameter tuning"], project: "Build a model to predict user churn.", resources: ["Scikit-Learn Docs"] },
      { title: "Advanced Data Engineering", focus: "Airflow, Spark, Cloud Data Warehouses", tasks: ["Write ETL pipelines", "Understand Big Data processing (Spark)", "Querying Snowflake/BigQuery"], project: "Automate a daily ETL pipeline to a data warehouse.", resources: ["Data Engineering Zoomcamp"] },
      { title: "Business Strategy & Polish", focus: "A/B Testing, Communication, Portfolio", tasks: ["Design and analyze A/B tests", "Communicate technical results to stakeholders", "Polish GitHub portfolio"], project: "Write a comprehensive whitepaper on your predictive model.", resources: ["Trustworthy Online Controlled Experiments"] }
    ];
  } else if (isCyber) {
    phases = [
      { title: "Networking Fundamentals", focus: "TCP/IP, DNS, OSI Model", tasks: ["Master subnetting & routing", "Understand HTTP/HTTPS protocols", "Packet analysis with Wireshark"], project: "Set up and secure a virtual home network.", resources: ["CompTIA Network+ Study Guide"] },
      { title: "Systems & Scripting", focus: "Linux Administration, Python, Bash", tasks: ["Linux command-line mastery", "Write Python automation scripts", "Understand OS internals & permissions"], project: "Automate server log analysis with Python.", resources: ["Linux Journey", "Automate the Boring Stuff"] },
      { title: "Security Foundations", focus: "Cryptography, Identity, Risk Management", tasks: ["Understand asymmetric vs symmetric encryption", "IAM policies and Active Directory", "Threat modeling techniques"], project: "Implement secure key exchange in a local app.", resources: ["CompTIA Security+"] },
      { title: "Offensive Security (Red Team)", focus: "Penetration Testing, Metasploit, Nmap", tasks: ["Vulnerability scanning with Nmap", "Exploitation frameworks", "Web App Hacking (SQLi, XSS)"], project: "Hack vulnerable boxes on HackTheBox/TryHackMe.", resources: ["PortSwigger Web Security Academy"] },
      { title: "Defensive Security (Blue Team)", focus: "SIEM, IDS/IPS, Incident Response", tasks: ["Set up Splunk/ELK stack", "Configure Snort rules", "Analyze malware behavior"], project: "Build a home SOC using open-source tools.", resources: ["Splunk Fundamentals"] },
      { title: "Advanced & Certifications", focus: "Cloud Security, DevSecOps, CEH/OSCP", tasks: ["Secure AWS/Azure environments", "Integrate security into CI/CD pipelines", "Prepare for industry certifications"], project: "Audit and secure a full-stack cloud application.", resources: ["AWS Security Whitepapers", "OSCP Prep"] }
    ];
  } else if (isDevOps) {
    phases = [
      { title: "OS & Scripting", focus: "Linux, Bash, Python", tasks: ["Advanced Linux Administration", "Write shell scripts for automation", "Python for system management"], project: "Write a script to automate server provisioning and setup.", resources: ["Linux Command Line Book"] },
      { title: "Networking & Security", focus: "TCP/IP, Firewalls, SSH", tasks: ["Subnetting and Routing", "Configure iptables/firewalls", "Secure SSH and key management"], project: "Set up a secure, multi-tier virtual private network.", resources: ["Network+ Materials"] },
      { title: "Containers & Orchestration", focus: "Docker, Kubernetes (K8s)", tasks: ["Write optimal Dockerfiles", "Deploy microservices via Docker Compose", "K8s Pods, Deployments, and Services"], project: "Containerize a microservices app and deploy to a local K8s cluster.", resources: ["Docker Docs", "Kubernetes.io"] },
      { title: "Infrastructure as Code (IaC)", focus: "Terraform, Ansible", tasks: ["Provision cloud resources with Terraform", "Configuration management with Ansible", "Manage IaC state securely"], project: "Automate AWS infrastructure deployment from scratch.", resources: ["HashiCorp Learn"] },
      { title: "CI/CD Pipelines", focus: "GitHub Actions, Jenkins, GitLab CI", tasks: ["Build automated test pipelines", "Create deployment workflows", "Manage secrets and environments"], project: "Implement a zero-downtime CI/CD pipeline for a web app.", resources: ["GitHub Actions Docs"] },
      { title: "Monitoring & Cloud", focus: "AWS/Azure, Prometheus, Grafana", tasks: ["Master core cloud services (EC2, S3, RDS)", "Set up system metrics monitoring", "Configure alerts and dashboards"], project: "Deploy a highly available architecture with full observability.", resources: ["AWS Well-Architected Framework"] }
    ];
  } else if (isAndroid) {
    phases = [
      { title: "Mobile Programming Basics", focus: "Kotlin, Java, OOP", tasks: ["Master Object-Oriented Programming", "Learn Kotlin syntax & null safety", "Understand basic data structures"], project: "Build a console-based task manager app.", resources: ["Kotlin Official Docs", "Head First Java"] },
      { title: "Android UI & Fundamentals", focus: "XML, Activities, Intents", tasks: ["Understand Activity Lifecycle", "Build responsive layouts with ConstraintLayout", "Navigate between screens using Intents"], project: "Create a multi-screen quiz application.", resources: ["Android Developer Fundamentals"] },
      { title: "Modern Android Architecture", focus: "MVVM, Jetpack Compose, LiveData", tasks: ["Implement MVVM architecture", "Build declarative UIs with Jetpack Compose", "Manage state with ViewModel & LiveData"], project: "Rebuild your quiz app using Jetpack Compose.", resources: ["Compose Pathway", "Android Architecture Components"] },
      { title: "Networking & Data", focus: "Retrofit, Room Database, Coroutines", tasks: ["Fetch API data using Retrofit", "Persist local data with Room", "Handle async tasks with Kotlin Coroutines"], project: "Build a weather app that caches data offline.", resources: ["Coroutines Guide"] },
      { title: "Advanced Mobile Features", focus: "Background Tasks, Location, Permissions", tasks: ["Schedule tasks with WorkManager", "Integrate Google Maps & Location API", "Handle runtime permissions safely"], project: "Create a location-tracking fitness app.", resources: ["Google Maps Platform Docs"] },
      { title: "Publishing & Testing", focus: "Espresso, Play Store, CI/CD", tasks: ["Write UI tests with Espresso", "Sign and generate release APK/App Bundle", "Automate builds with GitHub Actions"], project: "Publish your weather app to the Google Play Store.", resources: ["Play Console Help"] }
    ];
  } else {
    // Default to MERN / Web
    phases = [
      { title: "Frontend Foundations", focus: "HTML5, CSS3, Modern JavaScript", tasks: ["Master Semantic HTML & DOM Manipulation", "Advanced CSS (Flexbox/Grid)", "JS ES6+ Features (Promises, Async/Await)"], project: "Build a responsive, interactive landing page.", resources: ["JavaScript30", "MDN Web Docs"] },
      { title: "React Ecosystem", focus: "React.js, Hooks, State Management", tasks: ["Component Lifecycle & Custom Hooks", "Context API / Redux Toolkit", "React Router for SPAs"], project: "Create an e-commerce storefront with a cart.", resources: ["React Official Docs", "Frontend Masters"] },
      { title: "Backend & APIs", focus: "Node.js, Express.js, REST", tasks: ["Set up Node/Express servers", "Create RESTful API endpoints", "Middleware and Error Handling"], project: "Build a REST API for a task manager.", resources: ["Node.js Docs"] },
      { title: "Database Architecture", focus: "MongoDB, Mongoose, Aggregations", tasks: ["NoSQL Schema Design", "Complex MongoDB Aggregation Pipelines", "Indexing for performance"], project: "Design a scalable social media database schema.", resources: ["MongoDB University"] },
      { title: "Authentication & Security", focus: "JWT, OAuth, Bcrypt", tasks: ["Implement OAuth2 & Social Login", "JWT Token Validation", "Prevent XSS and CSRF"], project: "Build a secure full-stack authentication boilerplate.", resources: ["OWASP Guidelines"] },
      { title: "Deployment & Polish", focus: "AWS/Vercel, CI/CD, TypeScript", tasks: ["Migrate codebase to TypeScript", "Write unit tests with Jest", "Deploy full stack app via CI/CD"], project: "Launch your capstone MERN project.", resources: ["TypeScript Handbook", "GitHub Actions Guide"] }
    ];
  }

  const finalPhases = [];
  const step = Math.max(1, Math.floor(6 / numPhases));
  for (let i = 0; i < numPhases; i++) {
    const phaseIndex = Math.min(i * step, 5);
    finalPhases.push({
      ...phases[phaseIndex],
      month: timeline <= 6 ? `Month ${i + 1}` : `Phase ${i + 1}`
    });
  }

  return { role, level, timeline: timelineStr, phases: finalPhases };
};

const CareerRoadmap = () => {
  const [formData, setFormData] = useState({ role: '', level: 'Beginner', timeline: '6' });
  const [isGenerating, setIsGenerating] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [completedTasks, setCompletedTasks] = useState({});
  const [expandedPhase, setExpandedPhase] = useState(0);

  useEffect(() => {
    if (roadmap) {
      window.scrollTo({ top: document.getElementById('roadmap-view').offsetTop - 100, behavior: 'smooth' });
    }
  }, [roadmap]);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!formData.role) return;
    setIsGenerating(true);
    setRoadmap(null);
    setCompletedTasks({});
    setExpandedPhase(0);
    setTimeout(() => {
      setRoadmap(generateRoadmap(formData.role, formData.level, formData.timeline));
      setIsGenerating(false);
    }, 1500);
  };

  const toggleTask = (phaseIdx, taskIdx) => {
    setCompletedTasks(prev => ({
      ...prev,
      [`${phaseIdx}-${taskIdx}`]: !prev[`${phaseIdx}-${taskIdx}`]
    }));
  };

  const calculateProgress = () => {
    if (!roadmap) return 0;
    let totalTasks = 0;
    let completed = 0;
    roadmap.phases.forEach((phase, pIdx) => {
      phase.tasks.forEach((_, tIdx) => {
        totalTasks++;
        if (completedTasks[`${pIdx}-${tIdx}`]) completed++;
      });
    });
    return totalTasks === 0 ? 0 : Math.round((completed / totalTasks) * 100);
  };

  return (
    <div className="w-full min-h-screen font-sans text-slate-300 pb-12 pt-6">
      <main className="max-w-5xl mx-auto p-6">
        
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-bold tracking-wider mb-2 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Sparkles size={16} /> AI MENTOR
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            Career <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Roadmap</span> Generator
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Specify your desired career track. Our AI will analyze industry demands and generate a precise, phase-by-phase execution plan.
          </p>
        </motion.header>

        {/* Input Form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900/60 backdrop-blur-2xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl mb-16 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-cyan-500"></div>
          <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Target size={16} className="text-emerald-400" /> Target Role
              </label>
              <input 
                type="text" required placeholder="e.g. Cybersecurity Analyst" 
                value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500 transition-all focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Award size={16} className="text-cyan-400" /> Current Level
              </label>
              <select 
                value={formData.level} onChange={(e) => setFormData({...formData, level: e.target.value})}
                className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-all focus:ring-2 focus:ring-cyan-500/20 appearance-none cursor-pointer"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Clock size={16} className="text-purple-400" /> Timeline
              </label>
              <select 
                value={formData.timeline} onChange={(e) => setFormData({...formData, timeline: e.target.value})}
                className="w-full bg-slate-800/80 border border-slate-700/80 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-all focus:ring-2 focus:ring-purple-500/20 appearance-none cursor-pointer"
              >
                <option value="3">3 Months (Intensive)</option>
                <option value="6">6 Months (Standard)</option>
                <option value="12">12 Months (Paced)</option>
              </select>
            </div>
            <div className="md:col-span-3 mt-4">
              <button 
                type="submit" disabled={isGenerating || !formData.role}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold text-white text-lg shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 hover:scale-[1.01]"
              >
                {isGenerating ? (
                  <>
                    <Terminal size={20} className="animate-pulse" /> Architecting Master Plan...
                  </>
                ) : (
                  <>
                    <Map size={20} /> Generate Systematic Roadmap
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Roadmap Display - Vertical Structured Stepper */}
        <AnimatePresence>
          {roadmap && (
            <motion.div 
              id="roadmap-view"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              
              {/* Progress Header Sticky Bar */}
              <div className="bg-slate-900/90 border border-slate-700/50 rounded-2xl p-6 mb-12 sticky top-24 z-40 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    Curriculum: <span className="text-emerald-400">{roadmap.role}</span>
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">Level: {roadmap.level} • Span: {roadmap.timeline} Months</p>
                </div>
                <div className="w-full md:w-1/3">
                  <div className="flex justify-between text-sm font-bold mb-2">
                    <span className="text-slate-300 uppercase tracking-wide">Completion</span>
                    <span className="text-emerald-400 font-mono">{calculateProgress()}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700 shadow-inner">
                    <motion.div 
                      className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                      initial={{ width: 0 }} animate={{ width: `${calculateProgress()}%` }} transition={{ duration: 0.5 }}
                    ></motion.div>
                  </div>
                </div>
              </div>

              {/* Vertical Stepper Container */}
              <div className="relative pl-6 md:pl-12 py-8">
                {/* Thick Spine Line */}
                <div className="absolute left-6 md:left-12 top-0 bottom-0 w-1.5 -translate-x-1/2 bg-slate-800/80 rounded-full">
                  <motion.div 
                    className="absolute top-0 left-0 w-full rounded-full bg-gradient-to-b from-emerald-400 to-cyan-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]"
                    initial={{ height: 0 }} animate={{ height: `${calculateProgress()}%` }} transition={{ duration: 0.5 }}
                  ></motion.div>
                </div>

                <div className="space-y-10">
                  {roadmap.phases.map((phase, pIdx) => {
                    const isExpanded = expandedPhase === pIdx;
                    const allTasksComplete = phase.tasks.length > 0 && phase.tasks.every((_, tIdx) => completedTasks[`${pIdx}-${tIdx}`]);

                    return (
                      <motion.div 
                        key={pIdx}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="relative pl-8 md:pl-12"
                      >
                        {/* Stepper Node */}
                        <div className="absolute left-0 top-6 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full border-4 border-slate-900 bg-slate-800 text-slate-400 shadow-xl z-10 transition-colors">
                          {allTasksComplete ? (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-full h-full bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                              <CheckCircle size={16} className="text-white" />
                            </motion.div>
                          ) : (
                            <span className="font-bold text-xs md:text-sm">{pIdx + 1}</span>
                          )}
                        </div>
                        
                        {/* Milestone Card */}
                        <div className={`w-full bg-slate-900/60 backdrop-blur-xl border ${allTasksComplete ? 'border-emerald-500/30' : 'border-slate-700/60'} rounded-3xl shadow-xl transition-all duration-300 overflow-hidden hover:border-slate-600`}>
                          
                          {/* Card Header (Clickable) */}
                          <button 
                            onClick={() => setExpandedPhase(isExpanded ? null : pIdx)}
                            className="w-full px-6 py-5 md:px-8 md:py-6 text-left flex justify-between items-center bg-slate-800/30 hover:bg-slate-800/60 transition-colors group"
                          >
                            <div>
                              <div className="flex items-center gap-3 mb-2">
                                <span className="text-[10px] md:text-xs font-black text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-2 py-1 rounded-md border border-cyan-500/20">{phase.month}</span>
                                {allTasksComplete && <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20 uppercase tracking-wider">Verified</span>}
                              </div>
                              <h3 className={`text-xl md:text-2xl font-bold mb-1 transition-colors ${allTasksComplete ? 'text-emerald-300' : 'text-slate-100 group-hover:text-white'}`}>
                                {phase.title}
                              </h3>
                              <p className="text-sm text-slate-400">{phase.focus}</p>
                            </div>
                            <div className={`p-2 rounded-full transition-colors ${isExpanded ? 'bg-cyan-500/10 text-cyan-400' : 'bg-slate-800 text-slate-500 group-hover:bg-slate-700 group-hover:text-slate-300'}`}>
                              {isExpanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                            </div>
                          </button>

                          {/* Card Body (Expandable) */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div 
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="border-t border-slate-700/50 bg-slate-900/40 overflow-hidden"
                              >
                                <div className="p-6 md:p-8 space-y-8">
                                  {/* Task List */}
                                  <div>
                                    <h4 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2">
                                      <Code size={18} className="text-cyan-400" /> Execution Milestones
                                    </h4>
                                    <div className="space-y-3">
                                      {phase.tasks.map((task, tIdx) => (
                                        <label key={tIdx} className="flex items-start gap-4 p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl cursor-pointer hover:bg-slate-800 transition-colors group">
                                          <div className="relative flex items-center justify-center mt-0.5 shrink-0">
                                            <input 
                                              type="checkbox" 
                                              checked={completedTasks[`${pIdx}-${tIdx}`] || false}
                                              onChange={() => toggleTask(pIdx, tIdx)}
                                              className="peer appearance-none w-5 h-5 border-2 border-slate-600 rounded bg-slate-900 checked:bg-emerald-500 checked:border-emerald-500 transition-colors cursor-pointer"
                                            />
                                            <CheckCircle size={14} className="absolute text-slate-900 font-bold opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
                                          </div>
                                          <span className={`text-sm leading-relaxed transition-colors ${completedTasks[`${pIdx}-${tIdx}`] ? 'text-slate-500 line-through' : 'text-slate-200 group-hover:text-white'}`}>
                                            {task}
                                          </span>
                                        </label>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Project Suggestion */}
                                  <div className="p-5 bg-gradient-to-r from-slate-800 to-slate-800/50 border border-slate-700 rounded-2xl relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                                    <h4 className="text-sm font-bold text-purple-400 mb-2 flex items-center gap-2">
                                      <Rocket size={18} /> Architecture & Development Goal
                                    </h4>
                                    <p className="text-sm text-slate-300 leading-relaxed">{phase.project}</p>
                                  </div>

                                  {/* Resources */}
                                  <div>
                                    <h4 className="text-sm font-bold text-slate-300 mb-3 flex items-center gap-2">
                                      <BookOpen size={18} className="text-orange-400" /> Literature & Resources
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                      {phase.resources.map((res, rIdx) => (
                                        <span key={rIdx} className="text-xs font-semibold bg-slate-800/80 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700/80 cursor-default hover:bg-slate-700 transition-colors">
                                          {res}
                                        </span>
                                      ))}
                                    </div>
                                  </div>

                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
              
              {/* Completion Node */}
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex justify-start pl-6 md:pl-12 mt-10 mb-8 relative z-10"
              >
                <div className="flex items-center gap-6 bg-slate-900 border border-emerald-500/30 px-8 py-6 rounded-3xl shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                  <div className="p-4 bg-emerald-500/10 rounded-2xl">
                    <Briefcase size={32} className="text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white mb-1">Industry Ready</h3>
                    <p className="text-slate-400 text-sm max-w-sm leading-relaxed">Complete all milestones to master the <span className="text-emerald-400 font-bold">{roadmap.role}</span> track.</p>
                  </div>
                </div>
              </motion.div>

            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
};

export default CareerRoadmap;
