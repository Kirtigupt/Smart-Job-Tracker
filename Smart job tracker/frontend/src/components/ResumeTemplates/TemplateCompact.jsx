import React, { forwardRef } from 'react';

const TemplateCompact = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {}, education = [], experience = [], projects = [], skills = {}, certifications = [], achievements = []
  } = data;
  const fontFam = settings.fontFamily || 'Helvetica Neue, Helvetica, Arial, sans-serif';

  return (
    <div ref={ref} className="bg-white" style={{ minHeight: '1122px', width: '794px', margin: '0 auto', boxSizing: 'border-box', fontFamily: fontFam, color: '#000', padding: '24px 32px', lineHeight: '1.2' }}>
      
      <header className="mb-3 text-center border-b border-black pb-2">
        <h1 className="text-2xl font-bold uppercase tracking-tight">{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div className="text-[12px] flex justify-center gap-3 mt-1 font-medium">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
        </div>
      </header>

      {personalInfo.summary && (
        <section className="mb-2">
          <p className="text-[11px] text-justify leading-tight">{personalInfo.summary}</p>
        </section>
      )}

      {skills && (skills.languages || skills.frameworks || skills.databases || skills.cloud) && (
        <section className="mb-2">
          <h2 className="text-[11px] font-bold uppercase border-b border-gray-400 mb-1">Skills</h2>
          <div className="text-[10px] leading-tight">
            {skills.languages && <div><span className="font-bold">Languages:</span> {skills.languages}</div>}
            {skills.frameworks && <div><span className="font-bold">Frameworks:</span> {skills.frameworks}</div>}
            {skills.databases && <div><span className="font-bold">Databases:</span> {skills.databases}</div>}
            {skills.cloud && <div><span className="font-bold">Cloud/Tools:</span> {skills.cloud}</div>}
          </div>
        </section>
      )}

      {experience && experience.length > 0 && (
        <section className="mb-2">
          <h2 className="text-[11px] font-bold uppercase border-b border-gray-400 mb-1">Experience</h2>
          <div className="flex flex-col gap-1">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[10px]">
                <div className="flex justify-between font-bold">
                  <span>{exp.company} — {exp.role}</span>
                  <span>{exp.duration}</span>
                </div>
                {exp.description && (
                  <div className="pl-3 mt-0.5">
                    {exp.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-0.5 relative before:content-['•'] before:absolute before:-left-3">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {projects && projects.length > 0 && (
        <section className="mb-2">
          <h2 className="text-[11px] font-bold uppercase border-b border-gray-400 mb-1">Projects</h2>
          <div className="flex flex-col gap-1">
            {projects.map((proj, idx) => (
              <div key={idx} className="text-[10px]">
                <div className="flex justify-between font-bold">
                  <span>{proj.title} {proj.techStack && <span className="font-normal italic">| {proj.techStack}</span>}</span>
                  <span className="font-normal">{proj.link || proj.githubLink}</span>
                </div>
                {proj.description && (
                  <div className="pl-3 mt-0.5">
                    {proj.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-0.5 relative before:content-['•'] before:absolute before:-left-3">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education && education.length > 0 && (
        <section className="mb-2">
          <h2 className="text-[11px] font-bold uppercase border-b border-gray-400 mb-1">Education</h2>
          {education.map((edu, idx) => (
            <div key={idx} className="text-[10px] flex justify-between">
              <div><span className="font-bold">{edu.institution}</span> — {edu.degree} in {edu.branch} {edu.gpa && `(GPA: ${edu.gpa})`}</div>
              <div className="font-bold">{edu.startYear} - {edu.endYear}</div>
            </div>
          ))}
        </section>
      )}

      {((certifications && certifications.length > 0) || (achievements && achievements.length > 0)) && (
        <section className="mb-2">
          <h2 className="text-[11px] font-bold uppercase border-b border-gray-400 mb-1">Certifications & Achievements</h2>
          <div className="text-[10px] pl-3 flex flex-col gap-0.5">
            {certifications && certifications.map((cert, idx) => (
              <div key={`cert-${idx}`} className="relative before:content-['•'] before:absolute before:-left-3">{cert}</div>
            ))}
            {achievements && achievements.map((ach, idx) => (
              <div key={`ach-${idx}`} className="relative before:content-['•'] before:absolute before:-left-3">
                <span className="font-bold">{ach.title}</span>{ach.description ? `: ${ach.description}` : ''}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});
TemplateCompact.displayName = 'TemplateCompact';
export default TemplateCompact;
