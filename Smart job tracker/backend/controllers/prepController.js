const fs = require('fs');
const pdfParse = require('pdf-parse');
const Job = require('../models/Job');

// Mock generator tailored to role keywords
const getMockPrepGuide = (role, resumeText = '') => {
  const roleLower = role.toLowerCase();
  
  let requiredSkills = [
    { skill: "System Architecture & Design", mastery: "Advanced" },
    { skill: "Data Structures & Algorithms", mastery: "Advanced" },
    { skill: "RESTful API & Microservices", mastery: "Intermediate" },
    { skill: "CI/CD & Deployment Pipelines", mastery: "Intermediate" },
    { skill: "Testing (Unit/Integration)", mastery: "Advanced" }
  ];

  let importantTopics = [
    "Scalability patterns, caching strategies, and load balancing",
    "Time and space complexity analysis (Big O notation)",
    "Database indexing, transaction isolation levels, and normalization",
    "Authentication protocols (OAuth 2.0, JWT, Session management)",
    "Concurrency, multithreading, and event-driven architectures"
  ];

  let technicalQuestions = [
    {
      question: "How would you design a highly available, distributed URL shortener service like TinyURL?",
      hint: "Discuss load balancing, hashing algorithms (MD5/SHA or base62 encoding), database partitioning, and caching layers like Redis."
    },
    {
      question: "Explain the difference between optimistic and pessimistic locking in databases. When would you use each?",
      hint: "Optimistic locking uses version numbers/timestamps assuming low collisions; pessimistic locks records during transactions for high collision environments."
    },
    {
      question: "Describe how an event loop works in asynchronous runtimes (like Node.js or browser JS engines).",
      hint: "Mention the call stack, task queues/microtask queues, libuv/Web APIs, and non-blocking I/O operations."
    },
    {
      question: "What are the core trade-offs of using a Microservices Architecture versus a Monolithic setup?",
      hint: "Contrast independent deployability, fault isolation, and technology flexibility against network latency, distributed data consistency, and operational complexity."
    }
  ];

  let behavioralQuestions = [
    {
      question: "Tell me about a time you had a technical disagreement with a senior teammate or stakeholder. How did you resolve it?",
      hint: "Focus on data-driven decision making, customer empathy, active listening, and committing once a final decision was made."
    },
    {
      question: "Describe a project where you had to meet tight deadlines under changing requirements.",
      hint: "Highlight your prioritization framework, scope negotiation, transparent communication, and technical compromises made safely."
    },
    {
      question: "Can you share an instance where you identified a significant performance bottleneck or production bug? How did you debug it?",
      hint: "Walk through setting up reproducible tests, using profiling tools/metrics, finding root causes, and applying fixes with post-mortem documentation."
    }
  ];

  // Tailored overrides
  if (roleLower.includes('frontend') || roleLower.includes('react') || roleLower.includes('ui')) {
    requiredSkills = [
      { skill: "React / Framework Internals", mastery: "Advanced" },
      { skill: "State Management & Context", mastery: "Advanced" },
      { skill: "Web Performance Optimization", mastery: "Advanced" },
      { skill: "CSS-in-JS / Tailwind / Design Systems", mastery: "Intermediate" },
      { skill: "Browser Rendering & Reflows", mastery: "Advanced" }
    ];
    importantTopics = [
      "Virtual DOM reconciler, fiber architecture, and memoization (useMemo/useCallback)",
      "Core Web Vitals (LCP, CLS, INP) and client-side performance audits",
      "Server-side rendering (SSR), Static Site Generation (SSG), and Hydration",
      "Web accessibility (a11y) standards, ARIA roles, and keyboard navigation",
      "Cross-site scripting (XSS), Content Security Policies (CSP), and secure cookies"
    ];
    technicalQuestions = [
      {
        question: "Explain how React's reconciliation algorithm works and how keys optimize list updates.",
        hint: "Discuss tree comparison heuristics, component lifecycles, and why using array indices as keys causes render bugs during reordering."
      },
      {
        question: "How would you debug and fix slow layout shifts or heavy rendering in a complex data dashboard?",
        hint: "Use Chrome DevTools Performance tab, React Profiler, virtualization (react-window), and layout CSS optimization."
      },
      {
        question: "Describe the execution sequence of browser painting: Layout, Paint, and Composite.",
        hint: "Explain how changing properties like width/height triggers reflows, while transform/opacity only triggers composition on GPU layers."
      }
    ];
  } else if (roleLower.includes('data') || roleLower.includes('machine learning') || roleLower.includes('ai')) {
    requiredSkills = [
      { skill: "Python / Data Wrangling", mastery: "Advanced" },
      { skill: "Machine Learning Algorithms", mastery: "Advanced" },
      { skill: "SQL & Data Modeling", mastery: "Advanced" },
      { skill: "Model Evaluation Metrics", mastery: "Intermediate" },
      { skill: "Deep Learning Frameworks", mastery: "Intermediate" }
    ];
    importantTopics = [
      "Bias-Variance trade-offs, regularization techniques (L1/L2), and overfitting solutions",
      "Supervised vs Unsupervised learning workflows and appropriate evaluation metrics (Precision/Recall, ROC-AUC)",
      "Feature engineering, dimensionality reduction (PCA), and vector embeddings",
      "ETL data pipelines, data warehouse architectures, and big data orchestration"
    ];
    technicalQuestions = [
      {
        question: "How do you handle highly imbalanced datasets when training a classification model?",
        hint: "Mention techniques like SMOTE oversampling, strategic undersampling, customized loss functions (focal loss), and choosing proper precision-recall curves over raw accuracy."
      },
      {
        question: "Explain the mechanisms of Attention layers in modern Transformer architectures.",
        hint: "Discuss Query, Key, Value vectors, scaled dot-product attention, multi-head attention, and capturing long-range dependencies."
      }
    ];
  }

  // Personalize slightly if resume text has clues
  if (resumeText && resumeText.length > 50) {
    const textLower = resumeText.toLowerCase();
    if (textLower.includes('docker') || textLower.includes('kubernetes')) {
      importantTopics.push("Containerization best practices, multi-stage builds, and orchestration security");
    }
    if (textLower.includes('aws') || textLower.includes('cloud')) {
      importantTopics.push("Cloud infrastructure architecture, IAM minimum privileges, and serverless computing");
    }
  }

  return {
    role,
    requiredSkills,
    importantTopics,
    technicalQuestions,
    behavioralQuestions
  };
};

// @desc    Generate customized Interview Prep guide
// @route   POST /api/prep/generate
// @access  Private
exports.generatePrepGuide = async (req, res) => {
  try {
    const { jobId, role: customRole } = req.body;

    let targetRole = customRole || 'Software Engineer';
    let companyContext = '';

    // If jobId provided, fetch the actual role and company from user's jobs
    if (jobId) {
      const job = await Job.findOne({ _id: jobId, user: req.user.id });
      if (job) {
        targetRole = job.role;
        companyContext = job.company;
      }
    }

    if (!targetRole || targetRole.trim() === '') {
      targetRole = 'Software Engineer';
    }

    // Process uploaded resume file if present
    let resumeText = '';
    if (req.file) {
      try {
        const dataBuffer = fs.readFileSync(req.file.path);
        const isDocx = req.file.originalname.toLowerCase().endsWith('.docx') || req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        
        if (isDocx) {
          const mammoth = require('mammoth');
          const result = await mammoth.extractRawText({ buffer: dataBuffer });
          resumeText = result.value;
        } else {
          const data = await pdfParse(dataBuffer);
          resumeText = data.text;
        }
      } catch (parseErr) {
        console.error('Prep resume parse error:', parseErr.message);
      } finally {
        // Cleanup uploaded file safely
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      }
    }

    let prepGuide;

    // Try OpenAI API integration if a valid key is setup
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey && apiKey !== 'your_openai_api_key_here' && apiKey.startsWith('sk-')) {
      try {
        const { OpenAI } = require('openai');
        const openai = new OpenAI({ apiKey });

        let prompt = `You are an elite technical recruiter and Principal Engineering Interviewer.
Generate a tailored, comprehensive Interview Preparation Guide for a candidate applying for the role of "${targetRole}"${companyContext ? ` at company "${companyContext}"` : ''}.
`;

        if (resumeText && resumeText.trim().length > 100) {
          prompt += `Take the candidate's extracted resume context into account to generate personalized suggestions and specific gap areas:
--- Resume Context ---
${resumeText.substring(0, 3500)}
----------------------
`;
        }

        prompt += `
Respond with a strict JSON object containing exactly these four keys:
1. "requiredSkills": array of objects { "skill": "string", "mastery": "Advanced" | "Intermediate" | "Foundational" } listing top core capabilities needed.
2. "importantTopics": array of 5 specific high-level topics or core system areas to study deeply.
3. "technicalQuestions": array of 4 challenging, specific technical questions likely to be asked for this exact role. Each object must have "question" (string) and "hint" (string: comprehensive sample approach/answer guidance).
4. "behavioralQuestions": array of 3 realistic leadership or situational questions. Each object must have "question" (string) and "hint" (string: recommended STAR framework focus).

Output ONLY valid JSON. No prefix, no suffix, no markdown formatting.`;

        const response = await openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.5,
          max_tokens: 1000,
        });

        const content = response.choices[0].message.content.trim();
        const jsonStr = content.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '').trim();
        prepGuide = JSON.parse(jsonStr);
        prepGuide.role = targetRole;
      } catch (aiError) {
        console.warn('OpenAI prep guide failed, fallback to smart generator:', aiError.message);
        prepGuide = getMockPrepGuide(targetRole, resumeText);
      }
    } else {
      console.log('No OpenAI key configured — serving smart customized mock interview preparation guide.');
      prepGuide = getMockPrepGuide(targetRole, resumeText);
    }

    return res.status(200).json({
      success: true,
      role: targetRole,
      company: companyContext,
      guide: prepGuide
    });

  } catch (error) {
    console.error('Generate Prep Guide Error:', error);
    // Cleanup file if error thrown early
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ message: 'Server error generating prep guide. Please try again.' });
  }
};
