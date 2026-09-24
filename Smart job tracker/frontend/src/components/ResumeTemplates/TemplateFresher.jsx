import React, { forwardRef } from "react";
const TemplateFresher = forwardRef(({ data, settings = {} }, ref) => {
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
  const primaryColor = settings.primaryColor || "#1f2937";
  return (
    <div
      ref={ref}
      className="bg-white pt-16 px-12 pb-12 overflow-visible"
      style={{
        minHeight: "1122px",
        width: "794px",
        margin: "0 auto",
        boxSizing: "border-box",
        color: "#374151",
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
      {/* Header - Simple and Centered */}{" "}
      <header
        className={`mb-6 border-b-2 pb-4 flex overflow-visible ${settings.photoPosition === "top-left" ? "flex-row text-left items-start gap-6" : settings.photoPosition === "top-right" ? "flex-row-reverse text-right items-start gap-6" : "flex-col text-center items-center"}`}
        style={{ borderColor: primaryColor }}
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
        <div
          className={`flex-1 overflow-visible ${settings.photoPosition === "top-center" || !settings.photoPosition ? "" : "mt-2"}`}
        >
          {" "}
          <h1
            className="text-3xl font-bold mb-1 uppercase tracking-wide"
            style={{ color: primaryColor }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>{" "}
          {personalInfo.title && (
            <h2
              className="text-[15px] font-semibold mb-2"
              style={{ color: primaryColor, opacity: 0.8 }}
            >
              {personalInfo.title}
            </h2>
          )}{" "}
          <div
            className={`text-[13px] flex flex-wrap gap-2 font-medium ${settings.photoPosition === "top-left" ? "justify-start" : settings.photoPosition === "top-right" ? "justify-end" : "justify-center"}`}
            style={{ color: primaryColor }}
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
          </div>{" "}
        </div>{" "}
      </header>{" "}
      {/* Objective / Summary */}{" "}
      {personalInfo.summary && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Career Objective
          </h2>{" "}
          <p className="text-[13px] text-gray-700 pl-2">
            {personalInfo.summary}
          </p>{" "}
        </section>
      )}{" "}
      {/* Education (Crucial for freshers, comes first) */}{" "}
      {education && education.length > 0 && education[0].degree && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Education Details
          </h2>{" "}
          <div className="w-full pl-2">
            {" "}
            <table className="w-full text-[13px] text-left border-collapse border border-gray-300">
              {" "}
              <thead>
                {" "}
                <tr className="bg-gray-50 border-b border-gray-300">
                  {" "}
                  <th className="p-2 border-r border-gray-300 font-semibold text-gray-800">
                    Degree/Course
                  </th>{" "}
                  <th className="p-2 border-r border-gray-300 font-semibold text-gray-800">
                    Institution/Board
                  </th>{" "}
                  <th className="p-2 border-r border-gray-300 font-semibold text-gray-800 w-24">
                    Year
                  </th>{" "}
                  <th className="p-2 font-semibold text-gray-800 w-24">
                    CGPA/%
                  </th>{" "}
                </tr>{" "}
              </thead>{" "}
              <tbody>
                {" "}
                {education.map(
                  (edu, idx) =>
                    edu.degree && (
                      <tr key={idx} className="border-b border-gray-200">
                        {" "}
                        <td className="p-2 border-r border-gray-200 font-medium">
                          {edu.degree}
                          {edu.branch && ` in ${edu.branch}`}
                        </td>{" "}
                        <td className="p-2 border-r border-gray-200">
                          {edu.institution}
                        </td>{" "}
                        <td className="p-2 border-r border-gray-200">
                          {edu.endYear || edu.year}
                        </td>{" "}
                        <td className="p-2 font-bold text-gray-900">
                          {edu.gpa}
                        </td>{" "}
                      </tr>
                    ),
                )}{" "}
              </tbody>{" "}
            </table>{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Technical Skills */}{" "}
      {Object.values(skills).some((v) => v) && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Technical Skills
          </h2>{" "}
          <div className="pl-2 text-[13px]">
            {" "}
            <ul className="list-none space-y-1">
              {" "}
              {skills.languages && (
                <li>
                  <span className="font-semibold w-32 inline-block">
                    Languages:
                  </span>{" "}
                  {skills.languages}
                </li>
              )}{" "}
              {skills.frameworks && (
                <li>
                  <span className="font-semibold w-32 inline-block">
                    Frameworks:
                  </span>{" "}
                  {skills.frameworks}
                </li>
              )}{" "}
              {skills.libraries && (
                <li>
                  <span className="font-semibold w-32 inline-block">
                    Libraries:
                  </span>{" "}
                  {skills.libraries}
                </li>
              )}{" "}
              {skills.databases && (
                <li>
                  <span className="font-semibold w-32 inline-block">
                    Databases:
                  </span>{" "}
                  {skills.databases}
                </li>
              )}{" "}
              {skills.cloud && (
                <li>
                  <span className="font-semibold w-32 inline-block">
                    Tools/Cloud:
                  </span>{" "}
                  {skills.cloud}
                </li>
              )}{" "}
              {skills.other && (
                <li>
                  <span className="font-semibold w-32 inline-block">
                    Core Subjects:
                  </span>{" "}
                  {skills.other}
                </li>
              )}{" "}
            </ul>{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Internships & Experience */}{" "}
      {experience && experience.length > 0 && experience[0].role && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Internships & Experience
          </h2>{" "}
          <div className="pl-2 space-y-3">
            {" "}
            {experience.map(
              (exp, idx) =>
                exp.role && (
                  <div key={idx}>
                    {" "}
                    <div className="flex justify-between font-bold text-[13px] text-gray-900 mb-0.5">
                      {" "}
                      <span>{exp.company}</span>{" "}
                      <span>{exp.duration}</span>{" "}
                    </div>{" "}
                    <div className="italic text-[13px] text-gray-700 mb-1">
                      {exp.role}
                    </div>{" "}
                    <ul className="list-disc pl-5 m-0 space-y-1 text-[13px] text-gray-700">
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
      {/* Academic Projects */}{" "}
      {projects && projects.length > 0 && projects[0].title && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Academic Projects
          </h2>{" "}
          <div className="pl-2 space-y-4">
            {" "}
            {projects.map(
              (proj, idx) =>
                proj.title && (
                  <div key={idx}>
                    {" "}
                    <div className="flex justify-between items-baseline mb-0.5">
                      {" "}
                      <h3 className="font-bold text-[13px] text-gray-900">
                        {proj.title}
                      </h3>{" "}
                      <div className="flex gap-3 text-[12px]">
                        {" "}
                        {proj.githubLink && (
                          <a
                            href={proj.githubLink}
                            className="text-blue-700 underline"
                          >
                            GitHub
                          </a>
                        )}{" "}
                        {proj.liveDemoLink && (
                          <a
                            href={proj.liveDemoLink}
                            className="text-blue-700 underline"
                          >
                            Live
                          </a>
                        )}{" "}
                      </div>{" "}
                    </div>{" "}
                    {proj.techStack && (
                      <div className="text-[12px] font-medium text-gray-600 mb-1">
                        Technologies used: {proj.techStack}
                      </div>
                    )}{" "}
                    <ul className="list-disc pl-5 m-0 space-y-1 text-[13px] text-gray-700">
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
      {/* Certifications & Achievements */}{" "}
      {(certifications && certifications.length > 0 && certifications[0]) ||
      (achievements && achievements.length > 0 && achievements[0].title) ? (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Certifications & Achievements
          </h2>{" "}
          <div className="pl-2 text-[13px] text-gray-700 space-y-2">
            {" "}
            {certifications &&
              certifications.length > 0 &&
              certifications[0] && (
                <div>
                  {" "}
                  <span className="font-bold text-gray-900">
                    Certifications:
                  </span>{" "}
                  {Array.isArray(certifications)
                    ? certifications.join(", ")
                    : certifications}{" "}
                </div>
              )}{" "}
            {achievements &&
              achievements.length > 0 &&
              achievements[0].title && (
                <ul className="list-disc pl-5 m-0 space-y-1">
                  {" "}
                  {achievements.map(
                    (ach, idx) =>
                      ach.title && (
                        <li key={idx}>
                          <strong>{ach.title}</strong>: {ach.description}
                        </li>
                      ),
                  )}{" "}
                </ul>
              )}{" "}
          </div>{" "}
        </section>
      ) : null}{" "}
      {/* Leadership & Co-Curricular */}{" "}
      {leadership && leadership.length > 0 && leadership[0].role && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Co-Curricular Activities
          </h2>{" "}
          <div className="pl-2 space-y-2">
            {" "}
            {leadership.map(
              (ldr, idx) =>
                ldr.role && (
                  <div key={idx} className="text-[13px] text-gray-700">
                    {" "}
                    <span className="font-bold text-gray-900">
                      {ldr.role}
                    </span>{" "}
                    at {ldr.organization} ({ldr.duration}){" "}
                    {ldr.description && <div>- {ldr.description}</div>}{" "}
                  </div>
                ),
            )}{" "}
          </div>{" "}
        </section>
      )}{" "}
      {/* Interests */}{" "}
      {interests && interests.length > 0 && interests[0] && (
        <section className="mb-5">
          {" "}
          <h2
            className="text-[14px] font-bold uppercase tracking-widest mb-2 p-1 pl-2 border-l-4"
            style={{
              backgroundColor: primaryColor + "10",
              color: primaryColor,
              borderColor: primaryColor,
            }}
          >
            Interests & Hobbies
          </h2>{" "}
          <div className="pl-2 text-[13px] text-gray-700">
            {" "}
            {Array.isArray(interests) ? interests.join(", ") : interests}{" "}
          </div>{" "}
        </section>
      )}{" "}
    </div>
  );
});
TemplateFresher.displayName = "TemplateFresher";
export default TemplateFresher;
