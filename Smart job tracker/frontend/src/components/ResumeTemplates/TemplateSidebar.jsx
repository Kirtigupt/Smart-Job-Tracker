import React, { forwardRef } from 'react';

const TemplateSidebar = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}
  } = data;
  const fontFam = settings.fontFamily || 'ui-sans-serif, system-ui, sans-serif';

  return (
    <div ref={ref} className="bg-white flex" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#333' }}>
      
      <div className="w-[35%] bg-gray-900 text-gray-300 p-8">
        <h1 className="text-3xl font-black text-white mb-1 uppercase tracking-tight">{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="text-[13px] font-bold text-gray-400 uppercase tracking-widest mb-10">{personalInfo.title}</div>
        
        <h2 className="text-[12px] font-bold text-white uppercase tracking-widest mb-4">Contact</h2>
        <div className="text-[11px] flex flex-col gap-3 mb-10">
          {personalInfo.email && <div>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.location && <div>{personalInfo.location}</div>}
          {personalInfo.linkedin && <div>{personalInfo.linkedin}</div>}
        </div>

        {education && education.length > 0 && (
          <div className="mb-10">
            <h2 className="text-[12px] font-bold text-white uppercase tracking-widest mb-4">Education</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="text-[11px] mb-4">
                <div className="font-bold text-gray-200">{edu.degree}</div>
                <div>{edu.institution}</div>
                <div className="text-gray-500 mt-1">{edu.endYear}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="w-[65%] p-8">
        {personalInfo.summary && (
          <section className="mb-8">
            <h2 className="text-[18px] font-black text-gray-900 uppercase tracking-tight mb-3">Profile</h2>
            <p className="text-[12px] text-gray-600 leading-relaxed">{personalInfo.summary}</p>
          </section>
        )}

        {experience && experience.length > 0 && (
          <section className="mb-8">
            <h2 className="text-[18px] font-black text-gray-900 uppercase tracking-tight mb-4">Experience</h2>
            <div className="flex flex-col gap-5">
              {experience.map((exp, idx) => (
                <div key={idx} className="text-[12px]">
                  <div className="font-black text-gray-800 text-[14px]">{exp.role}</div>
                  <div className="text-gray-500 font-bold mb-2">{exp.company} | {exp.duration}</div>
                  {exp.description && (
                    <div className="text-gray-600 leading-relaxed pl-3 border-l-2 border-gray-200">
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

        {skills && (skills.languages || skills.frameworks) && (
          <section className="mb-8">
            <h2 className="text-[18px] font-black text-gray-900 uppercase tracking-tight mb-4">Skills</h2>
            <div className="text-[12px] text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
              {skills.languages && <div className="mb-2"><span className="font-bold text-gray-800">Languages:</span> {skills.languages}</div>}
              {skills.frameworks && <div><span className="font-bold text-gray-800">Frameworks:</span> {skills.frameworks}</div>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
});
TemplateSidebar.displayName = 'TemplateSidebar';
export default TemplateSidebar;
