import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { Download, Play, CheckCircle, ZoomIn, ArrowLeft, Save, AlertTriangle, FileText, Check, LayoutTemplate } from 'lucide-react';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Editor from '@monaco-editor/react';

import TemplateElite from '../components/ResumeTemplates/TemplateElite';
import TemplateAmazon from '../components/ResumeTemplates/TemplateAmazon';
import TemplateFresher from '../components/ResumeTemplates/TemplateFresher';
import TemplateStartup from '../components/ResumeTemplates/TemplateStartup';
import TemplateAcademic from '../components/ResumeTemplates/TemplateAcademic';
import TemplateOverleaf from '../components/ResumeTemplates/TemplateOverleaf';
import TemplateClassicCorporate from '../components/ResumeTemplates/TemplateClassicCorporate';
import TemplateTwoColumn from '../components/ResumeTemplates/TemplateTwoColumn';
import TemplateExecutive from '../components/ResumeTemplates/TemplateExecutive';
import TemplateSidebar from '../components/ResumeTemplates/TemplateSidebar';
import TemplateCompact from '../components/ResumeTemplates/TemplateCompact';
import TemplateElegant from '../components/ResumeTemplates/TemplateElegant';
import TemplateBold from '../components/ResumeTemplates/TemplateBold';
import TemplateInternational from '../components/ResumeTemplates/TemplateInternational';

const TEMPLATES = [
  { id: 'elite', name: 'Modern Professional', target: 'Tech, Finance, Startups', desc: 'Minimalist single-column design highlighting impact.', color: 'border-blue-500' },
  { id: 'amazon', name: 'Minimal ATS', target: 'Amazon, Netflix, Corporate', desc: 'Emphasizes ownership and quantifiable business metrics.', color: 'border-orange-500' },
  { id: 'classic', name: 'Classic Corporate', target: 'Finance, Banking, Consulting', desc: 'Traditional structured resume with strong typography.', color: 'border-gray-500' },
  { id: 'startup', name: 'Tech Developer', target: 'Fast-paced Startups, Agencies', desc: 'Modern design highlighting GitHub and tech stacks.', color: 'border-purple-500' },
  { id: 'overleaf', name: 'LaTeX / Overleaf Classic', target: 'Academia, Research, Tech', desc: 'Clean academic LaTeX style with compact spacing.', color: 'border-white' },
  { id: 'twocolumn', name: 'Two-Column Professional', target: 'Creative, Marketing, Design', desc: 'Bold sidebar design for quick skill scanning.', color: 'border-indigo-500' },
  { id: 'executive', name: 'Executive', target: 'C-Level, VP, Directors', desc: 'Bold and confident centered design.', color: 'border-zinc-800' },
  { id: 'academic', name: 'Academic', target: 'Traditional Tech / Academia', desc: 'Classic format with strict sectioning.', color: 'border-slate-400' },
  { id: 'fresher', name: 'Fresh Graduate', target: 'Entry Level, Junior Roles', desc: 'Clean layout focusing on education and certs.', color: 'border-emerald-500' },
  { id: 'sidebar', name: 'Modern Sidebar', target: 'Tech, Design, Modern Corp', desc: 'Dark sleek sidebar with high contrast.', color: 'border-gray-900' },
  { id: 'compact', name: 'Compact Professional', target: 'Experienced, 1-Page Focus', desc: 'Highly space-efficient for fitting strong content.', color: 'border-teal-500' },
  { id: 'elegant', name: 'Elegant Serif', target: 'Law, Editorial, Academic', desc: 'Sophisticated typography and minimal aesthetic.', color: 'border-rose-500' },
  { id: 'bold', name: 'Bold Modern', target: 'Creative Tech, Startups', desc: 'Strong typography and distinct section headers.', color: 'border-yellow-500' },
  { id: 'international', name: 'International CV', target: 'Global, European Roles', desc: 'Balanced spacing with an international layout.', color: 'border-sky-500' }
];

const DEFAULT_DUMMY_DATA = {
  personalInfo: { 
    fullName: 'Alex Software Engineer', 
    title: 'Senior Backend Engineer',
    email: 'alex.engineer@example.com', 
    phone: '+1 (555) 123-4567', 
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexengineer', 
    github: 'github.com/alexengineer', 
    portfolio: 'alexengineer.dev'
  },
  education: [
    { degree: 'B.S. in Computer Science', institution: 'University of Technology', branch: 'Computer Science', gpa: '3.9/4.0', startYear: '2016', endYear: '2020' }
  ],
  experience: [
    { 
      role: 'Senior Software Engineer', 
      company: 'TechNova Solutions', 
      duration: 'Aug 2021 - Present', 
      description: '• Spearheaded migration to microservices, reducing deployment times by 65%.\n• Architected real-time event streaming pipeline using Kafka.' 
    },
    { 
      role: 'Software Engineer', 
      company: 'InnovateTech', 
      duration: 'Jun 2020 - Jul 2021', 
      description: '• Developed scalable RESTful APIs using Express.js and MongoDB.\n• Optimized database queries, reducing response time by 85%.' 
    }
  ],
  projects: [
    {
      title: 'E-Commerce Analytics Dashboard',
      techStack: 'React, Node.js, PostgreSQL',
      link: 'github.com/alex/analytics',
      description: '• Built a real-time analytics dashboard for merchant stores.'
    }
  ],
  skills: {
    languages: 'JavaScript, TypeScript, Python, Go',
    frameworks: 'React, Node.js, Express, NestJS',
    databases: 'MongoDB, PostgreSQL, Redis',
    cloud: 'AWS, Docker, Kubernetes'
  },
  certifications: ['AWS Certified Solutions Architect'],
  achievements: [
    { title: 'Hackathon Winner', description: 'First place out of 50 teams at Global Tech Hackathon 2022' }
  ],
  leadership: [],
  interests: '',
  targetCompany: '',
  targetRole: '',
  settings: {
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#000000',
    showPhoto: false
  }
};

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');
  const isNew = searchParams.get('new') === 'true';

  // State
  const [view, setView] = useState('gallery'); // 'gallery' | 'editor'
  const [selectedTemplate, setSelectedTemplate] = useState('elite');
  const [resumeData, setResumeData] = useState(DEFAULT_DUMMY_DATA);
  const [jsonText, setJsonText] = useState(JSON.stringify(DEFAULT_DUMMY_DATA, null, 2));
  const [compileError, setCompileError] = useState(null);
  
  const [savedResumeId, setSavedResumeId] = useState(null);
  const [fileName, setFileName] = useState('Untitled Resume');
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTabMobile, setActiveTabMobile] = useState('code'); // 'code' | 'preview'
  
  const printRef = useRef();
  const previewContainerRef = useRef(null);
  const [zoomLevel, setZoomLevel] = useState('fit');
  const [currentScale, setCurrentScale] = useState(0.8);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: fileName || 'Resume',
  });

  // Load Existing
  useEffect(() => {
    const fetchResume = async () => {
      if (resumeId) {
        try {
          const { data } = await api.get(`/resume/${resumeId}`);
          setSavedResumeId(data._id);
          setFileName(data.fileName || 'Untitled Resume');
          setSelectedTemplate(data.template || 'elite');
          
          const loadedData = {
            personalInfo: data.personalInfo || {},
            education: data.education || [],
            experience: data.experience || [],
            projects: data.projects || [],
            skills: data.skills || {},
            certifications: data.certifications || [],
            achievements: data.achievements || [],
            leadership: data.leadership || [],
            interests: typeof data.interests === 'string' ? data.interests : (data.interests?.join(', ') || ''),
            targetCompany: data.targetCompany || '',
            targetRole: data.targetRole || '',
            settings: data.settings || DEFAULT_DUMMY_DATA.settings
          };
          
          setResumeData(loadedData);
          setJsonText(JSON.stringify(loadedData, null, 2));
          setView('editor');
        } catch (err) {
          console.error('Failed to load resume', err);
        }
      }
      setLoading(false);
    };
    fetchResume();
  }, [resumeId]);

  // Handle Resize for Zoom
  useEffect(() => {
    const handleResize = () => {
      if (!previewContainerRef.current) return;
      if (zoomLevel === 'fit') {
        const containerWidth = previewContainerRef.current.clientWidth - 48; // padding
        const scale = containerWidth / 794;
        setCurrentScale(Math.min(scale, 1.5));
      } else {
        setCurrentScale(parseFloat(zoomLevel));
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [zoomLevel, view]);

  // JSON Editing
  const handleEditorChange = (value) => {
    setJsonText(value);
    try {
      const parsed = JSON.parse(value);
      setResumeData(parsed);
      setCompileError(null);
    } catch (e) {
      setCompileError(e.message);
    }
  };

  // Save
  const handleSave = async () => {
    if (compileError) return alert('Fix JSON errors before saving.');
    setIsSaving(true);
    try {
      const payload = {
        ...resumeData,
        template: selectedTemplate,
        fileName
      };

      if (savedResumeId) {
        await api.put(`/resume/${savedResumeId}`, payload);
      } else {
        const response = await api.post('/resume/build', payload);
        setSavedResumeId(response.data._id || response.data.resume?._id);
      }
    } catch (err) {
      console.error('Failed to save', err);
      alert('Failed to save resume.');
    } finally {
      setIsSaving(false);
    }
  };

  const startEditor = (tId) => {
    setSelectedTemplate(tId);
    setView('editor');
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-[#0a0a0a] text-[#a3a3a3]">Loading Editor...</div>;
  }

  if (view === 'gallery') {
    return (
      <div className="min-h-screen bg-[#0a0a0a] p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Select a Resume Template</h1>
            <p className="text-[#a3a3a3]">Choose a professional format to begin editing your source code.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TEMPLATES.map((t) => (
              <div 
                key={t.id} 
                className={`bg-[#121212] border border-[#262626] rounded-xl overflow-hidden hover:border-[#525252] transition-colors cursor-pointer group flex flex-col`}
                onClick={() => startEditor(t.id)}
              >
                <div className={`h-40 bg-[#1c1c1c] border-b border-[#262626] flex items-center justify-center p-4 relative overflow-hidden`}>
                  {/* Stylized Thumbnail */}
                  <div className={`w-[140px] h-[190px] bg-white shadow-xl ${t.color} border-t-[6px] p-2 overflow-hidden opacity-90 group-hover:opacity-100 transition-opacity translate-y-4`}>
                    <div className="w-1/2 h-2 bg-gray-300 mb-2"></div>
                    <div className="w-3/4 h-1 bg-gray-200 mb-1"></div>
                    <div className="w-full h-1 bg-gray-100 mb-4"></div>
                    <div className="w-full h-1 bg-gray-200 mb-1"></div>
                    <div className="w-full h-1 bg-gray-200 mb-1"></div>
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">{t.name}</h3>
                  <p className="text-xs text-blue-400 mb-3">{t.target}</p>
                  <p className="text-sm text-[#a3a3a3] flex-1">{t.desc}</p>
                  <Button className="w-full mt-4 bg-[#262626] hover:bg-[#333] text-white">Use Template</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Editor View
  return (
    <div className="h-screen flex flex-col bg-[#0a0a0a] overflow-hidden">
      {/* Top Navbar */}
      <div className="h-14 bg-[#121212] border-b border-[#262626] flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('gallery')} className="text-[#a3a3a3] hover:text-white flex items-center gap-2 text-sm">
            <ArrowLeft size={16} /> Templates
          </button>
          <div className="h-6 w-px bg-[#262626]"></div>
          <Input 
            value={fileName} 
            onChange={(e) => setFileName(e.target.value)}
            className="bg-transparent border-transparent hover:border-[#333] focus:border-blue-500 h-8 text-white px-2 w-48 font-medium"
          />
          <div className="hidden lg:flex items-center gap-2 ml-4">
            <span className="px-2 py-1 bg-[#262626] text-[#a3a3a3] text-[10px] uppercase font-bold rounded tracking-wider">
              {TEMPLATES.find(t => t.id === selectedTemplate)?.name}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {compileError ? (
            <span className="hidden md:flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 px-2 py-1 rounded">
              <AlertTriangle size={14} /> Parse Error
            </span>
          ) : (
            <span className="hidden md:flex items-center gap-1.5 text-xs text-emerald-400">
              <Check size={14} /> Valid Source
            </span>
          )}
          
          <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving} className="border-[#333] hover:bg-[#1a1a1a]">
            <Save size={14} className="mr-2" /> {isSaving ? 'Saving...' : 'Save'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate('/my-resumes')} className="border-[#333] text-purple-400 hover:bg-purple-900/20">
            <FileText size={14} className="mr-2" /> My Resumes
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
            <Download size={14} className="mr-2" /> Export PDF
          </Button>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden flex bg-[#121212] border-b border-[#262626] shrink-0">
        <button 
          onClick={() => setActiveTabMobile('code')}
          className={`flex-1 py-3 text-sm font-medium border-b-2 flex justify-center items-center gap-2 ${activeTabMobile === 'code' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[#a3a3a3]'}`}
        >
          <FileText size={16} /> Source Code
        </button>
        <button 
          onClick={() => setActiveTabMobile('preview')}
          className={`flex-1 py-3 text-sm font-medium border-b-2 flex justify-center items-center gap-2 ${activeTabMobile === 'preview' ? 'border-blue-500 text-blue-400' : 'border-transparent text-[#a3a3a3]'}`}
        >
          <LayoutTemplate size={16} /> Live Preview
        </button>
      </div>

      {/* Split Pane */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT: Monaco Editor */}
        <div className={`w-full lg:w-1/2 flex-col bg-[#1e1e1e] border-r border-[#262626] ${activeTabMobile === 'code' ? 'flex' : 'hidden lg:flex'}`}>
          <Editor
            height="100%"
            defaultLanguage="json"
            theme="vs-dark"
            value={jsonText}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              wordWrap: 'on',
              formatOnPaste: true,
              tabSize: 2,
              scrollBeyondLastLine: false,
              padding: { top: 16 }
            }}
          />
          {compileError && (
            <div className="bg-red-500/10 border-t border-red-500/20 p-3 shrink-0">
              <p className="text-xs text-red-400 font-mono flex items-start gap-2">
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>{compileError}</span>
              </p>
            </div>
          )}
        </div>

        {/* RIGHT: Live Preview */}
        <div className={`w-full lg:w-1/2 flex-col bg-[#0f0f11] relative ${activeTabMobile === 'preview' ? 'flex' : 'hidden lg:flex'}`}>
          
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2 bg-[#1a1a1a]/80 backdrop-blur border border-[#333] rounded-md px-2 py-1">
            <ZoomIn size={14} className="text-[#a3a3a3]" />
            <select 
              className="bg-transparent text-[#fafafa] text-xs outline-none cursor-pointer"
              value={zoomLevel}
              onChange={(e) => setZoomLevel(e.target.value)}
            >
              <option value="fit">Fit</option>
              <option value="0.75">75%</option>
              <option value="1">100%</option>
              <option value="1.25">125%</option>
            </select>
          </div>

          <div 
            ref={previewContainerRef}
            className="flex-1 overflow-auto custom-scrollbar p-8 flex justify-center items-start"
          >
            <div style={{ width: `${794 * currentScale}px`, height: `${1122 * currentScale}px` }} className="shrink-0 transition-all duration-200">
              <div 
                className="bg-white drop-shadow-2xl origin-top-left"
                style={{ 
                  transform: `scale(${currentScale})`, 
                  width: '794px', 
                  minHeight: '1122px',
                  boxSizing: 'border-box'
                }}
              >
                {(() => {
                  const renderData = { 
                    ...resumeData.personalInfo, 
                    photo: resumeData.personalInfo?.photo, 
                    fullName: resumeData.personalInfo?.fullName || 'Your Name', 
                    title: resumeData.personalInfo?.title || 'Professional Title', 
                    email: resumeData.personalInfo?.email || 'email@example.com', 
                    phone: resumeData.personalInfo?.phone || '+1 (555) 000-0000', 
                    location: resumeData.personalInfo?.location || 'City, State' 
                  };
                  const fullData = { ...resumeData, personalInfo: renderData };
                  
                  return (
                    <>
                      {selectedTemplate === 'elite' && <TemplateElite ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'amazon' && <TemplateAmazon ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'fresher' && <TemplateFresher ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'startup' && <TemplateStartup ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'academic' && <TemplateAcademic ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'overleaf' && <TemplateOverleaf ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'classic' && <TemplateClassicCorporate ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'twocolumn' && <TemplateTwoColumn ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'executive' && <TemplateExecutive ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'sidebar' && <TemplateSidebar ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'compact' && <TemplateCompact ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'elegant' && <TemplateElegant ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'bold' && <TemplateBold ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                      {selectedTemplate === 'international' && <TemplateInternational ref={printRef} data={fullData} settings={resumeData.settings || {}} />}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ResumeBuilder;
