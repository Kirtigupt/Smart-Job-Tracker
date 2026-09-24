const fs = require('fs');
let content = fs.readFileSync('backend/controllers/roadmapController.js', 'utf8');

const newPrompt = `    const prompt = \`You are an expert technical career coach and curriculum developer. 
    I am providing you with a tech domain ("\${domain}") and a specific learning topic ("\${topic}"). 
    Your goal is to generate a highly detailed, interactive learning module for this topic, similar to a Udemy or structured bootcamp course.

    Requirements:
    1. Provide an estimated completion time and difficulty level.
    2. Provide an array of 'subtopics' which represent the progressive learning path.
    3. For each subtopic, provide:
       - title
       - explanation (2-3 paragraphs of rich, easy-to-understand theory, real-world analogies, and concepts. Use Markdown formatting like **bold** or \`code\`).
       - youtubeEmbedUrl (Provide a realistic YouTube embed URL like 'https://www.youtube.com/embed/XXXXXX' related to the topic)
       - xpReward (an integer, e.g., 50 or 100)
       - mcq: an object with 'question', 'options' (array of 4 strings), 'correctIndex' (integer 0-3), and 'explanation' (why it's correct)
       - codingChallenge: an object with 'title', 'description', 'hint', and 'xpReward'
       - resources: array of objects with 'title', 'type' (e.g. docs, article, cheat_sheet), and 'url'

    Return the result STRICTLY as a JSON object matching this structure:
    {
      "topic": "\${topic}",
      "description": "...",
      "estimatedTime": "...",
      "difficulty": "...",
      "subtopics": [
        {
          "title": "...",
          "explanation": "...",
          "youtubeEmbedUrl": "https://www.youtube.com/embed/...",
          "xpReward": 100,
          "mcq": {
            "question": "...",
            "options": ["...", "...", "...", "..."],
            "correctIndex": 0,
            "explanation": "..."
          },
          "codingChallenge": {
            "title": "...",
            "description": "...",
            "hint": "...",
            "xpReward": 50
          },
          "resources": [
            { "title": "...", "type": "...", "url": "..." }
          ]
        }
      ]
    }\`;`;

content = content.replace(/const prompt = `[\s\S]*?`\;/, newPrompt);

const mockData = `res.json({
      topic: topic,
      description: \`Comprehensive interactive course for \${topic} in the context of \${domain}.\`,
      estimatedTime: "1-2 Weeks",
      difficulty: "Intermediate",
      subtopics: [
        {
          title: "Introduction to " + topic,
          explanation: "Welcome to this module. Here we will cover the core fundamentals. **" + topic + "** is essential for modern development. Imagine it as the foundation of a house. Without a solid foundation, everything built on top will crumble.\\n\\nKey concepts include setting up your environment, understanding the execution model, and writing your first lines of code. It's highly recommended to code along with the examples.",
          youtubeEmbedUrl: "https://www.youtube.com/embed/W6NZfCO5SIk",
          xpReward: 100,
          mcq: {
            question: "What is the primary purpose of " + topic + "?",
            options: ["Styling web pages", "Server-side logic", "Building robust user interfaces", "Database management"],
            correctIndex: 2,
            explanation: "It is primarily used for building user interfaces and handling view logic."
          },
          codingChallenge: {
            title: "Hello World Implementation",
            description: "Write a simple script that outputs 'Hello World' to the console or screen.",
            hint: "Use console.log() or the equivalent print function.",
            xpReward: 50
          },
          resources: [
            { title: "Official Documentation", type: "docs", url: "https://developer.mozilla.org" },
            { title: "Crash Course Video", type: "video", url: "https://youtube.com" }
          ]
        },
        {
          title: "Advanced Concepts & Interview Prep",
          explanation: "Once you have the basics down, it's time to dive into advanced topics that interviewers love to ask about. This includes memory management, optimization techniques, and asynchronous programming.\\n\\nUnderstanding these concepts separates a junior developer from a mid-level or senior engineer.",
          youtubeEmbedUrl: "https://www.youtube.com/embed/8aGhZQkoFbQ",
          xpReward: 150,
          mcq: {
            question: "Which of the following is an optimization technique?",
            options: ["Increasing global variables", "Memoization", "Synchronous blocking", "Removing all comments"],
            correctIndex: 1,
            explanation: "Memoization caches expensive function calls to improve performance."
          },
          codingChallenge: {
            title: "Implement a Debounce Function",
            description: "Write a debounce function that limits the rate at which a given function can fire.",
            hint: "Use setTimeout and clearTimeout to delay execution.",
            xpReward: 100
          },
          resources: [
            { title: "GeeksforGeeks Article", type: "article", url: "https://geeksforgeeks.org" }
          ]
        }
      ]
    });`;

content = content.replace(/res\.json\(\{\s*topic: topic,[\s\S]*?\}\);/, mockData);

fs.writeFileSync('backend/controllers/roadmapController.js', content, 'utf8');
console.log('Successfully updated roadmapController.js');
