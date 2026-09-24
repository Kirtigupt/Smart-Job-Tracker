import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { ArrowRight, Download, Play, CheckCircle, Plus, Trash2, ZoomIn, Image as ImageIcon, UploadCloud } from 'lucide-react';
import api from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

import TemplateElite from '../components/ResumeTemplates/TemplateElite';
import TemplateAmazon from '../components/ResumeTemplates/TemplateAmazon';
import TemplateFresher from '../components/ResumeTemplates/TemplateFresher';
import TemplateStartup from '../components/ResumeTemplates/TemplateStartup';
import TemplateAcademic from '../components/ResumeTemplates/TemplateAcademic';

const TEMPLATES = [
  { id: 'elite', name: 'Product-Based Elite', target: 'Google, Meta, Microsoft', desc: 'Minimalist single-column design highlighting impact.', color: 'border-blue-500' },
  { id: 'amazon', name: 'Amazon Leadership', target: 'Amazon, Netflix', desc: 'Emphasizes ownership and quantifiable business metrics.', color: 'border-orange-500' },
  { id: 'startup', name: 'Startup Engineer', target: 'Fast-paced Startups', desc: 'Modern design highlighting GitHub and tech stacks.', color: 'border-purple-500' },
  { id: 'fresher', name: 'Service-Based Fresher', target: 'TCS, Infosys, Wipro', desc: 'Clean tabular layout focusing on education and certs.', color: 'border-emerald-500' },
  { id: 'academic', name: 'Academic Classic', target: 'Traditional Tech / Academia', desc: 'LaTeX style format with strict sectioning.', color: 'border-slate-400' }
];

const DUMMY_DATA = {
  personalInfo: { 
    fullName: 'Alex Software Engineer', 
    title: 'Senior Backend Engineer',
    email: 'alex.engineer@example.com', 
    phone: '+1 (555) 123-4567', 
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexengineer', 
    github: 'github.com/alexengineer', 
    portfolio: 'alexengineer.dev',
    leetcode: 'leetcode.com/alexengineer',
    summary: 'Results-driven Senior Software Engineer with 5+ years of experience designing and scaling high-performance microservices and cloud infrastructure. Proven track record of leading cross-functional teams to deliver enterprise-grade products, reducing system latency by 40%, and driving $2M+ in annual revenue through architectural optimizations.' 
  },
  education: [
    { degree: 'B.S. in Computer Science', institution: 'University of Engineering and Technology', branch: 'Computer Science', gpa: '3.9/4.0', startYear: '2016', endYear: '2020' }
  ],
  experience: [
    { 
      role: 'Senior Software Engineer', 
      company: 'TechNova Solutions', 
      duration: 'Aug 2021 - Present', 
      description: '• Spearheaded the migration of a legacy monolith to a Node.js/Go microservices architecture, reducing deployment times by 65% and saving 200+ engineering hours monthly.\n• Architected a real-time event streaming pipeline using Apache Kafka and Redis, processing over 10M+ daily events with sub-50ms latency.\n• Mentored a team of 4 junior engineers, establishing strict CI/CD pipelines and code review standards that decreased critical production bugs by 30%.' 
    },
    { 
      role: 'Software Engineer II', 
      company: 'InnovateTech Inc.', 
      duration: 'Jun 2020 - Jul 2021', 
      description: '• Developed a responsive single-page application using React and TypeScript, increasing user retention by 25% and serving 500k+ MAU.\n• Optimized PostgreSQL queries and implemented database indexing strategies, reducing average API response times from 800ms to 120ms.' 
    }
  ],
  projects: [
    { 
      title: 'Distributed Rate Limiter', 
      techStack: 'Go, Redis, Docker, gRPC', 
      link: 'github.com/alexengineer/rate-limiter', 
      githubLink: 'github.com/alexengineer/rate-limiter',
      liveDemoLink: '',
      keyFeatures: 'Distributed token bucket, high throughput',
      impact: 'Handled 50k RPS',
      description: '• Built a high-throughput, distributed rate-limiting service using a token bucket algorithm in Go.\n• Designed to handle 50,000 requests per second across a Kubernetes cluster with zero dropped packets.' 
    },
    { 
      title: 'AI Code Review Assistant', 
      techStack: 'Python, FastAPI, React, OpenAI API', 
      link: 'github.com/alexengineer/ai-reviewer', 
      githubLink: 'github.com/alexengineer/ai-reviewer',
      liveDemoLink: '',
      keyFeatures: 'Automated PR reviews',
      impact: 'Adopted by 50+ repos',
      description: '• Created an automated GitHub App that leverages LLMs to provide inline code reviews on Pull Requests.\n• Adopted by 50+ open-source repositories within the first month of launch.' 
    }
  ],
  skills: {
    languages: 'JavaScript/TypeScript, Python, Go, Java, SQL',
    frameworks: 'React, Next.js, Node.js, Express, FastAPI, Spring Boot',
    libraries: 'Redux, TailwindCSS',
    databases: 'PostgreSQL, MongoDB, Redis',
    cloud: 'AWS (EC2, S3, RDS), Docker, Kubernetes',
    other: 'CI/CD (GitHub Actions), Git'
  },
  certifications: ['AWS Certified Solutions Architect – Associate', 'Certified Kubernetes Application Developer (CKAD)'],
  achievements: [
    { title: 'Hackathon Winner', description: 'Won 1st place out of 50 teams at Global Hackathon 2022' }
  ],
  leadership: [
    { role: 'Tech Lead', organization: 'Open Source Club', duration: '2019 - 2020', description: 'Led a team of 15 student developers to build campus management tools.' }
  ],
  interests: ['Open Source Contributing', 'Blogging', 'Running']
};

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');
  const isNew = searchParams.get('new') === 'true';

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Step 1 State
  const [targetCompany, setTargetCompany] = useState('');
  const [targetRole, setTargetRole] = useState('');
  
  // Step 2 & 3 State
  const [selectedTemplate, setSelectedTemplate] = useState('elite');
  const [savedResumeId, setSavedResumeId] = useState(null);
  const printRef = useRef();

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: 'Resume',
  });
  
  // Preview Zoom State
  const [zoomLevel, setZoomLevel] = useState('fit');
  const previewContainerRef = useRef(null);
  const [fitScale, setFitScale] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      if (previewContainerRef.current) {
        const containerWidth = previewContainerRef.current.clientWidth;
        // 48px padding (24px left and right)
        const scale = (containerWidth - 48) / 794;
        setFitScale(scale > 1 ? 1 : scale);
      }
    };
    
    setTimeout(handleResize, 100);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [step]);

  const currentScale = zoomLevel === 'fit' ? fitScale : parseFloat(zoomLevel);

  // Form State
  const [personalInfo, setPersonalInfo] = useState({ fullName: '', title: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '', leetcode: '', summary: '' });
  const [education, setEducation] = useState([{ degree: '', institution: '', branch: '', gpa: '', startYear: '', endYear: '' }]);
  const [experience, setExperience] = useState([{ role: '', company: '', duration: '', description: '' }]);
  const [projects, setProjects] = useState([{ title: '', techStack: '', link: '', githubLink: '', liveDemoLink: '', keyFeatures: '', impact: '', description: '' }]);
  const [skills, setSkills] = useState({ languages: '', frameworks: '', libraries: '', databases: '', cloud: '', other: '' });
  const [certifications, setCertifications] = useState('');
  const [achievements, setAchievements] = useState([{ title: '', description: '' }]);
  const [leadership, setLeadership] = useState([{ role: '', organization: '', duration: '', description: '' }]);
  const [interests, setInterests] = useState('');
  
  // Settings State for advanced layout
  const [settings, setSettings] = useState({
    showPhoto: true,
    photoStyle: 'circular',
    photoPosition: 'top-right',
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#000000',
  });

  // Photo Crop State
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState({ unit: '%', width: 50, aspect: 1 });
  const [completedCrop, setCompletedCrop] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const imgRef = useRef(null);

  const [openSection, setOpenSection] = useState('photo');
  const [aiLoading, setAiLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // Auto-Save Effect
  useEffect(() => {
    if (!initialLoadDone || !savedResumeId || step !== 3) return;
    const saveTimer = setTimeout(async () => {
      setIsSaving(true);
      try {
        const payload = {
          personalInfo, education, experience, projects, skills, certifications, achievements, leadership, interests, template: selectedTemplate, settings, targetCompany, targetRole
        };
        await api.put(`/resume/${savedResumeId}`, payload);
        setLastSaved(new Date());
      } catch (err) {
        console.error('Auto-save failed', err);
      } finally {
        setIsSaving(false);
      }
    }, 2000);
    return () => clearTimeout(saveTimer);
  }, [personalInfo, education, experience, projects, skills, certifications, achievements, leadership, interests, selectedTemplate, settings, savedResumeId, initialLoadDone, step]);

  // Draft Creation Effect (for new resumes reaching step 3)
  useEffect(() => {
    if (step === 3 && !savedResumeId && initialLoadDone) {
      const createDraft = async () => {
        setIsSaving(true);
        try {
          const payload = {
            personalInfo, education, experience, projects, skills, certifications, achievements, leadership, interests, template: selectedTemplate, settings, analyze: false, targetCompany, targetRole
          };
          const response = await api.post('/resume/build', payload);
          setSavedResumeId(response.data._id || response.data.resume?._id);
          setLastSaved(new Date());
        } catch (err) {
          console.error('Draft creation failed', err);
        } finally {
          setIsSaving(false);
        }
      };
      createDraft();
    }
  }, [step, savedResumeId, initialLoadDone]);

  // Initial Load Logic
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        if (resumeId) {
          // Load specific resume
          const { data } = await api.get(`/resume/${resumeId}`);
          populateResumeData(data);
          setSavedResumeId(data._id);
          setStep(3);
        } else if (!isNew) {
          // Find most recent built resume
          const { data } = await api.get('/resume/history');
          const history = data.data || [];
          if (history.length > 0) {
            populateResumeData(history[0]);
            setSavedResumeId(history[0]._id);
            setStep(3);
          } else {
            // No history, start new
            navigate('/resume-builder?new=true', { replace: true });
          }
        }
      } catch (err) {
        console.error('Failed to load resume:', err);
        setError('Failed to load resume. Starting fresh.');
        navigate('/resume-builder?new=true', { replace: true });
      } finally {
        setLoading(false);
        setInitialLoadDone(true);
      }
    };
    
    fetchInitialData();
  }, [resumeId, isNew, navigate]);

  const populateResumeData = (data) => {
    if (data.personalInfo) setPersonalInfo(data.personalInfo);
    if (data.education && data.education.length > 0) setEducation(data.education);
    if (data.experience && data.experience.length > 0) setExperience(data.experience);
    if (data.projects && data.projects.length > 0) setProjects(data.projects);
    if (data.skills) setSkills(data.skills);
    if (data.certifications && data.certifications.length > 0) {
      setCertifications(Array.isArray(data.certifications) ? data.certifications.join(', ') : data.certifications);
    }
    if (data.achievements && data.achievements.length > 0) setAchievements(data.achievements);
    if (data.leadership && data.leadership.length > 0) setLeadership(data.leadership);
    if (data.interests && data.interests.length > 0) {
      setInterests(Array.isArray(data.interests) ? data.interests.join(', ') : data.interests);
    }
    if (data.template) setSelectedTemplate(data.template);
    if (data.settings) setSettings(data.settings);
  };

  // ATS Score Calculation
  const calculateATS = () => {
    let score = 0;
    // Personal Info (10%)
    if (personalInfo.fullName && personalInfo.email && personalInfo.phone) score += 10;
    // Summary (10%)
    if (personalInfo.summary && personalInfo.summary.length > 50) score += 10;
    // Education (15%)
    if (education.length > 0 && education[0].institution) score += 15;
    // Experience (25%) - Heavy weight for ATS
    if (experience.length > 0 && experience[0].company && experience[0].description) score += 25;
    // Projects (20%)
    if (projects.length > 0 && projects[0].title && projects[0].description) score += 20;
    // Skills (15%)
    if (skills.languages || skills.frameworks) score += 15;
    // Additional Sections (5%)
    if (certifications || achievements[0].title || leadership[0].role) score += 5;

    return Math.min(score, 100);
  };
  const atsScore = calculateATS();

  const handlePersonalInfoChange = (e) => setPersonalInfo({ ...personalInfo, [e.target.name]: e.target.value });
  const handleSkillsChange = (e) => setSkills({ ...skills, [e.target.name]: e.target.value });
  const handleArrayChange = (setter, index, field, value) => {
    setter(prev => { const newArray = [...prev]; newArray[index][field] = value; return newArray; });
  };
  const addArrayItem = (setter, emptyItem) => setter(prev => [...prev, emptyItem]);
  const removeArrayItem = (setter, index) => setter(prev => prev.filter((_, i) => i !== index));

  // Photo Handlers
  const onSelectFile = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
      setShowPhotoModal(true);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.dataTransfer.files[0]);
      setShowPhotoModal(true);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleSavePhoto = () => {
    if (!completedCrop || !imgRef.current) return;
    const canvas = document.createElement('canvas');
    const image = imgRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = completedCrop.width;
    canvas.height = completedCrop.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      completedCrop.width,
      completedCrop.height
    );
    // Downscale for PDF optimization
    const maxDimension = 400;
    let finalWidth = canvas.width;
    let finalHeight = canvas.height;
    if (finalWidth > maxDimension || finalHeight > maxDimension) {
      const ratio = Math.min(maxDimension / finalWidth, maxDimension / finalHeight);
      finalWidth = finalWidth * ratio;
      finalHeight = finalHeight * ratio;
      const optimizedCanvas = document.createElement('canvas');
      optimizedCanvas.width = finalWidth;
      optimizedCanvas.height = finalHeight;
      const optCtx = optimizedCanvas.getContext('2d');
      optCtx.drawImage(canvas, 0, 0, finalWidth, finalHeight);
      setPersonalInfo(prev => ({ ...prev, photo: optimizedCanvas.toDataURL('image/jpeg', 0.8) }));
    } else {
      setPersonalInfo(prev => ({ ...prev, photo: canvas.toDataURL('image/jpeg', 0.8) }));
    }
    setShowPhotoModal(false);
  };

  const handleGenerateSummary = async () => {
    setAiLoading(true);
    try {
      const skillsStr = Object.values(skills).filter(s => s).join(', ');
      const res = await api.post('/resume/generate-summary', { role: targetRole || personalInfo.title, skills: skillsStr });
      setPersonalInfo(p => ({ ...p, summary: res.data.summary }));
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateBullets = async (section, index, value, type) => {
    setAiLoading(true);
    try {
      const res = await api.post('/resume/generate-bullet-points', { description: value, role: targetRole || personalInfo.title });
      if (section === 'experience') handleArrayChange(setExperience, index, 'description', res.data.bulletPoints);
      if (section === 'projects') handleArrayChange(setProjects, index, 'description', res.data.bulletPoints);
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveAndAnalyze = async () => {
    setLoading(true);
    setError('');
    try {
      const payload = {
        personalInfo,
        education: education.filter(e => e.degree || e.institution),
        experience: experience.filter(e => e.role || e.company),
        projects: projects.filter(p => p.title),
        skills,
        certifications: certifications.split(',').map(c => c.trim()).filter(c => c),
        achievements: achievements.filter(a => a.title),
        leadership: leadership.filter(l => l.role || l.organization),
        interests: interests.split(',').map(i => i.trim()).filter(i => i),
        settings,
        analyze: true,
        targetCompany,
        targetRole
      };
      
      let resumeId = savedResumeId;
      if (resumeId) {
        await api.put(`/resume/${resumeId}`, payload);
      } else {
        const response = await api.post('/resume/build', payload);
        resumeId = response.data._id || response.data.resume?._id;
        setSavedResumeId(resumeId);
      }
      
      // Redirect to the interactive Resume Editor
      navigate(`/resume-editor/${resumeId}`);
    } catch (err) {
      console.error('FRONTEND CATCH BLOCK HIT:', err);
      setError(err.response?.data?.message || err.message || 'Failed to build and analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const proceedToInterview = () => {
    if (savedResumeId) {
      navigate('/interview-prep', { 
        state: { targetCompany, targetRole, resumeId: savedResumeId } 
      });
    }
  };

  const selectTemplateAndProceed = (templateId) => {
    setSelectedTemplate(templateId);
    setStep(3);
  };

  const renderTemplateThumbnail = (id, scale = 'scale-[0.25]') => {
    const renderData = step === 3 ? { ...personalInfo, photo: personalInfo.photo, fullName: personalInfo.fullName || 'Your Name', title: personalInfo.title || 'Professional Title', email: personalInfo.email || 'email@example.com', phone: personalInfo.phone || '+1 (555) 000-0000', location: personalInfo.location || 'City, State' } : DUMMY_DATA.personalInfo;
    const fullData = step === 3 ? { personalInfo: renderData, education, experience, projects, skills, certifications, achievements, leadership, interests } : DUMMY_DATA;
    return (
      <div className={`absolute top-0 left-0 w-[794px] h-[1122px] origin-top-left ${scale} pointer-events-none`}>
        {id === 'elite' && <TemplateElite data={fullData} settings={settings} />}
        {id === 'amazon' && <TemplateAmazon data={fullData} settings={settings} />}
        {id === 'fresher' && <TemplateFresher data={fullData} settings={settings} />}
        {id === 'startup' && <TemplateStartup data={fullData} settings={settings} />}
        {id === 'academic' && <TemplateAcademic data={fullData} settings={settings} />}
      </div>
    );
  };

  return (
    <div className="space-y-10 relative">
      
      {/* Top Action Bar for Editor */}
      {step === 3 && (
        <div className="flex justify-between items-center bg-[#111111] p-4 rounded-xl border border-[#262626] shadow-sm mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/my-resumes')} className="text-gray-400 hover:text-white">
              &larr; My Resumes
            </Button>
            <div className="text-sm font-medium">
               {isSaving ? (
                 <span className="text-yellow-500 animate-pulse">Saving changes...</span>
               ) : lastSaved ? (
                 <span className="text-emerald-500">Saved</span>
               ) : (
                 <span className="text-gray-500">Draft</span>
               )}
            </div>
          </div>
          <div>
            <Button variant="outline" size="sm" onClick={() => { 
              if (window.confirm('Do you want to start a new resume from scratch? Make sure your current changes are saved.')) {
                window.location.href = '/resume-builder?new=true';
              }
            }}>
              <Plus className="w-4 h-4 mr-2" /> New Resume
            </Button>
          </div>
        </div>
      )}
      
      {/* Progress Steps Header */}
      <div className="max-w-4xl mx-auto flex justify-center items-center">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-500' : 'text-[#a3a3a3]'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 1 ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-[#171717] border border-[#262626]'}`}>1</div>
          <span className="font-semibold hidden sm:block text-sm">Target</span>
        </div>
        <div className={`w-16 sm:w-24 h-[2px] mx-4 ${step >= 2 ? 'bg-blue-500' : 'bg-[#262626]'}`}></div>
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-500' : 'text-[#a3a3a3]'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 2 ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-[#171717] border border-[#262626]'}`}>2</div>
          <span className="font-semibold hidden sm:block text-sm">Template</span>
        </div>
        <div className={`w-16 sm:w-24 h-[2px] mx-4 ${step >= 3 ? 'bg-blue-500' : 'bg-[#262626]'}`}></div>
        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-500' : 'text-[#a3a3a3]'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= 3 ? 'bg-blue-500/10 border border-blue-500/30' : 'bg-[#171717] border border-[#262626]'}`}>3</div>
          <span className="font-semibold hidden sm:block text-sm">Build</span>
        </div>
      </div>

      {/* STEP 1: Target Setup */}
      {step === 1 && (
        <Card className="max-w-xl mx-auto">
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-2xl">Where are you applying?</CardTitle>
            <p className="text-[#a3a3a3] text-sm mt-2">Tailor your template options and your automated Mock Interview.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[#fafafa]">Target Company</label>
              <Input 
                placeholder="e.g. Google, Amazon, TCS, Startup Inc." 
                value={targetCompany} 
                onChange={(e) => setTargetCompany(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-[#fafafa]">Target Role</label>
              <Input 
                placeholder="e.g. Frontend Engineer, Data Scientist" 
                value={targetRole} 
                onChange={(e) => setTargetRole(e.target.value)}
              />
            </div>
            <Button 
              disabled={!targetCompany || !targetRole}
              onClick={() => setStep(2)}
              className="w-full mt-4"
              size="lg"
            >
              Continue to Templates <ArrowRight size={18} className="ml-2" />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* STEP 2: Template Selection */}
      {step === 2 && (
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Choose Your Layout</h2>
            <p className="text-[#a3a3a3] text-sm">Based on your target: <span className="font-semibold text-[#fafafa]">{targetCompany}</span> ({targetRole})</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEMPLATES.map((tmpl) => (
              <div 
                key={tmpl.id}
                onClick={() => selectTemplateAndProceed(tmpl.id)}
                className={`bg-[#0a0a0a] border rounded-xl p-5 cursor-pointer transition-all duration-200 hover:-translate-y-1 ${selectedTemplate === tmpl.id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-[#262626] hover:border-[#3f3f46]'}`}
              >
                <div className="w-full h-56 bg-white rounded-md mb-4 overflow-hidden relative border border-[#e5e5e5] flex justify-center">
                  {renderTemplateThumbnail(tmpl.id, 'scale-[0.25] md:scale-[0.22] lg:scale-[0.20] xl:scale-[0.25]')}
                </div>

                <h3 className="text-lg font-semibold text-[#fafafa] mb-1">{tmpl.name}</h3>
                <Badge variant="primary" className="mb-3 text-[10px]">{tmpl.target}</Badge>
                <p className="text-xs text-[#a3a3a3] leading-relaxed">{tmpl.desc}</p>
                
                {selectedTemplate === tmpl.id && (
                  <div className="mt-4 flex items-center gap-1.5 text-blue-500 font-medium text-sm">
                    <CheckCircle size={16} /> Selected
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-start pt-4">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: Builder & Preview */}
      {step === 3 && (
        <div className="flex flex-col xl:flex-row gap-6 h-[calc(100vh-12rem)]">
          
          {/* LEFT SIDEBAR: Mini Template Selector */}
          <div className="w-full xl:w-20 flex xl:flex-col gap-3 overflow-x-auto xl:overflow-y-auto custom-scrollbar shrink-0">
            {TEMPLATES.map(tmpl => (
              <div 
                key={tmpl.id}
                onClick={() => setSelectedTemplate(tmpl.id)}
                className={`relative w-16 h-20 shrink-0 rounded-md cursor-pointer overflow-hidden border-2 transition-all ${selectedTemplate === tmpl.id ? 'border-blue-500' : 'border-[#262626] hover:border-[#3f3f46] opacity-70 hover:opacity-100'}`}
                title={tmpl.name}
              >
                {renderTemplateThumbnail(tmpl.id, 'scale-[0.08]')}
              </div>
            ))}
          </div>

          {/* MIDDLE: Builder Form */}
          <Card className="w-full xl:flex-1 flex flex-col p-0 overflow-hidden">
            <CardHeader className="bg-[#171717]/50 border-b border-[#262626] py-4">
              <CardTitle className="text-lg">Resume Details</CardTitle>
              <CardDescription>Targeting {targetCompany} - {targetRole}</CardDescription>
            </CardHeader>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-md text-sm">
                  {error}
                </div>
              )}

              {/* Accordion Style Form Sections */}
              <div className="space-y-4">
                
                {/* Photo & Identity Accordion */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'photo' ? '' : 'photo')}>
                    Profile Photo & Identity <span className="text-xl leading-none">{openSection === 'photo' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'photo' && (
                    <div className="p-4 border-t border-[#262626] space-y-6">
                      
                      {/* Drag & Drop Photo Area */}
                      <div>
                        <label className="text-sm font-medium text-[#fafafa] block mb-2">Upload Profile Photo</label>
                        {personalInfo.photo ? (
                          <div className="flex items-center gap-6">
                            <div className="relative group">
                              <img src={personalInfo.photo} alt="Profile" className={`w-24 h-24 object-cover border-2 border-[#262626] ${settings.photoStyle === 'circular' ? 'rounded-full' : 'rounded-md'}`} />
                              <button onClick={() => setPersonalInfo({ ...personalInfo, photo: '' })} className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <div className="space-y-3 flex-1">
                              <div>
                                <label className="text-xs text-[#a3a3a3] uppercase tracking-wider mb-1 block">Photo Visibility</label>
                                <div className="flex gap-2">
                                  <Button size="sm" variant={settings.showPhoto ? 'default' : 'secondary'} className={settings.showPhoto ? 'bg-blue-600 text-white' : ''} onClick={() => setSettings({...settings, showPhoto: true})}>Show</Button>
                                  <Button size="sm" variant={!settings.showPhoto ? 'default' : 'secondary'} className={!settings.showPhoto ? 'bg-blue-600 text-white' : ''} onClick={() => setSettings({...settings, showPhoto: false})}>Hide (ATS mode)</Button>
                                </div>
                              </div>
                              <div className="flex gap-4">
                                <div>
                                  <label className="text-xs text-[#a3a3a3] uppercase tracking-wider mb-1 block">Shape</label>
                                  <select value={settings.photoStyle} onChange={(e) => setSettings({...settings, photoStyle: e.target.value})} className="bg-[#0a0a0a] border border-[#262626] text-white rounded-md p-1.5 text-sm outline-none">
                                    <option value="circular">Circular</option>
                                    <option value="square">Square</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="text-xs text-[#a3a3a3] uppercase tracking-wider mb-1 block">Position</label>
                                  <select value={settings.photoPosition} onChange={(e) => setSettings({...settings, photoPosition: e.target.value})} className="bg-[#0a0a0a] border border-[#262626] text-white rounded-md p-1.5 text-sm outline-none">
                                    <option value="top-right">Top Right</option>
                                    <option value="top-left">Top Left</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div 
                            onDrop={handleDrop}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            className={`w-full h-32 border-2 border-dashed rounded-lg flex flex-col items-center justify-center transition-colors ${isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-[#262626] bg-[#0a0a0a] hover:border-[#3f3f46]'}`}
                          >
                            <UploadCloud size={24} className="text-[#a3a3a3] mb-2" />
                            <p className="text-sm text-[#a3a3a3]">Drag & Drop your photo here</p>
                            <p className="text-xs text-[#525252] mt-1">or</p>
                            <label className="cursor-pointer text-sm text-blue-500 font-medium hover:text-blue-400 mt-1">
                              Browse Files
                              <input type="file" className="hidden" accept="image/*" onChange={onSelectFile} />
                            </label>
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input name="fullName" placeholder="Full Name" value={personalInfo.fullName} onChange={handlePersonalInfoChange} />
                        <Input name="title" placeholder="Professional Title (e.g. Senior Frontend Engineer)" value={personalInfo.title} onChange={handlePersonalInfoChange} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Personal Info Accordion (Contact details) */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'personalInfo' ? '' : 'personalInfo')}>
                    Contact Information & Summary <span className="text-xl leading-none">{openSection === 'personalInfo' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'personalInfo' && (
                    <div className="p-4 border-t border-[#262626] space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input name="email" placeholder="Email" value={personalInfo.email} onChange={handlePersonalInfoChange} />
                        <Input name="phone" placeholder="Phone" value={personalInfo.phone} onChange={handlePersonalInfoChange} />
                        <Input name="location" placeholder="Location (e.g. San Francisco, CA)" value={personalInfo.location} onChange={handlePersonalInfoChange} />
                        <Input name="linkedin" placeholder="LinkedIn URL" value={personalInfo.linkedin} onChange={handlePersonalInfoChange} />
                        <Input name="github" placeholder="GitHub URL" value={personalInfo.github} onChange={handlePersonalInfoChange} />
                        <Input name="portfolio" placeholder="Portfolio URL" value={personalInfo.portfolio} onChange={handlePersonalInfoChange} />
                        <Input name="leetcode" placeholder="LeetCode URL" value={personalInfo.leetcode} onChange={handlePersonalInfoChange} className="md:col-span-2" />
                        <div className="md:col-span-2 relative">
                          <textarea 
                            name="summary" 
                            placeholder="Professional Summary" 
                            value={personalInfo.summary} 
                            onChange={handlePersonalInfoChange} 
                            className="flex w-full rounded-md border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 h-24 resize-none" 
                          />
                          <Button size="sm" variant="secondary" className="absolute bottom-2 right-2 h-7 text-xs bg-blue-600/20 text-blue-400 hover:bg-blue-600/40 border-none" onClick={handleGenerateSummary} disabled={aiLoading}>
                            {aiLoading ? 'Generating...' : '✨ AI Generate Summary'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Experience Accordion */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'experience' ? '' : 'experience')}>
                    Work Experience <span className="text-xl leading-none">{openSection === 'experience' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'experience' && (
                    <div className="p-4 border-t border-[#262626] space-y-4">
                      {experience.map((exp, idx) => (
                        <div key={idx} className="bg-[#0a0a0a] p-4 rounded-lg mb-4 border border-[#262626] relative group">
                          <button onClick={() => removeArrayItem(setExperience, idx)} className="absolute top-3 right-3 text-[#a3a3a3] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input placeholder="Role" value={exp.role} onChange={(e) => handleArrayChange(setExperience, idx, 'role', e.target.value)} />
                            <Input placeholder="Company" value={exp.company} onChange={(e) => handleArrayChange(setExperience, idx, 'company', e.target.value)} />
                            <Input placeholder="Duration (e.g. Aug 2021 - Present)" value={exp.duration} onChange={(e) => handleArrayChange(setExperience, idx, 'duration', e.target.value)} className="md:col-span-2" />
                            <div className="md:col-span-2 relative">
                              <textarea placeholder="Description (Raw text or bullet points)" value={exp.description} onChange={(e) => handleArrayChange(setExperience, idx, 'description', e.target.value)} className="flex w-full rounded-md border border-[#262626] bg-[#111113] px-3 py-2 text-sm text-white placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 h-28 resize-none" />
                              <Button size="sm" variant="secondary" className="absolute bottom-2 right-2 h-7 text-xs bg-purple-600/20 text-purple-400 hover:bg-purple-600/40 border-none" onClick={() => handleGenerateBullets('experience', idx, exp.description, 'experience')} disabled={aiLoading || !exp.description}>
                                {aiLoading ? 'Enhancing...' : '✨ AI Enhance Bullets'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" onClick={() => addArrayItem(setExperience, { role: '', company: '', duration: '', description: '' })}>
                        <Plus size={16} className="mr-1" /> Add Experience
                      </Button>
                    </div>
                  )}
                </div>

                {/* Projects Accordion */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'projects' ? '' : 'projects')}>
                    Projects <span className="text-xl leading-none">{openSection === 'projects' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'projects' && (
                    <div className="p-4 border-t border-[#262626] space-y-4">
                      {projects.map((proj, idx) => (
                        <div key={idx} className="bg-[#0a0a0a] p-4 rounded-lg mb-4 border border-[#262626] relative group">
                          <button onClick={() => removeArrayItem(setProjects, idx)} className="absolute top-3 right-3 text-[#a3a3a3] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input placeholder="Project Title" value={proj.title} onChange={(e) => handleArrayChange(setProjects, idx, 'title', e.target.value)} />
                            <Input placeholder="Tech Stack" value={proj.techStack} onChange={(e) => handleArrayChange(setProjects, idx, 'techStack', e.target.value)} />
                            <Input placeholder="GitHub Link" value={proj.githubLink} onChange={(e) => handleArrayChange(setProjects, idx, 'githubLink', e.target.value)} />
                            <Input placeholder="Live Demo Link" value={proj.liveDemoLink} onChange={(e) => handleArrayChange(setProjects, idx, 'liveDemoLink', e.target.value)} />
                            <Input placeholder="Key Features" value={proj.keyFeatures} onChange={(e) => handleArrayChange(setProjects, idx, 'keyFeatures', e.target.value)} />
                            <Input placeholder="Impact / Metrics" value={proj.impact} onChange={(e) => handleArrayChange(setProjects, idx, 'impact', e.target.value)} />
                            <div className="md:col-span-2 relative">
                              <textarea placeholder="Description (Raw text or bullet points)" value={proj.description} onChange={(e) => handleArrayChange(setProjects, idx, 'description', e.target.value)} className="flex w-full rounded-md border border-[#262626] bg-[#111113] px-3 py-2 text-sm text-white placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 h-28 resize-none" />
                              <Button size="sm" variant="secondary" className="absolute bottom-2 right-2 h-7 text-xs bg-purple-600/20 text-purple-400 hover:bg-purple-600/40 border-none" onClick={() => handleGenerateBullets('projects', idx, proj.description, 'project')} disabled={aiLoading || !proj.description}>
                                {aiLoading ? 'Enhancing...' : '✨ AI Enhance Bullets'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" onClick={() => addArrayItem(setProjects, { title: '', techStack: '', link: '', githubLink: '', liveDemoLink: '', keyFeatures: '', impact: '', description: '' })}>
                        <Plus size={16} className="mr-1" /> Add Project
                      </Button>
                    </div>
                  )}
                </div>

                {/* Education Accordion */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'education' ? '' : 'education')}>
                    Education <span className="text-xl leading-none">{openSection === 'education' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'education' && (
                    <div className="p-4 border-t border-[#262626] space-y-4">
                      {education.map((edu, idx) => (
                        <div key={idx} className="bg-[#0a0a0a] p-4 rounded-lg mb-4 border border-[#262626] relative group">
                          <button onClick={() => removeArrayItem(setEducation, idx)} className="absolute top-3 right-3 text-[#a3a3a3] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input placeholder="Degree" value={edu.degree} onChange={(e) => handleArrayChange(setEducation, idx, 'degree', e.target.value)} />
                            <Input placeholder="Institution" value={edu.institution} onChange={(e) => handleArrayChange(setEducation, idx, 'institution', e.target.value)} />
                            <Input placeholder="Branch / Major" value={edu.branch} onChange={(e) => handleArrayChange(setEducation, idx, 'branch', e.target.value)} />
                            <Input placeholder="CGPA / Percentage" value={edu.gpa} onChange={(e) => handleArrayChange(setEducation, idx, 'gpa', e.target.value)} />
                            <Input placeholder="Start Year" value={edu.startYear} onChange={(e) => handleArrayChange(setEducation, idx, 'startYear', e.target.value)} />
                            <Input placeholder="End Year" value={edu.endYear} onChange={(e) => handleArrayChange(setEducation, idx, 'endYear', e.target.value)} />
                          </div>
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" onClick={() => addArrayItem(setEducation, { degree: '', institution: '', branch: '', gpa: '', startYear: '', endYear: '' })}>
                        <Plus size={16} className="mr-1" /> Add Education
                      </Button>
                    </div>
                  )}
                </div>

                {/* Skills Accordion */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'skills' ? '' : 'skills')}>
                    Technical Skills <span className="text-xl leading-none">{openSection === 'skills' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'skills' && (
                    <div className="p-4 border-t border-[#262626] space-y-4">
                      <Input name="languages" placeholder="Programming Languages (e.g. Python, Java, C++)" value={skills.languages} onChange={handleSkillsChange} />
                      <Input name="frameworks" placeholder="Frameworks (e.g. React, Spring Boot)" value={skills.frameworks} onChange={handleSkillsChange} />
                      <Input name="libraries" placeholder="Libraries (e.g. Redux, NumPy)" value={skills.libraries} onChange={handleSkillsChange} />
                      <Input name="databases" placeholder="Databases (e.g. MySQL, MongoDB)" value={skills.databases} onChange={handleSkillsChange} />
                      <Input name="cloud" placeholder="Cloud & DevOps (e.g. AWS, Docker)" value={skills.cloud} onChange={handleSkillsChange} />
                      <Input name="other" placeholder="Other Skills (e.g. Git, Agile)" value={skills.other} onChange={handleSkillsChange} />
                    </div>
                  )}
                </div>

                {/* Additional Details (Certs, Awards, Leadership, Interests) Accordion */}
                <div className="bg-[#111113] border border-[#262626] rounded-lg overflow-hidden">
                  <button className="w-full p-4 flex justify-between items-center text-[#fafafa] font-semibold hover:bg-[#171717] transition-colors" onClick={() => setOpenSection(openSection === 'additional' ? '' : 'additional')}>
                    Additional Details <span className="text-xl leading-none">{openSection === 'additional' ? '−' : '+'}</span>
                  </button>
                  {openSection === 'additional' && (
                    <div className="p-4 border-t border-[#262626] space-y-6">
                      
                      {/* Certifications */}
                      <div>
                        <h3 className="text-xs font-semibold text-[#fafafa] mb-2 uppercase tracking-wider">Certifications</h3>
                        <textarea placeholder="Certifications (comma separated)" value={certifications} onChange={(e) => setCertifications(e.target.value)} className="flex w-full rounded-md border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 h-16 resize-none" />
                      </div>

                      {/* Achievements */}
                      <div>
                        <h3 className="text-xs font-semibold text-[#fafafa] mb-2 uppercase tracking-wider">Achievements & Awards</h3>
                        {achievements.map((ach, idx) => (
                          <div key={idx} className="flex gap-2 mb-2 relative group">
                            <Input placeholder="Award Title" value={ach.title} onChange={(e) => handleArrayChange(setAchievements, idx, 'title', e.target.value)} className="w-1/3" />
                            <Input placeholder="Description" value={ach.description} onChange={(e) => handleArrayChange(setAchievements, idx, 'description', e.target.value)} className="flex-1" />
                            <button onClick={() => removeArrayItem(setAchievements, idx)} className="text-[#a3a3a3] hover:text-red-400 p-2"><Trash2 size={16} /></button>
                          </div>
                        ))}
                        <Button variant="ghost" size="sm" onClick={() => addArrayItem(setAchievements, { title: '', description: '' })}>
                          <Plus size={16} className="mr-1" /> Add Achievement
                        </Button>
                      </div>

                      {/* Leadership */}
                      <div>
                        <h3 className="text-xs font-semibold text-[#fafafa] mb-2 uppercase tracking-wider">Leadership & Responsibilities</h3>
                        {leadership.map((ldr, idx) => (
                          <div key={idx} className="bg-[#0a0a0a] p-4 rounded-lg mb-4 border border-[#262626] relative group">
                            <button onClick={() => removeArrayItem(setLeadership, idx)} className="absolute top-3 right-3 text-[#a3a3a3] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <Input placeholder="Role" value={ldr.role} onChange={(e) => handleArrayChange(setLeadership, idx, 'role', e.target.value)} />
                              <Input placeholder="Organization" value={ldr.organization} onChange={(e) => handleArrayChange(setLeadership, idx, 'organization', e.target.value)} />
                              <Input placeholder="Duration" value={ldr.duration} onChange={(e) => handleArrayChange(setLeadership, idx, 'duration', e.target.value)} className="md:col-span-2" />
                              <textarea placeholder="Description" value={ldr.description} onChange={(e) => handleArrayChange(setLeadership, idx, 'description', e.target.value)} className="flex w-full rounded-md border border-[#262626] bg-[#111113] px-3 py-2 text-sm text-white placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 h-20 resize-none md:col-span-2" />
                            </div>
                          </div>
                        ))}
                        <Button variant="ghost" size="sm" onClick={() => addArrayItem(setLeadership, { role: '', organization: '', duration: '', description: '' })}>
                          <Plus size={16} className="mr-1" /> Add Leadership
                        </Button>
                      </div>

                      {/* Interests */}
                      <div>
                        <h3 className="text-xs font-semibold text-[#fafafa] mb-2 uppercase tracking-wider">Interests & Hobbies</h3>
                        <Input placeholder="Interests (comma separated)" value={interests} onChange={(e) => setInterests(e.target.value)} />
                      </div>

                    </div>
                  )}
                </div>

              </div>

              {/* Action Area */}
              <div className="pt-4 border-t border-[#262626]">
                
                {/* ATS Score Prediction */}
                <div className="mb-4 bg-[#111113] p-4 rounded-lg border border-[#262626] flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#fafafa]">ATS Score Prediction</h3>
                    <p className="text-xs text-[#a3a3a3]">Fill out more sections to improve your score.</p>
                  </div>
                  <div className={`text-2xl font-black ${atsScore >= 80 ? 'text-emerald-500' : atsScore >= 50 ? 'text-orange-500' : 'text-red-500'}`}>
                    {atsScore}/100
                  </div>
                </div>

                {!savedResumeId ? (
                  <Button 
                    onClick={handleSaveAndAnalyze}
                    disabled={loading}
                    className="w-full"
                    size="lg"
                  >
                    {loading ? 'Analyzing...' : 'Save & Analyze Resume'}
                  </Button>
                ) : (
                  <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-center space-y-3">
                    <div className="flex justify-center text-emerald-500"><CheckCircle size={32} /></div>
                    <h3 className="text-lg font-bold text-[#fafafa]">Resume Saved</h3>
                    <p className="text-sm text-[#a3a3a3]">Your resume is ready for the Mock Interview.</p>
                    <Button 
                      onClick={proceedToInterview}
                      className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      <Play size={16} className="mr-2" fill="currentColor" /> Start Interview
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* RIGHT: Live Preview */}
          <Card className="w-full xl:w-[600px] flex flex-col p-0 bg-[#171717] h-full rounded-none xl:rounded-r-xl border-l-0">
            <div className="bg-[#171717]/50 p-4 border-b border-[#262626] flex justify-between items-center shrink-0">
              <span className="text-sm font-semibold text-[#a3a3a3]">Live PDF Preview</span>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-[#0a0a0a] border border-[#262626] rounded-md px-2 py-1">
                  <ZoomIn size={14} className="text-[#a3a3a3]" />
                  <select 
                    className="bg-transparent text-[#fafafa] text-xs outline-none cursor-pointer"
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(e.target.value)}
                  >
                    <option value="fit">Fit Width</option>
                    <option value="1">100%</option>
                    <option value="1.25">125%</option>
                    <option value="1.5">150%</option>
                  </select>
                </div>
                <Button size="sm" variant="secondary" onClick={handlePrint}>
                  <Download size={14} className="mr-2" /> Download
                </Button>
              </div>
            </div>

            <div 
              ref={previewContainerRef}
              className="flex-1 overflow-auto custom-scrollbar p-6 bg-[#262626] shadow-inner flex justify-center"
            >
              <div style={{ width: `${794 * currentScale}px`, height: `${1122 * currentScale}px` }} className="shrink-0">
                <div 
                  className="bg-white drop-shadow-2xl origin-top-left transition-transform duration-200"
                  style={{ 
                    transform: `scale(${currentScale})`, 
                    width: '794px', 
                    minHeight: '1122px',
                    boxSizing: 'border-box'
                  }}
                >
                  {(() => {
                    const renderData = { ...personalInfo, photo: personalInfo.photo, fullName: personalInfo.fullName || 'Your Name', title: personalInfo.title || 'Professional Title', email: personalInfo.email || 'email@example.com', phone: personalInfo.phone || '+1 (555) 000-0000', location: personalInfo.location || 'City, State' };
                    const fullData = { personalInfo: renderData, education, experience, projects, skills, certifications, achievements, leadership, interests };
                    return (
                      <>
                        {selectedTemplate === 'elite' && <TemplateElite ref={printRef} data={fullData} settings={settings} />}
                        {selectedTemplate === 'amazon' && <TemplateAmazon ref={printRef} data={fullData} settings={settings} />}
                        {selectedTemplate === 'fresher' && <TemplateFresher ref={printRef} data={fullData} settings={settings} />}
                        {selectedTemplate === 'startup' && <TemplateStartup ref={printRef} data={fullData} settings={settings} />}
                        {selectedTemplate === 'academic' && <TemplateAcademic ref={printRef} data={fullData} settings={settings} />}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Photo Crop Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-[#0a0a0a] border-[#262626]">
            <div className="p-4 border-b border-[#262626] flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Crop Profile Photo</h2>
              <button onClick={() => setShowPhotoModal(false)} className="text-[#a3a3a3] hover:text-white text-xl">&times;</button>
            </div>
            <div className="p-4 flex flex-col items-center">
              <div className="mb-4 text-sm text-[#a3a3a3]">
                Drag to adjust the crop. The photo will be optimized for export.
              </div>
              {imgSrc && (
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={1}
                  circularCrop={settings.photoStyle === 'circular'}
                  className="max-h-[300px]"
                >
                  <img ref={imgRef} src={imgSrc} alt="Crop me" className="max-h-[300px] w-auto object-contain" />
                </ReactCrop>
              )}
            </div>
            <div className="p-4 border-t border-[#262626] flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowPhotoModal(false)}>Cancel</Button>
              <Button onClick={handleSavePhoto} disabled={!completedCrop?.width || !completedCrop?.height} className="bg-blue-600 hover:bg-blue-700 text-white">Apply Photo</Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};

export default ResumeBuilder;
