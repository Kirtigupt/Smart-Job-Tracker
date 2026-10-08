import React, { forwardRef } from 'react';

const TemplateClassicCorporate = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {},
    education = [],
    experience = [],
    projects = [],
    skills = {},
    certifications = [],
    achievements = []
  } = data;

  const fontFam = settings.fontFamily || 'Arial, Helvetica, sans-serif';

  return (
    <div ref={ref} className="bg-white" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#333', padding: '48px', lineHeight: '1.5' }}>
      <header className="border-b-2 border-gray-300 pb-4 mb-4">
        <h1 className="text-4xl font-bold text-gray-800 tracking-tight">{personalInfo.fullName || 'Your Name'}</h1>
        <div className="text-[14px] text-gray-500 mt-1 uppercase tracking-widest">{personalInfo.title}</div>
        <div className="text-[11px] text-gray-500 flex gap-3 mt-2">
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.phone && <span>• {personalInfo.phone}</span>}
          {personalInfo.email && <span>• {personalInfo.email}</span>}
        </div>
      </header>
      
      {personalInfo.summary && (
        <section className="mb-5">
          <h2 className="text-[12px] font-bold text-gray-800 uppercase tracking-widest mb-2">Professional Summary</h2>
          <p className="text-[12px] text-gray-700 leading-relaxed">{personalInfo.summary}</p>
        </section>
      )}

      {experience && experience.length > 0 && (
        <section className="mb-5">
          <h2 className="text-[12px] font-bold text-gray-800 uppercase tracking-widest mb-3 border-b border-gray-200 pb-1">Experience</h2>
          <div className="flex flex-col gap-4">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[12px]">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-gray-800">{exp.role}</span>
                  <span className="text-gray-500 font-semibold">{exp.duration}</span>
                </div>
                <div className="text-gray-600 mb-1">{exp.company}</div>
                {exp.description && (
                  <div className="pl-3 text-gray-700">
                    {exp.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-0.5 relative before:content-['•'] before:absolute before:-left-3 before:text-gray-400">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education && education.length > 0 && (
        <section className="mb-5">
          <h2 className="text-[12px] font-bold text-gray-800 uppercase tracking-widest mb-3 border-b border-gray-200 pb-1">Education</h2>
          {education.map((edu, idx) => (
            <div key={idx} className="text-[12px] mb-2">
              <div className="flex justify-between font-bold text-gray-800">
                <span>{edu.degree} in {edu.branch}</span>
                <span className="text-gray-500">{edu.endYear}</span>
              </div>
              <div className="text-gray-600">{edu.institution} {edu.gpa && `• GPA: ${edu.gpa}`}</div>
            </div>
          ))}
        </section>
      )}

      {projects && projects.length > 0 && (
        <section className="mb-5">
          <h2 className="text-[12px] font-bold text-gray-800 uppercase tracking-widest mb-3 border-b border-gray-200 pb-1">Key Projects</h2>
          {projects.map((proj, idx) => (
             <div key={idx} className="text-[12px] mb-2">
                <span className="font-bold text-gray-800">{proj.title}</span> {proj.techStack && <span className="text-gray-500">| {proj.techStack}</span>}
                {proj.description && <div className="text-gray-700 mt-0.5">{proj.description.replace(/^•\s*/g, '')}</div>}
             </div>
          ))}
        </section>
      )}
    </div>
  );
});
TemplateClassicCorporate.displayName = 'TemplateClassicCorporate';
export default TemplateClassicCorporate;
