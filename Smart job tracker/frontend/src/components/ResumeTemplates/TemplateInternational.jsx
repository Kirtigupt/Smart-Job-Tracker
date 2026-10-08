import React, { forwardRef } from 'react';

const TemplateInternational = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}, certifications = []
  } = data;
  const fontFam = settings.fontFamily || 'Arial, sans-serif';
  const primaryColor = settings.primaryColor || '#0369a1'; // sky-700

  return (
    <div ref={ref} className="bg-white" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#222', padding: '40px 50px', lineHeight: '1.5' }}>
      
      <header className="mb-6 flex flex-col items-start border-b-[3px] pb-4" style={{ borderColor: primaryColor }}>
        <h1 className="text-4xl font-normal tracking-wide text-gray-900 mb-1">{personalInfo.fullName || 'Your Name'}</h1>
        <div className="text-[16px] text-gray-600 mb-3">{personalInfo.title}</div>
        <div className="text-[11px] text-gray-500 flex gap-4">
          {personalInfo.location && <span className="flex items-center gap-1">📍 {personalInfo.location}</span>}
          {personalInfo.phone && <span className="flex items-center gap-1">📞 {personalInfo.phone}</span>}
          {personalInfo.email && <span className="flex items-center gap-1">✉️ {personalInfo.email}</span>}
          {personalInfo.linkedin && <span className="flex items-center gap-1">🔗 {personalInfo.linkedin}</span>}
        </div>
      </header>

      <div className="flex gap-8">
        {/* Left main content */}
        <div className="w-[65%] flex flex-col gap-6">
          {personalInfo.summary && (
            <section>
              <h2 className="text-[14px] font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Professional Summary</h2>
              <p className="text-[12px] text-gray-700 leading-relaxed text-justify">{personalInfo.summary}</p>
            </section>
          )}

          {experience && experience.length > 0 && (
            <section>
              <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Work Experience</h2>
              <div className="flex flex-col gap-4">
                {experience.map((exp, idx) => (
                  <div key={idx} className="text-[12px]">
                    <div className="font-bold text-gray-900">{exp.role}</div>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-gray-600 font-medium">{exp.company}</span>
                      <span className="text-[11px] text-gray-500 italic">{exp.duration}</span>
                    </div>
                    {exp.description && (
                      <div className="pl-3 text-gray-700">
                        {exp.description.split('\n').map((line, i) => (
                          line.trim() ? <div key={i} className="mb-1 relative before:content-['•'] before:absolute before:-left-3 before:text-gray-400">{line.replace(/^•\s*/, '')}</div> : null
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {projects && projects.length > 0 && (
            <section>
              <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Projects</h2>
              <div className="flex flex-col gap-3">
                {projects.map((proj, idx) => (
                  <div key={idx} className="text-[12px]">
                    <div className="font-bold text-gray-900">{proj.title}</div>
                    {proj.description && <div className="text-gray-700 mt-1">{proj.description.replace(/^•\s*/g, '')}</div>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right sidebar */}
        <div className="w-[35%] flex flex-col gap-6">
          {education && education.length > 0 && (
            <section>
              <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Education</h2>
              <div className="flex flex-col gap-3">
                {education.map((edu, idx) => (
                  <div key={idx} className="text-[12px]">
                    <div className="font-bold text-gray-900">{edu.degree}</div>
                    <div className="text-gray-700">{edu.branch}</div>
                    <div className="text-gray-500 text-[11px] mt-1">{edu.institution}</div>
                    <div className="text-gray-400 text-[10px] italic">{edu.startYear} - {edu.endYear}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {skills && (skills.languages || skills.frameworks || skills.databases || skills.cloud) && (
            <section>
              <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Skills</h2>
              <div className="text-[12px] text-gray-700 flex flex-col gap-2">
                {skills.languages && <div><span className="font-bold text-gray-900 block mb-0.5">Languages</span> {skills.languages}</div>}
                {skills.frameworks && <div><span className="font-bold text-gray-900 block mb-0.5">Frameworks</span> {skills.frameworks}</div>}
                {skills.databases && <div><span className="font-bold text-gray-900 block mb-0.5">Databases</span> {skills.databases}</div>}
                {skills.cloud && <div><span className="font-bold text-gray-900 block mb-0.5">Cloud</span> {skills.cloud}</div>}
              </div>
            </section>
          )}

          {certifications && certifications.length > 0 && (
            <section>
              <h2 className="text-[14px] font-bold uppercase tracking-wider mb-3" style={{ color: primaryColor }}>Certifications</h2>
              <div className="text-[12px] text-gray-700 flex flex-col gap-2">
                {certifications.map((cert, idx) => (
                  <div key={idx} className="font-medium">{cert}</div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
});
TemplateInternational.displayName = 'TemplateInternational';
export default TemplateInternational;
