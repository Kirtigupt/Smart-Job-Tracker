import React, { forwardRef } from 'react';

const TemplateExecutive = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}
  } = data;
  const fontFam = settings.fontFamily || 'Georgia, serif';

  return (
    <div ref={ref} className="bg-white" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#111', padding: '56px' }}>
      
      <div className="text-center border-b-4 border-gray-900 pb-6 mb-6">
        <h1 className="text-5xl font-extrabold uppercase tracking-widest">{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="text-xl text-gray-600 mt-2 tracking-widest uppercase">{personalInfo.title}</div>
        <div className="text-[12px] flex justify-center gap-4 mt-3 text-gray-500 font-sans">
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.email && <span>{personalInfo.email}</span>}
        </div>
      </div>

      {personalInfo.summary && (
        <section className="mb-6 text-center">
          <p className="text-[14px] text-gray-700 leading-relaxed font-sans max-w-2xl mx-auto">{personalInfo.summary}</p>
        </section>
      )}

      {experience && experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-widest mb-4 text-center border-b border-gray-300 pb-2">Professional Experience</h2>
          <div className="flex flex-col gap-5">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[13px] font-sans">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-base font-bold text-gray-900">{exp.role}</span>
                  <span className="text-gray-500 font-semibold">{exp.duration}</span>
                </div>
                <div className="text-gray-600 font-bold uppercase tracking-wide text-[11px] mb-2">{exp.company}</div>
                {exp.description && (
                  <div className="text-gray-700 leading-relaxed text-justify">
                    {exp.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-1">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education && education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-bold uppercase tracking-widest mb-4 text-center border-b border-gray-300 pb-2">Education</h2>
          <div className="flex justify-center gap-10">
            {education.map((edu, idx) => (
              <div key={idx} className="text-[13px] font-sans text-center">
                <div className="font-bold text-gray-900">{edu.degree}</div>
                <div className="text-gray-600">{edu.institution}</div>
                <div className="text-gray-500">{edu.endYear}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});
TemplateExecutive.displayName = 'TemplateExecutive';
export default TemplateExecutive;
