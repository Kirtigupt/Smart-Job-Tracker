import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ResumeBuilder = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form State
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '', email: '', phone: '', linkedin: '', github: '', portfolio: '', summary: ''
  });
  
  const [education, setEducation] = useState([{ degree: '', institution: '', year: '', gpa: '' }]);
  const [experience, setExperience] = useState([{ role: '', company: '', duration: '', description: '' }]);
  const [projects, setProjects] = useState([{ title: '', techStack: '', link: '', description: '' }]);
  const [skills, setSkills] = useState('');
  const [certifications, setCertifications] = useState('');

  const handlePersonalInfoChange = (e) => {
    setPersonalInfo({ ...personalInfo, [e.target.name]: e.target.value });
  };

  const handleArrayChange = (setter, index, field, value) => {
    setter(prev => {
      const newArray = [...prev];
      newArray[index][field] = value;
      return newArray;
    });
  };

  const addArrayItem = (setter, emptyItem) => {
    setter(prev => [...prev, emptyItem]);
  };

  const removeArrayItem = (setter, index) => {
    setter(prev => prev.filter((_, i) => i !== index));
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
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        certifications: certifications.split(',').map(c => c.trim()).filter(c => c),
        analyze: true // Trigger NLP Analysis immediately
      };
      
      const response = await api.post('/resume/build', payload);
      // Navigate to the dashboard or resume list
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to build and analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 md:p-8 flex flex-col xl:flex-row gap-8">
      {/* LEFT: Builder Form */}
      <div className="w-full xl:w-1/2 flex flex-col gap-6 overflow-y-auto pr-4 custom-scrollbar" style={{ maxHeight: 'calc(100vh - 4rem)' }}>
        <div>
          <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 mb-2">
            Resume Builder
          </h1>
          <p className="text-slate-400">Fill in your details to generate an ATS-friendly resume.</p>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl">{error}</div>}

        {/* Personal Info */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-emerald-300 mb-4 border-b border-slate-700 pb-2">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="fullName" placeholder="Full Name" value={personalInfo.fullName} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
            <input name="email" placeholder="Email" value={personalInfo.email} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
            <input name="phone" placeholder="Phone" value={personalInfo.phone} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
            <input name="linkedin" placeholder="LinkedIn URL" value={personalInfo.linkedin} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
            <input name="github" placeholder="GitHub URL" value={personalInfo.github} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
            <input name="portfolio" placeholder="Portfolio URL" value={personalInfo.portfolio} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
            <textarea name="summary" placeholder="Professional Summary" value={personalInfo.summary} onChange={handlePersonalInfoChange} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white md:col-span-2 h-24 resize-none" />
          </div>
        </div>

        {/* Experience */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-emerald-300 mb-4 border-b border-slate-700 pb-2">Experience</h2>
          {experience.map((exp, idx) => (
            <div key={idx} className="bg-slate-900/50 p-4 rounded-xl mb-4 border border-slate-700 relative">
              <button onClick={() => removeArrayItem(setExperience, idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-300">✕</button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input placeholder="Role (e.g. Frontend Engineer)" value={exp.role} onChange={(e) => handleArrayChange(setExperience, idx, 'role', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
                <input placeholder="Company" value={exp.company} onChange={(e) => handleArrayChange(setExperience, idx, 'company', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
                <input placeholder="Duration (e.g. Jan 2020 - Present)" value={exp.duration} onChange={(e) => handleArrayChange(setExperience, idx, 'duration', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white md:col-span-2" />
                <textarea placeholder="Description (Use bullet points for ATS)" value={exp.description} onChange={(e) => handleArrayChange(setExperience, idx, 'description', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white md:col-span-2 h-24 resize-none" />
              </div>
            </div>
          ))}
          <button onClick={() => addArrayItem(setExperience, { role: '', company: '', duration: '', description: '' })} className="text-emerald-400 font-medium hover:text-emerald-300">+ Add Experience</button>
        </div>

        {/* Projects */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
          <h2 className="text-2xl font-bold text-emerald-300 mb-4 border-b border-slate-700 pb-2">Projects</h2>
          {projects.map((proj, idx) => (
            <div key={idx} className="bg-slate-900/50 p-4 rounded-xl mb-4 border border-slate-700 relative">
              <button onClick={() => removeArrayItem(setProjects, idx)} className="absolute top-2 right-2 text-red-400 hover:text-red-300">✕</button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input placeholder="Project Title" value={proj.title} onChange={(e) => handleArrayChange(setProjects, idx, 'title', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
                <input placeholder="Tech Stack (e.g. React, Node, MongoDB)" value={proj.techStack} onChange={(e) => handleArrayChange(setProjects, idx, 'techStack', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white" />
                <input placeholder="Project Link" value={proj.link} onChange={(e) => handleArrayChange(setProjects, idx, 'link', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white md:col-span-2" />
                <textarea placeholder="Description" value={proj.description} onChange={(e) => handleArrayChange(setProjects, idx, 'description', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white md:col-span-2 h-24 resize-none" />
              </div>
            </div>
          ))}
          <button onClick={() => addArrayItem(setProjects, { title: '', techStack: '', link: '', description: '' })} className="text-emerald-400 font-medium hover:text-emerald-300">+ Add Project</button>
        </div>

        {/* Education & Skills */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xl font-bold text-emerald-300 mb-4 border-b border-slate-700 pb-2">Education</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="mb-4">
                <div className="grid grid-cols-1 gap-2">
                  <input placeholder="Degree (e.g. BS Computer Science)" value={edu.degree} onChange={(e) => handleArrayChange(setEducation, idx, 'degree', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm" />
                  <input placeholder="Institution" value={edu.institution} onChange={(e) => handleArrayChange(setEducation, idx, 'institution', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm" />
                  <div className="flex gap-2">
                    <input placeholder="Year" value={edu.year} onChange={(e) => handleArrayChange(setEducation, idx, 'year', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm w-1/2" />
                    <input placeholder="GPA" value={edu.gpa} onChange={(e) => handleArrayChange(setEducation, idx, 'gpa', e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-white text-sm w-1/2" />
                  </div>
                </div>
              </div>
            ))}
            <button onClick={() => addArrayItem(setEducation, { degree: '', institution: '', year: '', gpa: '' })} className="text-emerald-400 text-sm font-medium">+ Add Education</button>
          </div>
          <div>
            <h2 className="text-xl font-bold text-emerald-300 mb-4 border-b border-slate-700 pb-2">Skills & Certs</h2>
            <textarea placeholder="Skills (comma separated e.g. React, Node.js, Python)" value={skills} onChange={(e) => setSkills(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white w-full h-24 resize-none mb-4" />
            <textarea placeholder="Certifications (comma separated)" value={certifications} onChange={(e) => setCertifications(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-white w-full h-16 resize-none" />
          </div>
        </div>

        <button 
          onClick={handleSaveAndAnalyze}
          disabled={loading}
          className="w-full py-4 mt-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 rounded-xl font-bold text-xl shadow-lg transition-all"
        >
          {loading ? 'Building & Analyzing...' : 'Save & Analyze Resume'}
        </button>
      </div>

      {/* RIGHT: Live ATS Preview */}
      <div className="w-full xl:w-1/2 bg-white text-black p-8 rounded-lg shadow-2xl overflow-y-auto font-serif" style={{ maxHeight: 'calc(100vh - 4rem)' }}>
        <div className="border-b-2 border-black pb-4 mb-4 text-center">
          <h1 className="text-3xl font-bold uppercase tracking-widest">{personalInfo.fullName || 'YOUR NAME'}</h1>
          <div className="flex flex-wrap justify-center gap-3 text-sm mt-2 font-sans">
            {personalInfo.email && <span>{personalInfo.email}</span>}
            {personalInfo.phone && <span>• {personalInfo.phone}</span>}
            {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
            {personalInfo.github && <span>• {personalInfo.github}</span>}
          </div>
        </div>

        {personalInfo.summary && (
          <div className="mb-4">
            <p className="text-sm">{personalInfo.summary}</p>
          </div>
        )}

        {experience[0]?.role && (
          <div className="mb-4">
            <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Experience</h2>
            {experience.map((exp, i) => exp.role && (
              <div key={i} className="mb-3">
                <div className="flex justify-between font-bold text-sm">
                  <span>{exp.role}</span>
                  <span>{exp.duration}</span>
                </div>
                <div className="italic text-sm mb-1">{exp.company}</div>
                <p className="text-sm whitespace-pre-wrap">{exp.description}</p>
              </div>
            ))}
          </div>
        )}

        {projects[0]?.title && (
          <div className="mb-4">
            <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Projects</h2>
            {projects.map((proj, i) => proj.title && (
              <div key={i} className="mb-3">
                <div className="font-bold text-sm">
                  {proj.title} <span className="font-normal italic">| {proj.techStack}</span>
                </div>
                {proj.link && <a href={proj.link} className="text-xs text-blue-600 block mb-1">{proj.link}</a>}
                <p className="text-sm whitespace-pre-wrap">{proj.description}</p>
              </div>
            ))}
          </div>
        )}

        {education[0]?.degree && (
          <div className="mb-4">
            <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Education</h2>
            {education.map((edu, i) => edu.degree && (
              <div key={i} className="flex justify-between text-sm mb-1">
                <div><span className="font-bold">{edu.institution}</span>, {edu.degree}</div>
                <div>{edu.year} {edu.gpa && `| GPA: ${edu.gpa}`}</div>
              </div>
            ))}
          </div>
        )}

        {(skills || certifications) && (
          <div className="mb-4">
            <h2 className="text-lg font-bold uppercase border-b border-gray-400 mb-2">Skills & Certifications</h2>
            {skills && <div className="text-sm mb-1"><span className="font-bold">Skills: </span>{skills}</div>}
            {certifications && <div className="text-sm"><span className="font-bold">Certifications: </span>{certifications}</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeBuilder;
