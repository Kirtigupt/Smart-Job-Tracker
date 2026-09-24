import React, { forwardRef } from "react";
const TemplateAmazon = forwardRef(({ data, settings = {} }, ref) => {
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
  const primaryColor = settings.primaryColor || "#111827";
  return (
    <div
      ref={ref}
      className="bg-white pt-16 px-12 pb-12 overflow-visible"
      style={{
        minHeight: "1122px",
        width: "794px",
        margin: "0 auto",
        boxSizing: "border-box",
        color: "#111827",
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
              className={`w-24 h-24 object-cover shadow-sm border-2 ${settings.photoStyle === "square" ? "rounded-none" : "rounded-full"}`}
              style={{ borderColor: primaryColor }}
            />{" "}
          </div>
        )}{" "}
        <div
          className={`flex-1 overflow-visible ${settings.photoPosition === "top-right" ? "text-right" : ""}`}
        >
          {" "}
          <h1
            className="text-4xl font-extrabold mb-1"
            style={{ color: primaryColor }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>{" "}
          {personalInfo.title && (
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              {personalInfo.title}
            </h2>
          )}{" "}
          <div
            className={`flex flex-wrap gap-2 text-[13px] font-medium text-gray-600 ${settings.photoPosition === "top-right" ? "justify-end" : ""}`}
          >
            {" "}
            {personalInfo.email && <span>{personalInfo.email}</span>}{" "}
            {personalInfo.phone && <span>| {personalInfo.phone}</span>}{" "}
            {personalInfo.location && <span>| {personalInfo.location}</span>}{" "}
            {personalInfo.linkedin && (
              <span>| {personalInfo.linkedin.replace("https://", "")}</span>
            )}{" "}
            {personalInfo.github && (
              <span>| {personalInfo.github.replace("https://", "")}</span>
            )}{" "}
            {personalInfo.portfolio && (
              <span>| {personalInfo.portfolio.replace("https://", "")}</span>
            )}{" "}
            {personalInfo.leetcode && (
              <span>| {personalInfo.leetcode.replace("https://", "")}</span>
            )}{" "}
          </div>{" "}
        </div>{" "}
      </header>{" "}
      {/* Summary / Leadership Statement */}{" "}
      {personalInfo.summary && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-wider mb-1.5 border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Professional Summary
          </h2>{" "}
          <p className="text-[13px] text-gray-800">
            {personalInfo.summary}
          </p>{" "}
        </section>
      )}{" "}
      {/* Professional Experience */}{" "}
      {experience && experience.length > 0 && experience[0].role && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-wider mb-2 border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Professional Experience
          </h2>{" "}
          {experience.map(
            (exp, idx) =>
              exp.role && (
                <div key={idx} className="mb-4">
                  {" "}
                  <div className="flex justify-between items-baseline mb-0.5">
                    {" "}
                    <h3 className="font-extrabold text-[14px] text-gray-900">
                      {exp.company}
                    </h3>{" "}
                    <span className="text-[13px] font-bold text-gray-700">
                      {exp.duration}
                    </span>{" "}
                  </div>{" "}
                  <div className="italic text-[13px] text-gray-800 mb-1.5">
                    {exp.role}
                  </div>{" "}
                  <ul className="list-disc pl-5 m-0 space-y-1 text-[13px] text-gray-900">
                    {" "}
                    {exp.description.split("\n").map((line, i) => {
                      const cleanLine = line.replace(/^[•\-\*]\s*/, "");
                      /* Bold first few words to simulate STAR highlighting common in Amazon resumes */ const words =
                        cleanLine.split(" ");
                      if (words.length > 4 && !cleanLine.includes("**")) {
                        return (
                          <li key={i}>
                            <span className="font-semibold">
                              {words.slice(0, 3).join(" ")}
                            </span>{" "}
                            {words.slice(3).join(" ")}
                          </li>
                        );
                      }
                      return cleanLine ? <li key={i}>{cleanLine}</li> : null;
                    })}{" "}
                  </ul>{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Projects & Leadership Initiatives */}{" "}
      {projects && projects.length > 0 && projects[0].title && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-wider mb-2 border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Projects & Open Source
          </h2>{" "}
          {projects.map(
            (proj, idx) =>
              proj.title && (
                <div key={idx} className="mb-4">
                  {" "}
                  <div className="flex justify-between items-baseline mb-0.5">
                    {" "}
                    <h3 className="font-bold text-[14px] text-gray-900">
                      {" "}
                      {proj.title}{" "}
                    </h3>{" "}
                  </div>{" "}
                  {proj.techStack && (
                    <div className="text-[12px] font-semibold text-gray-600 mb-1">
                      Stack: {proj.techStack}
                    </div>
                  )}{" "}
                  {(proj.githubLink || proj.liveDemoLink) && (
                    <div className="text-[12px] flex gap-3 text-blue-800 mb-1">
                      {" "}
                      {proj.githubLink && (
                        <a href={proj.githubLink}>GitHub</a>
                      )}{" "}
                      {proj.liveDemoLink && (
                        <a href={proj.liveDemoLink}>Live Demo</a>
                      )}{" "}
                    </div>
                  )}{" "}
                  {proj.description && (
                    <ul className="list-disc pl-5 m-0 space-y-1 text-[13px] text-gray-900">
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
      {/* Leadership & Extra */}{" "}
      {leadership && leadership.length > 0 && leadership[0].role && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-wider mb-2 border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Leadership & Impact
          </h2>{" "}
          {leadership.map(
            (ldr, idx) =>
              ldr.role && (
                <div key={idx} className="mb-3 text-[13px]">
                  {" "}
                  <div className="flex justify-between font-bold">
                    {" "}
                    <span>
                      {ldr.role}{" "}
                      <span className="font-normal italic">
                        at {ldr.organization}
                      </span>
                    </span>{" "}
                    <span className="text-gray-700">{ldr.duration}</span>{" "}
                  </div>{" "}
                  {ldr.description && (
                    <div className="mt-1 text-gray-800">{ldr.description}</div>
                  )}{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
      {/* Skills */}{" "}
      {(Object.values(skills).some((v) => v) ||
        (certifications && certifications.length > 0)) && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-wider mb-2 border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor }}
          >
            Technical Skills & Certifications
          </h2>{" "}
          <div className="text-[13px] font-sans text-gray-900 space-y-1.5">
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
                <span className="font-bold">Other:</span> {skills.other}
              </div>
            )}{" "}
            {certifications &&
              certifications.length > 0 &&
              certifications[0] && (
                <div>
                  {" "}
                  <span className="font-bold">Certifications: </span>{" "}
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
      {/* Education */}{" "}
      {education && education.length > 0 && education[0].degree && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-wider mb-2 border-b-2 pb-0.5"
            style={{ color: primaryColor, borderColor: primaryColor }}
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
                    <span className="font-bold text-gray-900">
                      {edu.institution}
                    </span>{" "}
                    <span className="text-gray-800">
                      , {edu.degree}
                      {edu.branch && ` in ${edu.branch}`}
                    </span>{" "}
                  </div>{" "}
                  <div className="font-semibold text-gray-800">
                    {" "}
                    {edu.startYear
                      ? `${edu.startYear} - ${edu.endYear}`
                      : edu.year || edu.endYear}{" "}
                    {edu.gpa && `| GPA: ${edu.gpa}`}{" "}
                  </div>{" "}
                </div>
              ),
          )}{" "}
        </section>
      )}{" "}
    </div>
  );
});
TemplateAmazon.displayName = "TemplateAmazon";
export default TemplateAmazon;
