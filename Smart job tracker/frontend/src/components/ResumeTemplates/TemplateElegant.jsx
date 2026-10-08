import React, { forwardRef } from 'react';

const TemplateElegant = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}
  } = data;
  const fontFam = settings.fontFamily || 'Palatino, "Palatino Linotype", "Book Antiqua", serif';
  const primaryColor = settings.primaryColor || '#475569'; // Slate 600

  return (
    <div ref={ref} className="bg-[#fcfcfc]" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#334155', padding: '64px', lineHeight: '1.6' }}>
      
      <header className="mb-10 text-center">
        <h1 className="text-4xl tracking-widest uppercase mb-3 text-slate-800" style={{ fontWeight: 300 }}>{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="text-[13px] tracking-[0.2em] uppercase text-slate-500 mb-4">{personalInfo.title}</div>
        <div className="text-[11px] flex justify-center gap-4 text-slate-400 font-sans tracking-wide">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
      </header>

      {personalInfo.summary && (
        <section className="mb-8">
          <p className="text-[13px] text-center italic text-slate-600 max-w-2xl mx-auto leading-relaxed">"{personalInfo.summary}"</p>
        </section>
      )}

      {experience && experience.length > 0 && (
        <section className="mb-8">
          <h2 className="text-[14px] font-bold uppercase tracking-widest text-slate-800 mb-6 text-center">Experience</h2>
          <div className="flex flex-col gap-6">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[12px]">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-[14px] font-semibold text-slate-800">{exp.role}</span>
                  <span className="text-[11px] text-slate-400 font-sans uppercase tracking-wider">{exp.duration}</span>
                </div>
                <div className="text-slate-500 italic mb-2">{exp.company}</div>
                {exp.description && (
                  <div className="text-slate-600 leading-relaxed text-justify">
                    {exp.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-1.5">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex gap-10">
        {education && education.length > 0 && (
          <section className="mb-8 flex-1">
            <h2 className="text-[14px] font-bold uppercase tracking-widest text-slate-800 mb-6 text-center">Education</h2>
            <div className="flex flex-col gap-4">
              {education.map((edu, idx) => (
                <div key={idx} className="text-[12px] text-center">
                  <div className="font-semibold text-slate-800 mb-1">{edu.degree}</div>
                  <div className="text-slate-500 italic mb-1">{edu.institution}</div>
                  <div className="text-[11px] text-slate-400 font-sans uppercase tracking-wider">{edu.startYear} - {edu.endYear}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {skills && (skills.languages || skills.frameworks) && (
          <section className="mb-8 flex-1">
            <h2 className="text-[14px] font-bold uppercase tracking-widest text-slate-800 mb-6 text-center">Expertise</h2>
            <div className="text-[12px] text-center text-slate-600 leading-loose">
              {skills.languages && <div className="mb-2"><span className="font-semibold text-slate-800">Languages:</span><br/> {skills.languages}</div>}
              {skills.frameworks && <div><span className="font-semibold text-slate-800">Frameworks:</span><br/> {skills.frameworks}</div>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
});
TemplateElegant.displayName = 'TemplateElegant';
export default TemplateElegant;
