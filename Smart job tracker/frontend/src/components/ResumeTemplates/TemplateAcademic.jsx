import React, { forwardRef } from "react";
const TemplateAcademic = forwardRef(({ data, settings = {} }, ref) => {
  const {
    personalInfo = {},
    education = [],
    experience = [],
    projects = [],
    skills = {},
    certifications = [],
    achievements = [],
    leadership = [],
    interests = [],
  } = data;
  const primaryColor = settings.primaryColor || "#000000";
  return (
    <div
      ref={ref}
      className="bg-white pt-16 px-12 pb-12 overflow-visible"
      style={{
        minHeight: "1122px",
        width: "794px",
        margin: "0 auto",
        boxSizing: "border-box",
        fontFamily: settings.fontFamily || '"Times New Roman", Times, serif',
        color: "#000",
        padding:
          settings.margins === "tight"
            ? "32px 40px"
            : settings.margins === "loose"
              ? "80px 64px"
              : "64px 48px",
        fontFamily: settings.fontFamily || "Inter, sans-serif",
        fontSize: settings.fontSize || "14px",
        lineHeight:
          settings.spacing === "tight"
            ? "1.2"
            : settings.spacing === "loose"
              ? "1.8"
              : "1.5",
      }}
    >
      {" "}
      {/* Header */}{" "}
      <header
        className={`mb-6 flex overflow-visible ${settings.photoPosition === "top-left" ? "flex-row text-left gap-6 items-start" : settings.photoPosition === "top-right" ? "flex-row-reverse text-right gap-6 items-start" : "flex-col text-center items-center"}`}
      >
        {" "}
        {settings.showPhoto !== false && personalInfo.photo && (
          <div className="shrink-0 overflow-visible mt-1">
            {" "}
            <img
              src={personalInfo.photo}
              alt="Profile"
              className={`w-20 h-20 object-cover shadow-sm mb-3 border-2 ${settings.photoStyle === "square" ? "rounded-none" : "rounded-full"}`}
              style={{ borderColor: primaryColor }}
            />{" "}
          </div>
        )}{" "}
        <div className="flex-1 overflow-visible">
          {" "}
          <h1
            className="text-3xl font-bold uppercase tracking-wide mb-2"
            style={{ color: primaryColor }}
          >
            {personalInfo.fullName || "YOUR NAME"}
          </h1>{" "}
          <div className="text-sm">
            {" "}
            {personalInfo.email && (
              <span className="mx-2">{personalInfo.email}</span>
            )}{" "}
            {personalInfo.phone && (
              <span className="mx-2">| {personalInfo.phone}</span>
            )}{" "}
            {personalInfo.linkedin && (
              <span className="mx-2">
                | {personalInfo.linkedin.replace("https://", "")}
              </span>
            )}{" "}
            {personalInfo.github && (
              <span className="mx-2">
                | {personalInfo.github.replace("https://", "")}
              </span>
            )}{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      {/* Objective/Summary */}{" "}
      {personalInfo.summary && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-lg font-bold uppercase border-b-2 mb-2"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Objective
          </h2>{" "}
          <p className="text-sm text-justify">{personalInfo.summary}</p>{" "}
        </section>
      )}{" "}
      {/* Education */}{" "}
      {education && education.length > 0 && education[0].degree && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-lg font-bold uppercase border-b-2 mb-2"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Education
          </h2>{" "}
          <table className="w-full text-sm text-left border-collapse">
            {" "}
            <tbody>
              {" "}
              {education.map(
                (edu, idx) =>
                  edu.degree && (
                    <tr key={idx} className="align-top">
                      {" "}
                      <td className="py-1 pr-4">
                        {" "}
                        <div className="font-bold">
                          {edu.degree}
                          {edu.branch && ` in ${edu.branch}`}
                        </div>{" "}
                        <div className="italic">{edu.institution}</div>{" "}
                      </td>{" "}
                      <td className="py-1 text-right whitespace-nowrap">
                        {" "}
                        <div>
                          {edu.startYear
                            ? `${edu.startYear} - ${edu.endYear}`
                            : edu.year || edu.endYear}
                        </div>{" "}
                        <div>{edu.gpa && `CGPA: ${edu.gpa}`}</div>{" "}
                      </td>{" "}
                    </tr>
                  ),
              )}{" "}
            </tbody>{" "}
          </table>{" "}
        </section>
      )}{" "}
      {/* Skills */}{" "}
      {(Object.values(skills).some((v) => v) ||
        (certifications && certifications.length > 0)) && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-lg font-bold uppercase border-b-2 mb-2"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Skills & Certifications
          </h2>{" "}
          <div className="text-sm space-y-1">
            {" "}
            {skills.languages && (
              <div className="flex">
                <span className="font-bold w-32 flex-shrink-0">Languages:</span>
                <span>{skills.languages}</span>
              </div>
            )}{" "}
            {skills.frameworks && (
              <div className="flex">
                <span className="font-bold w-32 flex-shrink-0">
                  Frameworks:
                </span>
                <span>{skills.frameworks}</span>
              </div>
            )}{" "}
            {skills.libraries && (
              <div className="flex">
                <span className="font-bold w-32 flex-shrink-0">Libraries:</span>
                <span>{skills.libraries}</span>
              </div>
            )}{" "}
            {skills.databases && (
              <div className="flex">
                <span className="font-bold w-32 flex-shrink-0">Databases:</span>
                <span>{skills.databases}</span>
              </div>
            )}{" "}
            {skills.cloud && (
              <div className="flex">
                <span className="font-bold w-32 flex-shrink-0">Cloud:</span>
                <span>{skills.cloud}</span>
              </div>
            )}{" "}
            {skills.other && (
              <div className="flex">
                <span className="font-bold w-32 flex-shrink-0">Other:</span>
                <span>{skills.other}</span>
              </div>
            )}{" "}
            {certifications &&
              certifications.length > 0 &&
              certifications[0] && (
                <div className="flex mt-1">
                  {" "}
                  <span className="font-bold w-32 flex-shrink-0">
                    Certifications:
                  </span>{" "}
                  <span>
                    {Array.isArray(certifications)
                      ? certifications.join(", ")
                      : certifications}
                  </span>{" "}
                </div>
              )}{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Experience */}{" "}
      {experience && experience.length > 0 && experience[0].role && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-lg font-bold uppercase border-b-2 mb-2"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Experience
          </h2>{" "}
          {experience.map(
            (exp, idx) =>
              exp.role && (
                <div key={idx} className="mb-3">
                  {" "}
                  <div className="flex justify-between items-baseline">
                    {" "}
                    <span className="font-bold text-base">
                      {exp.company}
                    </span>{" "}
                    <span className="text-sm italic">{exp.duration}</span>{" "}
                  </div>{" "}
                  <div className="text-sm italic mb-1">{exp.role}</div>{" "}
                  <div className="text-sm pl-4" style={{ textIndent: "-1rem" }}>
                    {" "}
                    {exp.description.split("\n").map((line, i) => (
                      <div key={i}>• {line.replace(/^[•\-\*]\s*/, "")}</div>
                    ))}{" "}
                  </div>{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Projects */}{" "}
      {projects && projects.length > 0 && projects[0].title && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-lg font-bold uppercase border-b-2 mb-2"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Projects
          </h2>{" "}
          {projects.map(
            (proj, idx) =>
              proj.title && (
                <div key={idx} className="mb-3">
                  {" "}
                  <div className="flex justify-between items-baseline mb-1">
                    {" "}
                    <div>
                      {" "}
                      <span className="font-bold text-base">
                        {proj.title}
                      </span>{" "}
                      {proj.techStack && (
                        <span className="text-sm italic ml-2">
                          ({proj.techStack})
                        </span>
                      )}{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="text-xs text-blue-800 underline mb-1 flex gap-3">
                    {" "}
                    {proj.link && <a href={proj.link}>{proj.link}</a>}{" "}
                    {!proj.link && proj.githubLink && (
                      <a href={proj.githubLink}>GitHub</a>
                    )}{" "}
                    {proj.liveDemoLink && (
                      <a href={proj.liveDemoLink}>Live Demo</a>
                    )}{" "}
                  </div>{" "}
                  <div className="text-sm pl-4" style={{ textIndent: "-1rem" }}>
                    {" "}
                    {proj.description &&
                      proj.description
                        .split("\n")
                        .map((line, i) => (
                          <div key={i}>• {line.replace(/^[•\-\*]\s*/, "")}</div>
                        ))}{" "}
                  </div>{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Leadership & Achievements */}{" "}
      {(leadership && leadership.length > 0 && leadership[0].role) ||
      (achievements && achievements.length > 0 && achievements[0].title) ? (
        <section className="mb-4">
          {" "}
          <h2
            className="text-lg font-bold uppercase border-b-2 mb-2"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Leadership & Achievements
          </h2>{" "}
          {leadership &&
            leadership.map(
              (ldr, idx) =>
                ldr.role && (
                  <div key={idx} className="mb-2 text-sm">
                    {" "}
                    <span className="font-bold">{ldr.role}</span> at{" "}
                    {ldr.organization} ({ldr.duration}){" "}
                    {ldr.description && <div>{ldr.description}</div>}{" "}
                  </div>
                ),
            )}{" "}
          {achievements && achievements.length > 0 && achievements[0].title && (
            <div className="text-sm mt-2">
              {" "}
              {achievements.map(
                (ach, idx) =>
                  ach.title && (
                    <div key={idx}>
                      <strong>{ach.title}:</strong> {ach.description}
                    </div>
                  ),
              )}{" "}
            </div>
          )}{" "}
        </section>
      ) : null}{" "}
    </div>
  );
});
TemplateAcademic.displayName = "TemplateAcademic";
export default TemplateAcademic;
