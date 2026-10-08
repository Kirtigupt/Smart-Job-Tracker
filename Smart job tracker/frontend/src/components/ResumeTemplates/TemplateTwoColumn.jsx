import React, { forwardRef } from 'react';

const TemplateTwoColumn = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}, certifications = []
  } = data;
  const fontFam = settings.fontFamily || 'Inter, sans-serif';
  const primaryColor = settings.primaryColor || '#2563eb';

  return (
    <div ref={ref} className="bg-white flex" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#333' }}>
      
      {/* Left Column */}
      <div className="w-[30%] text-white p-8" style={{ backgroundColor: primaryColor }}>
        <h1 className="text-3xl font-bold leading-tight mb-2">{personalInfo.fullName || 'Your Name'}</h1>
        <div className="text-[14px] font-medium opacity-90 mb-8">{personalInfo.title}</div>
        
        <div className="text-[11px] flex flex-col gap-3 opacity-90 mb-8">
          {personalInfo.email && <div>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.location && <div>{personalInfo.location}</div>}
          {personalInfo.linkedin && <div>{personalInfo.linkedin}</div>}
        </div>

        {education && education.length > 0 && (
          <div className="mb-8">
            <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3 border-b border-white/20 pb-1">Education</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="text-[11px] mb-3">
                <div className="font-bold">{edu.degree}</div>
                <div className="opacity-90">{edu.institution}</div>
                <div className="opacity-75">{edu.endYear}</div>
              </div>
            ))}
          </div>
        )}

        {(skills.languages || skills.frameworks) && (
          <div className="mb-8">
            <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3 border-b border-white/20 pb-1">Skills</h2>
            <div className="text-[11px] leading-relaxed opacity-90">
              {skills.languages && <div className="mb-1"><span className="font-bold">Lang:</span> {skills.languages}</div>}
              {skills.frameworks && <div className="mb-1"><span className="font-bold">Tech:</span> {skills.frameworks}</div>}
            </div>
          </div>
        )}
      </div>

      {/* Right Column */}
      <div className="w-[70%] p-8 bg-gray-50">
        {personalInfo.summary && (
          <section className="mb-6">
            <h2 className="text-[16px] font-bold text-gray-800 uppercase tracking-widest mb-2" style={{ color: primaryColor }}>Profile</h2>
            <p className="text-[12px] text-gray-600 leading-relaxed">{personalInfo.summary}</p>
          </section>
        )}

        {experience && experience.length > 0 && (
          <section className="mb-6">
            <h2 className="text-[16px] font-bold text-gray-800 uppercase tracking-widest mb-3" style={{ color: primaryColor }}>Experience</h2>
            <div className="flex flex-col gap-4">
              {experience.map((exp, idx) => (
                <div key={idx} className="text-[12px]">
                  <div className="flex justify-between font-bold text-gray-800">
                    <span>{exp.role}</span>
                    <span className="text-gray-500">{exp.duration}</span>
                  </div>
                  <div className="text-gray-600 font-medium mb-1">{exp.company}</div>
                  {exp.description && (
                    <div className="pl-3 text-gray-600">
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

        {projects && projects.length > 0 && (
          <section className="mb-6">
            <h2 className="text-[16px] font-bold text-gray-800 uppercase tracking-widest mb-3" style={{ color: primaryColor }}>Projects</h2>
            <div className="flex flex-col gap-3">
              {projects.map((proj, idx) => (
                <div key={idx} className="text-[12px]">
                  <div className="font-bold text-gray-800">{proj.title}</div>
                  <div className="text-gray-500 italic mb-1">{proj.techStack}</div>
                  {proj.description && <div className="text-gray-600">{proj.description.replace(/^•\s*/g, '')}</div>}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
});
TemplateTwoColumn.displayName = 'TemplateTwoColumn';
export default TemplateTwoColumn;
