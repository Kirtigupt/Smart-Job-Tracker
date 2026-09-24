import React, { forwardRef } from "react";
const TemplateElite = forwardRef(({ data, settings = {} }, ref) => {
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
      className="bg-white text-black overflow-visible"
      style={{
        minHeight: "1122px",
        width: "794px",
        margin: "0 auto",
        boxSizing: "border-box",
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
              className={`w-20 h-20 object-cover shadow-sm mb-3 border-2 ${settings.photoStyle === "square" ? "rounded-md" : "rounded-full"}`}
              style={{ borderColor: primaryColor }}
            />{" "}
          </div>
        )}{" "}
        <div className="flex-1 overflow-visible">
          {" "}
          <h1
            className="text-3xl font-bold mb-1"
            style={{ color: primaryColor }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>{" "}
          {personalInfo.title && (
            <h2 className="text-lg text-gray-700 mb-2">{personalInfo.title}</h2>
          )}{" "}
          <div
            className={`text-[13px] flex flex-wrap gap-1.5 ${settings.photoPosition === "top-left" ? "justify-start" : settings.photoPosition === "top-right" ? "justify-end" : "justify-center items-center"}`}
          >
            {" "}
            {personalInfo.email && <span>{personalInfo.email}</span>}{" "}
            {personalInfo.phone && <span>• {personalInfo.phone}</span>}{" "}
            {personalInfo.location && <span>• {personalInfo.location}</span>}{" "}
            {personalInfo.linkedin && (
              <span>• {personalInfo.linkedin.replace("https://", "")}</span>
            )}{" "}
            {personalInfo.github && (
              <span>• {personalInfo.github.replace("https://", "")}</span>
            )}{" "}
            {personalInfo.portfolio && (
              <span>• {personalInfo.portfolio.replace("https://", "")}</span>
            )}{" "}
            {personalInfo.leetcode && (
              <span>• {personalInfo.leetcode.replace("https://", "")}</span>
            )}{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      {/* Summary */}{" "}
      {personalInfo.summary && (
        <div className="mb-4 text-[13px]"> {personalInfo.summary} </div>
      )}{" "}
      {/* Education */}{" "}
      {education && education.length > 0 && education[0].degree && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-[15px] font-bold uppercase border-b mb-2 pb-0.5"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            Education
          </h2>{" "}
          {education.map(
            (edu, idx) =>
              edu.degree && (
                <div key={idx} className="mb-2 text-[13px]">
                  {" "}
                  <div className="flex justify-between font-bold">
                    {" "}
                    <span>{edu.institution}</span>{" "}
                    <span>
                      {edu.startYear
                        ? `${edu.startYear} - ${edu.endYear}`
                        : edu.year || edu.endYear}
                    </span>{" "}
                  </div>{" "}
                  <div className="flex justify-between italic">
                    {" "}
                    <span>
                      {edu.degree}
                      {edu.branch && ` in ${edu.branch}`}
                    </span>{" "}
                    <span>{edu.gpa && `GPA: ${edu.gpa}`}</span>{" "}
                  </div>{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Experience */}{" "}
      {experience && experience.length > 0 && experience[0].role && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-[15px] font-bold uppercase border-b mb-2 pb-0.5"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            Experience
          </h2>{" "}
          {experience.map(
            (exp, idx) =>
              exp.role && (
                <div key={idx} className="mb-3 text-[13px]">
                  {" "}
                  <div className="flex justify-between font-bold">
                    {" "}
                    <span>{exp.role}</span> <span>{exp.duration}</span>{" "}
                  </div>{" "}
                  <div className="italic mb-1">{exp.company}</div>{" "}
                  <ul className="list-disc pl-5 m-0 space-y-0.5">
                    {" "}
                    {exp.description.split("\n").map((line, i) => {
                      const cleanLine = line.replace(/^[•\-\*]\s*/, "");
                      return cleanLine ? <li key={i}>{cleanLine}</li> : null;
                    })}{" "}
                  </ul>{" "}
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
            className="text-[15px] font-bold uppercase border-b mb-2 pb-0.5"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            Projects
          </h2>{" "}
          {projects.map(
            (proj, idx) =>
              proj.title && (
                <div key={idx} className="mb-3 text-[13px]">
                  {" "}
                  <div className="font-bold flex items-baseline gap-2">
                    {" "}
                    {proj.title}{" "}
                    {proj.techStack && (
                      <span className="font-normal italic text-[12px]">
                        | {proj.techStack}
                      </span>
                    )}{" "}
                  </div>{" "}
                  <div className="text-[12px] flex gap-3 text-blue-800 underline mb-1">
                    {" "}
                    {proj.link && (
                      <a href={proj.link}>
                        {proj.link.replace("https://", "")}
                      </a>
                    )}{" "}
                    {!proj.link && proj.githubLink && (
                      <a href={proj.githubLink}>GitHub</a>
                    )}{" "}
                    {proj.liveDemoLink && (
                      <a href={proj.liveDemoLink}>Live Demo</a>
                    )}{" "}
                  </div>{" "}
                  {(proj.keyFeatures || proj.impact) && (
                    <div className="text-[12px] italic mb-1 text-gray-700">
                      {" "}
                      {proj.keyFeatures && (
                        <span>Features: {proj.keyFeatures}. </span>
                      )}{" "}
                      {proj.impact && <span>Impact: {proj.impact}</span>}{" "}
                    </div>
                  )}{" "}
                  {proj.description && (
                    <ul className="list-disc pl-5 m-0 space-y-0.5 mt-1">
                      {" "}
                      {proj.description.split("\n").map((line, i) => {
                        const cleanLine = line.replace(/^[•\-\*]\s*/, "");
                        return cleanLine ? <li key={i}>{cleanLine}</li> : null;
                      })}{" "}
                    </ul>
                  )}{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Leadership */}{" "}
      {leadership && leadership.length > 0 && leadership[0].role && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-[15px] font-bold uppercase border-b mb-2 pb-0.5"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            Leadership & Extracurricular
          </h2>{" "}
          {leadership.map(
            (ldr, idx) =>
              ldr.role && (
                <div key={idx} className="mb-2 text-[13px]">
                  {" "}
                  <div className="flex justify-between font-bold">
                    {" "}
                    <span>
                      {ldr.role}{" "}
                      <span className="font-normal italic">
                        at {ldr.organization}
                      </span>
                    </span>{" "}
                    <span>{ldr.duration}</span>{" "}
                  </div>{" "}
                  {ldr.description && (
                    <div className="mt-1">{ldr.description}</div>
                  )}{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Achievements */}{" "}
      {achievements && achievements.length > 0 && achievements[0].title && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-[15px] font-bold uppercase border-b mb-2 pb-0.5"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            Achievements
          </h2>{" "}
          <ul className="list-disc pl-5 m-0 space-y-0.5 text-[13px]">
            {" "}
            {achievements.map(
              (ach, idx) =>
                ach.title && (
                  <li key={idx}>
                    <strong>{ach.title}:</strong> {ach.description}
                  </li>
                ),
            )}{" "}
          </ul>{" "}
        </section>
      )}{" "}
      {/* Technical Skills */}{" "}
      {(Object.values(skills).some((v) => v) ||
        (certifications && certifications.length > 0) ||
        (interests && interests.length > 0)) && (
        <section className="mb-4">
          {" "}
          <h2
            className="text-[15px] font-bold uppercase border-b mb-2 pb-0.5"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            Technical Skills & Other
          </h2>{" "}
          <div className="text-[13px] space-y-1">
            {" "}
            {skills.languages && (
              <div>
                <span className="font-bold">Languages:</span> {skills.languages}
              </div>
            )}{" "}
            {skills.frameworks && (
              <div>
                <span className="font-bold">Frameworks:</span>{" "}
                {skills.frameworks}
              </div>
            )}{" "}
            {skills.libraries && (
              <div>
                <span className="font-bold">Libraries:</span> {skills.libraries}
              </div>
            )}{" "}
            {skills.databases && (
              <div>
                <span className="font-bold">Databases:</span> {skills.databases}
              </div>
            )}{" "}
            {skills.cloud && (
              <div>
                <span className="font-bold">Cloud & DevOps:</span>{" "}
                {skills.cloud}
              </div>
            )}{" "}
            {skills.other && (
              <div>
                <span className="font-bold">Other Tools:</span> {skills.other}
              </div>
            )}{" "}
            {certifications &&
              certifications.length > 0 &&
              certifications[0] && (
                <div>
                  <span className="font-bold">Certifications:</span>{" "}
                  {Array.isArray(certifications)
                    ? certifications.join(", ")
                    : certifications}
                </div>
              )}{" "}
            {interests && interests.length > 0 && interests[0] && (
              <div>
                <span className="font-bold">Interests:</span>{" "}
                {Array.isArray(interests) ? interests.join(", ") : interests}
              </div>
            )}{" "}
          </div>{" "}
        </section>
      )}{" "}
    </div>
  );
});
TemplateElite.displayName = "TemplateElite";
export default TemplateElite;
