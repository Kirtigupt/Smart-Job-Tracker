import React, { forwardRef } from 'react';

const TemplateOverleaf = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {},
    education = [],
    experience = [],
    projects = [],
    skills = {},
    certifications = [],
    achievements = [],
    leadership = [],
    interests = ''
  } = data;

  const fontFam = settings.fontFamily || '"Times New Roman", Times, serif';

  const SectionHeader = ({ title }) => (
    <div className="mb-2 mt-4">
      <h2 className="text-[13px] font-bold uppercase tracking-wider text-black">{title}</h2>
      <div className="w-full h-px bg-black mt-0.5"></div>
    </div>
  );

  return (
    <div
      ref={ref}
      className="bg-white"
      style={{
        minHeight: '1122px',
        width: '794px',
        margin: '0 auto',
        boxSizing: 'border-box',
        fontFamily: fontFam,
        color: '#000',
        padding: '48px 56px',
        lineHeight: '1.4'
      }}
    >
      {/* Header */}
      <header className="text-center mb-6">
        <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: fontFam }}>{personalInfo.fullName || 'Your Name'}</h1>
        {personalInfo.title && <div className="text-[15px] font-medium mb-2">{personalInfo.title}</div>}
        <div className="text-[12px] flex flex-wrap justify-center items-center gap-2 text-black">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.email && personalInfo.phone && <span>|</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.phone && personalInfo.location && <span>|</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
        <div className="text-[12px] flex flex-wrap justify-center items-center gap-2 mt-0.5 text-black">
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
          {personalInfo.linkedin && personalInfo.github && <span>|</span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
          {personalInfo.github && personalInfo.portfolio && <span>|</span>}
          {personalInfo.portfolio && <span>{personalInfo.portfolio}</span>}
        </div>
      </header>

      {/* Summary / Career Objective */}
      {personalInfo.summary && (
        <section className="mb-4">
          <SectionHeader title="Career Objective" />
          <p className="text-[12px] text-justify leading-relaxed whitespace-pre-wrap">{personalInfo.summary}</p>
        </section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <section className="mb-4">
          <SectionHeader title="Academic Record" />
          <div className="flex flex-col gap-2">
            {education.map((edu, idx) => (
              <div key={idx} className="text-[12px]">
                <div className="flex justify-between items-start font-bold">
                  <span>{edu.institution}</span>
                  <span>{edu.startYear} - {edu.endYear}</span>
                </div>
                <div className="flex justify-between items-start italic">
                  <span>{edu.degree} in {edu.branch}</span>
                  {edu.gpa && <span>GPA: {edu.gpa}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <section className="mb-4">
          <SectionHeader title="Professional Experience" />
          <div className="flex flex-col gap-3">
            {experience.map((exp, idx) => (
              <div key={idx} className="text-[12px]">
                <div className="flex justify-between items-start font-bold">
                  <span>{exp.company}</span>
                  <span>{exp.duration}</span>
                </div>
                <div className="italic mb-1">{exp.role}</div>
                {exp.description && (
                  <div className="pl-4">
                    {exp.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-0.5 relative before:content-['•'] before:absolute before:-left-3 before:text-black">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <section className="mb-4">
          <SectionHeader title="Projects" />
          <div className="flex flex-col gap-3">
            {projects.map((proj, idx) => (
              <div key={idx} className="text-[12px]">
                <div className="flex justify-between items-start font-bold">
                  <span>{proj.title} {proj.techStack && <span className="font-normal italic text-[11px]">| {proj.techStack}</span>}</span>
                  <span className="font-normal">{proj.link || proj.githubLink}</span>
                </div>
                {proj.description && (
                  <div className="pl-4 mt-1">
                    {proj.description.split('\n').map((line, i) => (
                      line.trim() ? <div key={i} className="mb-0.5 relative before:content-['•'] before:absolute before:-left-3 before:text-black">{line.replace(/^•\s*/, '')}</div> : null
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills && (skills.languages || skills.frameworks || skills.databases || skills.cloud) && (
        <section className="mb-4">
          <SectionHeader title="Technical Skills" />
          <div className="text-[12px] leading-relaxed">
            {skills.languages && <div><span className="font-bold">Languages:</span> {skills.languages}</div>}
            {skills.frameworks && <div><span className="font-bold">Frameworks & Libraries:</span> {skills.frameworks}</div>}
            {skills.databases && <div><span className="font-bold">Databases:</span> {skills.databases}</div>}
            {skills.cloud && <div><span className="font-bold">Cloud & Tools:</span> {skills.cloud}</div>}
          </div>
        </section>
      )}

      {/* Certifications & Achievements */}
      {((certifications && certifications.length > 0) || (achievements && achievements.length > 0)) && (
        <section className="mb-4">
          <SectionHeader title="Certifications & Accolades" />
          <div className="text-[12px] pl-4 flex flex-col gap-0.5">
            {certifications && certifications.map((cert, idx) => (
              <div key={`cert-${idx}`} className="relative before:content-['•'] before:absolute before:-left-3 before:text-black">
                {cert}
              </div>
            ))}
            {achievements && achievements.map((ach, idx) => (
              <div key={`ach-${idx}`} className="relative before:content-['•'] before:absolute before:-left-3 before:text-black">
                <span className="font-semibold">{ach.title}</span>{ach.description ? `: ${ach.description}` : ''}
              </div>
            ))}
          </div>
        </section>
      )}
      
      {/* Co-curricular Activities / Leadership */}
      {leadership && leadership.length > 0 && (
        <section className="mb-4">
          <SectionHeader title="Co-curricular Activities" />
          <div className="flex flex-col gap-2">
            {leadership.map((ldr, idx) => (
              <div key={idx} className="text-[12px]">
                <div className="flex justify-between items-start font-bold">
                  <span>{ldr.role}, {ldr.organization}</span>
                  <span>{ldr.duration}</span>
                </div>
                {ldr.description && <div className="mt-0.5">{ldr.description}</div>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});

TemplateOverleaf.displayName = 'TemplateOverleaf';
export default TemplateOverleaf;
