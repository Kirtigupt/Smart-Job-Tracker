const customMetadata = {
  "react": {
    prerequisites: ["HTML", "CSS", "JavaScript Fundamentals"],
    objectives: [
      "Understand Component-Based Architecture",
      "Master React Hooks (useState, useEffect, useContext)",
      "Manage Global State efficiently"
    ],
    documentation: [{ name: "React Official Docs", url: "https://react.dev" }],
    youtubePlaylists: [
      { title: "React JS for Beginners", url: "https://www.youtube.com/watch?v=bMknfKXIFA8", level: "Beginner" },
      { title: "Advanced React Patterns", url: "https://www.youtube.com/watch?v=0yzo18nI3mQ", level: "Advanced" }
    ],
    practiceQuestions: [
      { title: "React Component Challenges", platform: "LeetCode", url: "https://leetcode.com/discuss/interview-question?queryString=react" },
      { title: "React Coding Exercises", platform: "HackerRank", url: "https://www.hackerrank.com/skills-verification/react" }
    ],
    projectSuggestions: [
      { title: "Interactive Task Manager", description: "Build a todo app with filtering and persistence.", difficulty: "Mini" },
      { title: "E-Commerce Frontend", description: "Product listing, shopping cart, and mock checkout flow.", difficulty: "Intermediate" },
      { title: "Netflix Clone", description: "Integrate TMDB API, handle routing, authentication, and state management.", difficulty: "Production-grade" }
    ]
  },
  "node.js": {
    prerequisites: ["JavaScript Fundamentals", "Basic Networking", "Terminal Basics"],
    objectives: [
      "Understand the Event Loop and asynchronous programming",
      "Build RESTful APIs with Express",
      "Manage packages using NPM/Yarn"
    ],
    documentation: [{ name: "Node.js Official Docs", url: "https://nodejs.org/en/docs/" }],
    youtubePlaylists: [
      { title: "Node.js Crash Course", url: "https://www.youtube.com/watch?v=fBNz5xF-Kx4", level: "Beginner" },
      { title: "Node.js Advanced Concepts", url: "https://www.youtube.com/watch?v=zRo2A540gKA", level: "Advanced" }
    ],
    practiceQuestions: [
      { title: "Node.js Backend Challenges", platform: "HackerRank", url: "https://www.hackerrank.com/skills-verification/node_js" }
    ],
    projectSuggestions: [
      { title: "Basic CRUD API", description: "A simple REST API with memory storage.", difficulty: "Mini" },
      { title: "Real-time Chat App", description: "Use Socket.io for real-time bi-directional communication.", difficulty: "Intermediate" },
      { title: "E-Commerce API Service", description: "Handle authentication, payments, and robust error handling.", difficulty: "Production-grade" }
    ]
  },
  "java": {
    prerequisites: ["Basic Programming Concepts", "OOP Fundamentals"],
    objectives: [
      "Master Object-Oriented Programming (OOP) in Java",
      "Understand Collections Framework",
      "Learn Java Memory Management & JVM"
    ],
    documentation: [{ name: "Java Oracle Docs", url: "https://docs.oracle.com/en/java/" }],
    youtubePlaylists: [
      { title: "Java Programming Basics", url: "https://www.youtube.com/watch?v=eIrMbAQSU34", level: "Beginner" },
      { title: "Java Advanced Concepts & Spring", url: "https://www.youtube.com/watch?v=3nPBcQoP898", level: "Advanced" }
    ],
    practiceQuestions: [
      { title: "Java Practice", platform: "HackerRank", url: "https://www.hackerrank.com/domains/java" },
      { title: "Java Algorithms", platform: "LeetCode", url: "https://leetcode.com/problemset/all/?topicSlugs=java" }
    ],
    projectSuggestions: [
      { title: "CLI Bank System", description: "Console based bank account manager.", difficulty: "Mini" },
      { title: "Inventory Manager GUI", description: "JavaFX or Swing based desktop application.", difficulty: "Intermediate" },
      { title: "Spring Boot Microservice", description: "Scalable backend service with Spring Boot and database.", difficulty: "Production-grade" }
    ]
  },
  "python": {
    prerequisites: ["Basic Logic", "Mathematics"],
    objectives: [
      "Understand Python data structures",
      "Write idiomatic Pythonic code",
      "Utilize popular libraries and packages"
    ],
    documentation: [{ name: "Python Official Docs", url: "https://docs.python.org/3/" }],
    youtubePlaylists: [
      { title: "Python for Beginners", url: "https://www.youtube.com/watch?v=rfscVS0vtbw", level: "Beginner" },
      { title: "Advanced Python Tutorials", url: "https://www.youtube.com/watch?v=mO_dS3rXDIs", level: "Advanced" }
    ],
    practiceQuestions: [
      { title: "Python Practice", platform: "HackerRank", url: "https://www.hackerrank.com/domains/python" }
    ],
    projectSuggestions: [
      { title: "CLI Weather Tool", description: "Fetch weather data from public API.", difficulty: "Mini" },
      { title: "Web Scraper", description: "Extract and store data from websites using BeautifulSoup.", difficulty: "Intermediate" },
      { title: "Django/Flask Web App", description: "Full-stack application with database and auth.", difficulty: "Production-grade" }
    ]
  }
};

/**
 * Enriches skill metadata with dynamic content.
 * Falls back to dynamic generation if skill is not in custom dictionary.
 */
function enrichSkillMetadata(skillName, difficulty = "Beginner", domain = "General") {
  const normalized = skillName.toLowerCase().trim();
  
  // Try to find a direct or partial match
  let matchedData = null;
  for (const [key, data] of Object.entries(customMetadata)) {
    if (normalized.includes(key)) {
      matchedData = data;
      break;
    }
  }

  // Dynamic Generation Fallback
  if (!matchedData) {
    matchedData = {
      prerequisites: [`Fundamentals of ${domain}`, "Basic Computing Concepts"],
      objectives: [
        `Understand core concepts of ${skillName}`,
        `Learn best practices in ${domain}`,
        `Apply ${skillName} in practical scenarios`
      ],
      documentation: [
        { name: `${skillName} Official Documentation`, url: `https://www.google.com/search?q=${encodeURIComponent(skillName + ' official documentation')}` }
      ],
      youtubePlaylists: [
        { title: `${skillName} Complete Guide`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skillName + ' tutorial for beginners')}`, level: "Beginner" },
        { title: `${skillName} Advanced Topics`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skillName + ' advanced course')}`, level: "Advanced" }
      ],
      practiceQuestions: [
        { title: `${skillName} Exercises`, platform: "GeeksforGeeks", url: `https://www.geeksforgeeks.org/search/?q=${encodeURIComponent(skillName)}` },
        { title: `${skillName} Challenges`, platform: "HackerRank", url: `https://www.hackerrank.com/search?q=${encodeURIComponent(skillName)}` }
      ],
      projectSuggestions: [
        { title: `Simple ${skillName} Tool`, description: `Build a small utility applying basic concepts of ${skillName}.`, difficulty: "Mini" },
        { title: `Intermediate ${skillName} Application`, description: `Integrate ${skillName} with a stateful or persistent layer.`, difficulty: "Intermediate" },
        { title: `Enterprise ${skillName} System`, description: `Deploy a production-ready system utilizing ${skillName} following best practices.`, difficulty: "Production-grade" }
      ]
    };
  }

  return {
    prerequisites: matchedData.prerequisites,
    objectives: matchedData.objectives,
    documentation: matchedData.documentation,
    youtubePlaylists: matchedData.youtubePlaylists,
    practiceQuestions: matchedData.practiceQuestions,
    projectSuggestions: matchedData.projectSuggestions
  };
}

module.exports = { enrichSkillMetadata };
