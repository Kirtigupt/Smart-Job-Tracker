import React, { forwardRef } from "react";
const TemplateStartup = forwardRef(({ data, settings = {} }, ref) => {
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
  const primaryColor = settings.primaryColor || "#0f172a";
  return (
    <div
      ref={ref}
      className="bg-white pt-16 px-12 pb-12 overflow-visible"
      style={{
        minHeight: "1122px",
        width: "794px",
        margin: "0 auto",
        boxSizing: "border-box",
        color: "#1e293b",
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
        className={`mb-6 flex gap-6 items-start overflow-visible ${settings.photoPosition === "top-right" ? "flex-row-reverse" : ""}`}
      >
        {" "}
        {settings.showPhoto !== false && personalInfo.photo && (
          <div className="shrink-0 overflow-visible mt-1">
            {" "}
            <img
              src={personalInfo.photo}
              alt="Profile"
              className={`w-24 h-24 object-cover shadow-sm border-2 ${settings.photoStyle === "square" ? "rounded-md" : "rounded-full"}`}
              style={{ borderColor: primaryColor }}
            />{" "}
          </div>
        )}{" "}
        <div
          className={`flex-1 overflow-visible ${settings.photoPosition === "top-right" ? "text-right" : ""}`}
        >
          {" "}
          <h1
            className="text-4xl font-black tracking-tight mb-1.5"
            style={{ color: primaryColor }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>{" "}
          {personalInfo.title && (
            <h2
              className="text-xl font-bold mb-2"
              style={{ color: primaryColor, opacity: 0.8 }}
            >
              {personalInfo.title}
            </h2>
          )}{" "}
          <div
            className={`flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium text-slate-600 ${settings.photoPosition === "top-right" ? "justify-end" : ""}`}
          >
            {" "}
            {personalInfo.email && (
              <div className="flex items-center gap-1">
                {personalInfo.email}
              </div>
            )}{" "}
            {personalInfo.phone && (
              <div className="flex items-center gap-1">
                • {personalInfo.phone}
              </div>
            )}{" "}
            {personalInfo.location && (
              <div className="flex items-center gap-1">
                • {personalInfo.location}
              </div>
            )}{" "}
            {personalInfo.linkedin && (
              <a
                href={personalInfo.linkedin}
                className="flex items-center gap-1 hover:text-slate-900"
              >
                • {personalInfo.linkedin.replace("https://", "")}
              </a>
            )}{" "}
            {personalInfo.github && (
              <a
                href={personalInfo.github}
                className="flex items-center gap-1 font-bold hover:text-black"
              >
                • {personalInfo.github.replace("https://", "")}
              </a>
            )}{" "}
            {personalInfo.portfolio && (
              <a
                href={personalInfo.portfolio}
                className="flex items-center gap-1 font-bold hover:text-black"
              >
                • {personalInfo.portfolio.replace("https://", "")}
              </a>
            )}{" "}
            {personalInfo.leetcode && (
              <a
                href={personalInfo.leetcode}
                className="flex items-center gap-1 hover:text-slate-900"
              >
                • {personalInfo.leetcode.replace("https://", "")}
              </a>
            )}{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      {/* Summary */}{" "}
      {personalInfo.summary && (
        <section className="mb-5">
          {" "}
          <p className="text-[13px] text-slate-700">
            {personalInfo.summary}
          </p>{" "}
        </section>
      )}{" "}
      {/* Skills (Moved up for Startups) */}{" "}
      {(Object.values(skills).some((v) => v) ||
        (certifications && certifications.length > 0)) && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold mb-2 uppercase tracking-wide border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor + "40" }}
          >
            Tech Stack & Tools
          </h2>{" "}
          <div className="text-[13px] text-slate-700 space-y-1">
            {" "}
            {skills.languages && (
              <div>
                <span className="font-bold text-slate-900">Languages:</span>{" "}
                {skills.languages}
              </div>
            )}{" "}
            {skills.frameworks && (
              <div>
                <span className="font-bold text-slate-900">Frameworks:</span>{" "}
                {skills.frameworks}
              </div>
            )}{" "}
            {skills.libraries && (
              <div>
                <span className="font-bold text-slate-900">Libraries:</span>{" "}
                {skills.libraries}
              </div>
            )}{" "}
            {skills.databases && (
              <div>
                <span className="font-bold text-slate-900">Databases:</span>{" "}
                {skills.databases}
              </div>
            )}{" "}
            {skills.cloud && (
              <div>
                <span className="font-bold text-slate-900">
                  Cloud & DevOps:
                </span>{" "}
                {skills.cloud}
              </div>
            )}{" "}
            {skills.other && (
              <div>
                <span className="font-bold text-slate-900">Tools:</span>{" "}
                {skills.other}
              </div>
            )}{" "}
            {certifications &&
              certifications.length > 0 &&
              certifications[0] && (
                <div>
                  <span className="font-bold text-slate-900">
                    Certifications:
                  </span>{" "}
                  {Array.isArray(certifications)
                    ? certifications.join(", ")
                    : certifications}
                </div>
              )}{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Experience */}{" "}
      {experience && experience.length > 0 && experience[0].role && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold mb-3 uppercase tracking-wide border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor + "40" }}
          >
            Experience
          </h2>{" "}
          <div className="space-y-4">
            {" "}
            {experience.map(
              (exp, idx) =>
                exp.role && (
                  <div key={idx}>
                    {" "}
                    <div className="flex justify-between items-baseline mb-0.5">
                      {" "}
                      <h3 className="font-bold text-[14px] text-slate-900">
                        {exp.role}{" "}
                        <span className="font-normal text-slate-500">
                          at {exp.company}
                        </span>
                      </h3>{" "}
                      <span className="text-[12px] font-bold text-slate-500 uppercase tracking-wider">
                        {exp.duration}
                      </span>{" "}
                    </div>{" "}
                    <ul className="list-disc pl-5 m-0 mt-1.5 space-y-1 text-[13px] text-slate-700">
                      {" "}
                      {exp.description.split("\n").map((line, i) => {
                        const cleanLine = line.replace(/^[•\-\*]\s*/, "");
                        return cleanLine ? <li key={i}>{cleanLine}</li> : null;
                      })}{" "}
                    </ul>{" "}
                  </div>
                ),
            )}{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Projects */}{" "}
      {projects && projects.length > 0 && projects[0].title && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold mb-3 uppercase tracking-wide border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor + "40" }}
          >
            Featured Projects
          </h2>{" "}
          <div className="space-y-4">
            {" "}
            {projects.map(
              (proj, idx) =>
                proj.title && (
                  <div key={idx}>
                    {" "}
                    <div className="flex flex-wrap justify-between items-baseline mb-0.5">
                      {" "}
                      <h3 className="font-bold text-[14px] text-slate-900">
                        {proj.title}
                      </h3>{" "}
                      <div className="flex gap-3">
                        {" "}
                        {proj.githubLink && (
                          <a
                            href={proj.githubLink}
                            className="text-[12px] font-bold text-slate-500 hover:text-slate-800"
                          >
                            GitHub ↗
                          </a>
                        )}{" "}
                        {proj.liveDemoLink && (
                          <a
                            href={proj.liveDemoLink}
                            className="text-[12px] font-bold text-slate-500 hover:text-slate-800"
                          >
                            Live Demo ↗
                          </a>
                        )}{" "}
                      </div>{" "}
                    </div>{" "}
                    {proj.techStack && (
                      <div className="text-[12px] font-semibold text-slate-500 mb-1.5">
                        {proj.techStack}
                      </div>
                    )}{" "}
                    <ul className="list-disc pl-5 m-0 space-y-1 text-[13px] text-slate-700">
                      {" "}
                      {proj.description.split("\n").map((line, i) => {
                        const cleanLine = line.replace(/^[•\-\*]\s*/, "");
                        return cleanLine ? <li key={i}>{cleanLine}</li> : null;
                      })}{" "}
                    </ul>{" "}
                  </div>
                ),
            )}{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Leadership & Achievements */}{" "}
      {(leadership && leadership.length > 0 && leadership[0].role) ||
      (achievements && achievements.length > 0 && achievements[0].title) ? (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold mb-3 uppercase tracking-wide border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor + "40" }}
          >
            Community & Awards
          </h2>{" "}
          <div className="space-y-3">
            {" "}
            {leadership &&
              leadership.map(
                (ldr, idx) =>
                  ldr.role && (
                    <div key={idx}>
                      {" "}
                      <div className="flex justify-between items-baseline mb-0.5">
                        {" "}
                        <h3 className="font-bold text-[13px] text-slate-900">
                          {ldr.role}{" "}
                          <span className="font-normal text-slate-500">
                            at {ldr.organization}
                          </span>
                        </h3>{" "}
                        <span className="text-[12px] font-bold text-slate-500 uppercase tracking-wider">
                          {ldr.duration}
                        </span>{" "}
                      </div>{" "}
                      {ldr.description && (
                        <div className="text-[13px] text-slate-700">
                          {ldr.description}
                        </div>
                      )}{" "}
                    </div>
                  ),
              )}{" "}
            {achievements &&
              achievements.length > 0 &&
              achievements[0].title && (
                <ul className="list-disc pl-5 m-0 space-y-1 text-[13px] text-slate-700">
                  {" "}
                  {achievements.map(
                    (ach, idx) =>
                      ach.title && (
                        <li key={idx}>
                          <strong>{ach.title}:</strong> {ach.description}
                        </li>
                      ),
                  )}{" "}
                </ul>
              )}{" "}
          </div>{" "}
        </section>
      ) : null}{" "}
      {/* Education */}{" "}
      {education && education.length > 0 && education[0].degree && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold mb-2 uppercase tracking-wide border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor + "40" }}
          >
            Education
          </h2>{" "}
          {education.map(
            (edu, idx) =>
              edu.degree && (
                <div
                  key={idx}
                  className="flex justify-between items-baseline mb-1.5 text-[13px]"
                >
                  {" "}
                  <div>
                    {" "}
                    <span className="font-bold text-slate-900">
                      {edu.institution}
                    </span>{" "}
                    <span className="text-slate-600">
                      {" "}
                      — {edu.degree}
                      {edu.branch && ` in ${edu.branch}`}
                    </span>{" "}
                  </div>{" "}
                  <div className="font-bold text-slate-500">
                    {" "}
                    {edu.startYear
                      ? `${edu.startYear} - ${edu.endYear}`
                      : edu.year || edu.endYear}{" "}
                    {edu.gpa && `| ${edu.gpa}`}{" "}
                  </div>{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
    </div>
  );
});
TemplateStartup.displayName = "TemplateStartup";
export default TemplateStartup;
