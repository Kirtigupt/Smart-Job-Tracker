import React, { forwardRef } from 'react';

const TemplateBold = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}
  } = data;
  const fontFam = settings.fontFamily || 'system-ui, -apple-system, sans-serif';
  const primaryColor = settings.primaryColor || '#0f172a';

  return (
    <div ref={ref} className="bg-white" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#333', padding: '0' }}>
      
      {/* Header Block */}
      <header className="p-12 text-white" style={{ backgroundColor: primaryColor }}>
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-2">{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="text-xl font-medium opacity-90 mb-6">{personalInfo.title}</div>
        <div className="text-[12px] flex flex-wrap gap-x-6 gap-y-2 opacity-80 font-medium">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
        </div>
      </header>

      <div className="p-12">
        {personalInfo.summary && (
          <section className="mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900 mb-3 flex items-center gap-4">
              Profile
              <div className="h-1 flex-1 bg-gray-200"></div>
            </h2>
            <p className="text-[13px] text-gray-700 leading-relaxed font-medium">{personalInfo.summary}</p>
          </section>
        )}

        {experience && experience.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900 mb-5 flex items-center gap-4">
              Experience
              <div className="h-1 flex-1 bg-gray-200"></div>
            </h2>
            <div className="flex flex-col gap-6">
              {experience.map((exp, idx) => (
                <div key={idx} className="text-[13px]">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-[16px] font-black text-gray-900">{exp.role}</span>
                    <span className="text-[12px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">{exp.duration}</span>
                  </div>
                  <div className="text-[14px] font-bold text-[color:var(--primary)] mb-2" style={{ color: primaryColor }}>{exp.company}</div>
                  {exp.description && (
                    <div className="text-gray-700 leading-relaxed">
                      {exp.description.split('\n').map((line, i) => (
                        line.trim() ? <div key={i} className="mb-1 flex items-start gap-2">
                          <span className="text-gray-300 font-black mt-0.5">›</span>
                          <span>{line.replace(/^•\s*/, '')}</span>
                        </div> : null
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex gap-8">
          {education && education.length > 0 && (
            <section className="mb-8 flex-1">
              <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900 mb-5 flex items-center gap-4">
                Education
                <div className="h-1 flex-1 bg-gray-200"></div>
              </h2>
              <div className="flex flex-col gap-5">
                {education.map((edu, idx) => (
                  <div key={idx} className="text-[13px]">
                    <div className="font-black text-gray-900 text-[14px]">{edu.degree}</div>
                    <div className="font-bold text-[color:var(--primary)]" style={{ color: primaryColor }}>{edu.institution}</div>
                    <div className="text-gray-500 font-medium mt-1">{edu.startYear} - {edu.endYear}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {skills && (skills.languages || skills.frameworks) && (
            <section className="mb-8 flex-1">
              <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900 mb-5 flex items-center gap-4">
                Skills
                <div className="h-1 flex-1 bg-gray-200"></div>
              </h2>
              <div className="text-[13px] text-gray-700 leading-relaxed font-medium">
                {skills.languages && <div className="mb-3"><div className="font-black text-gray-900 uppercase text-[11px] tracking-wider mb-1">Languages</div> {skills.languages}</div>}
                {skills.frameworks && <div><div className="font-black text-gray-900 uppercase text-[11px] tracking-wider mb-1">Frameworks</div> {skills.frameworks}</div>}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
});
TemplateBold.displayName = 'TemplateBold';
export default TemplateBold;
