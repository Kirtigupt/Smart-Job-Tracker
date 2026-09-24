const blueprints = {
  fullstack: {
    beginner: [
      { skillName: 'HTML', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Personal Portfolio'] },
      { skillName: 'CSS', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Responsive Landing Page'] },
      { skillName: 'JavaScript', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '3 Weeks', projects: ['Interactive Calculator'] },
      { skillName: 'Git & GitHub', domain: 'Tools', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Version Control Setup'] },
      { skillName: 'Responsive Design', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Mobile-First Website'] }
    ],
    intermediate: [
      { skillName: 'React.js', domain: 'Frontend', difficulty: 'Intermediate', estimatedTime: '4 Weeks', projects: ['Task Manager App'] },
      { skillName: 'Node.js', domain: 'Backend', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['REST API Server'] },
      { skillName: 'Express.js', domain: 'Backend', difficulty: 'Intermediate', estimatedTime: '1 Week', projects: ['Middleware Setup'] },
      { skillName: 'REST APIs', domain: 'Backend', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['CRUD Application'] },
      { skillName: 'MongoDB', domain: 'Database', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Data Modeling'] },
      { skillName: 'Authentication', domain: 'Security', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['JWT Login System'] },
      { skillName: 'State Management', domain: 'Frontend', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Redux Toolkit Integration'] },
      { skillName: 'SQL Basics', domain: 'Database', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['PostgreSQL Setup'] }
    ],
    advanced: [
      { skillName: 'TypeScript', domain: 'Language', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Type-Safe Backend'] },
      { skillName: 'Next.js', domain: 'Frontend', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['E-commerce Platform'] },
      { skillName: 'System Design', domain: 'Architecture', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['Scalable Architecture Plan'] },
      { skillName: 'AWS (EC2, S3, RDS)', domain: 'Cloud', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Full-stack Deployment'] },
      { skillName: 'Docker', domain: 'DevOps', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Containerized App'] },
      { skillName: 'CI/CD', domain: 'DevOps', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['GitHub Actions Pipeline'] },
      { skillName: 'Redis', domain: 'Database', difficulty: 'Advanced', estimatedTime: '1 Week', projects: ['Caching Layer'] },
      { skillName: 'Microservices', domain: 'Architecture', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Real-time Chat App'] },
      { skillName: 'Testing (Jest, Cypress)', domain: 'Testing', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['E2E Test Suite'] },
      { skillName: 'Performance Optimization', domain: 'Architecture', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Lighthouse Audit Fixes'] },
      { skillName: 'Security Best Practices', domain: 'Security', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Vulnerability Scan'] }
    ],
    includeDSA: true
  },
  frontend: {
    beginner: [
      { skillName: 'HTML', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Semantic Structure Page'] },
      { skillName: 'CSS', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['CSS Grid & Flexbox Layouts'] },
      { skillName: 'JavaScript', domain: 'Frontend', difficulty: 'Beginner', estimatedTime: '3 Weeks', projects: ['DOM Manipulation App'] },
      { skillName: 'Git & GitHub', domain: 'Tools', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Version Control Setup'] }
    ],
    intermediate: [
      { skillName: 'React.js', domain: 'Frontend', difficulty: 'Intermediate', estimatedTime: '4 Weeks', projects: ['Movie Database App'] },
      { skillName: 'State Management', domain: 'Frontend', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['E-commerce Cart'] },
      { skillName: 'CSS Frameworks', domain: 'Frontend', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Tailwind CSS Landing Page'] },
      { skillName: 'API Integration', domain: 'Frontend', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Weather API App'] }
    ],
    advanced: [
      { skillName: 'TypeScript', domain: 'Language', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Type-Safe Components'] },
      { skillName: 'Next.js', domain: 'Frontend', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['SEO Optimized Blog'] },
      { skillName: 'Performance Optimization', domain: 'Frontend', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Lighthouse Audit Fixes'] },
      { skillName: 'Testing', domain: 'Testing', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['React Testing Library Suite'] },
      { skillName: 'Web Accessibility (a11y)', domain: 'Frontend', difficulty: 'Advanced', estimatedTime: '1 Week', projects: ['Screen-Reader Accessible App'] }
    ],
    includeDSA: true
  },
  backend: {
    beginner: [
      { skillName: 'Java/Python/Node Basics', domain: 'Backend', difficulty: 'Beginner', estimatedTime: '3 Weeks', projects: ['CLI Tool'] },
      { skillName: 'Git & GitHub', domain: 'Tools', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Version Control'] },
      { skillName: 'Basic Terminal/Linux', domain: 'DevOps', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Bash Scripts'] }
    ],
    intermediate: [
      { skillName: 'APIs & REST', domain: 'Backend', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Express/Spring/Django API'] },
      { skillName: 'SQL Databases', domain: 'Database', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['PostgreSQL Schema Design'] },
      { skillName: 'NoSQL Databases', domain: 'Database', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['MongoDB Aggregations'] },
      { skillName: 'Authentication', domain: 'Security', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['OAuth & JWT Implementation'] }
    ],
    advanced: [
      { skillName: 'Caching (Redis)', domain: 'Backend', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['API Rate Limiter'] },
      { skillName: 'Microservices', domain: 'Architecture', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['Distributed System Sandbox'] },
      { skillName: 'Docker', domain: 'DevOps', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Containerized Service'] },
      { skillName: 'AWS / Cloud Deployment', domain: 'Cloud', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['EC2 & S3 Deployment'] },
      { skillName: 'System Design', domain: 'Architecture', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['High-Concurrency Architecture'] },
      { skillName: 'Message Brokers', domain: 'Architecture', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['RabbitMQ / Kafka Setup'] }
    ],
    includeDSA: true
  },
  datascience: {
    beginner: [
      { skillName: 'Python Basics', domain: 'Data Science', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Python Scripts'] },
      { skillName: 'NumPy', domain: 'Data Science', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Array Operations'] },
      { skillName: 'Pandas', domain: 'Data Science', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Dataset Manipulation'] },
      { skillName: 'Data Cleaning', domain: 'Data Science', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Handling Missing Values'] },
      { skillName: 'Data Visualization', domain: 'Data Science', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Matplotlib & Seaborn Charts'] }
    ],
    intermediate: [
      { skillName: 'Statistics', domain: 'Mathematics', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Hypothesis Testing'] },
      { skillName: 'Probability', domain: 'Mathematics', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Bayesian Inference'] },
      { skillName: 'SQL for Data Science', domain: 'Database', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Advanced Joins & Window Functions'] },
      { skillName: 'Exploratory Data Analysis', domain: 'Data Science', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Kaggle Dataset EDA'] },
      { skillName: 'Machine Learning Basics', domain: 'ML', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Linear Regression Model'] }
    ],
    advanced: [
      { skillName: 'Feature Engineering', domain: 'ML', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Categorical Encoding Strategy'] },
      { skillName: 'Scikit-Learn', domain: 'ML', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Random Forest Classifier'] },
      { skillName: 'Deep Learning', domain: 'AI', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['Multi-Layer Perceptron'] },
      { skillName: 'TensorFlow / PyTorch', domain: 'AI', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['Image Classification CNN'] },
      { skillName: 'NLP', domain: 'AI', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Sentiment Analysis'] },
      { skillName: 'Computer Vision', domain: 'AI', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Object Detection'] },
      { skillName: 'MLOps & Model Deployment', domain: 'DevOps', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Flask API for ML Model'] }
    ],
    includeDSA: false
  },
  dataanalyst: {
    beginner: [
      { skillName: 'Excel Basics', domain: 'Data', difficulty: 'Beginner', estimatedTime: '1 Week', projects: ['Basic Spreadsheets'] },
      { skillName: 'Advanced Excel', domain: 'Data', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Pivot Tables & VLOOKUP'] },
      { skillName: 'Basic SQL', domain: 'Database', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Selects & Group Bys'] }
    ],
    intermediate: [
      { skillName: 'Advanced SQL', domain: 'Database', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Window Functions & CTEs'] },
      { skillName: 'Power BI', domain: 'Visualization', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Interactive Business Dashboard'] },
      { skillName: 'Tableau', domain: 'Visualization', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Sales Storyboard'] },
      { skillName: 'Data Cleaning', domain: 'Data', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['ETL Processing'] }
    ],
    advanced: [
      { skillName: 'Statistics for Analytics', domain: 'Mathematics', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['A/B Testing Analysis'] },
      { skillName: 'Business Analytics', domain: 'Data', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['KPI Tracking Strategy'] },
      { skillName: 'Python/R for Analysts', domain: 'Programming', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Automated Reporting Script'] },
      { skillName: 'Reporting Projects', domain: 'Business', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['End-to-End Executive Report'] }
    ],
    includeDSA: false
  },
  aiml: {
    beginner: [
      { skillName: 'Python for AI', domain: 'AI', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Data Processing Scripts'] },
      { skillName: 'Data Structures', domain: 'DSA', difficulty: 'Beginner', estimatedTime: '3 Weeks', projects: ['Algorithm Implementations'] },
      { skillName: 'Statistics & Math for AI', domain: 'Mathematics', difficulty: 'Beginner', estimatedTime: '3 Weeks', projects: ['Linear Algebra Operations'] }
    ],
    intermediate: [
      { skillName: 'Machine Learning', domain: 'ML', difficulty: 'Intermediate', estimatedTime: '4 Weeks', projects: ['Supervised & Unsupervised Models'] },
      { skillName: 'Deep Learning', domain: 'AI', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Neural Network Architectures'] },
      { skillName: 'TensorFlow', domain: 'AI', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Custom Model Training'] },
      { skillName: 'PyTorch', domain: 'AI', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Dynamic Computation Graphs'] }
    ],
    advanced: [
      { skillName: 'NLP', domain: 'AI', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Text Generation'] },
      { skillName: 'LLMs & Prompt Engineering', domain: 'AI', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['ChatGPT Integration'] },
      { skillName: 'RAG (Retrieval-Augmented Generation)', domain: 'AI', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Document Q&A System'] },
      { skillName: 'Vector Databases', domain: 'Database', difficulty: 'Advanced', estimatedTime: '2 Weeks', projects: ['Pinecone Semantic Search'] },
      { skillName: 'MLOps & Deployment', domain: 'DevOps', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['Model Serving via FastAPI'] }
    ],
    includeDSA: true
  },
  cybersecurity: {
    beginner: [
      { skillName: 'Networking Fundamentals', domain: 'Cybersecurity', difficulty: 'Beginner', estimatedTime: '3 Weeks', projects: ['Wireshark Packet Analysis'] },
      { skillName: 'Linux Basics', domain: 'OS', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Bash Shell Navigation'] },
      { skillName: 'Security Fundamentals', domain: 'Cybersecurity', difficulty: 'Beginner', estimatedTime: '2 Weeks', projects: ['Cryptography Basics'] }
    ],
    intermediate: [
      { skillName: 'Ethical Hacking', domain: 'Cybersecurity', difficulty: 'Intermediate', estimatedTime: '4 Weeks', projects: ['Kali Linux Tools'] },
      { skillName: 'OWASP Top 10', domain: 'Cybersecurity', difficulty: 'Intermediate', estimatedTime: '3 Weeks', projects: ['Web App Vulnerability Scan'] },
      { skillName: 'System Administration', domain: 'OS', difficulty: 'Intermediate', estimatedTime: '2 Weeks', projects: ['Active Directory Basics'] }
    ],
    advanced: [
      { skillName: 'Penetration Testing', domain: 'Cybersecurity', difficulty: 'Advanced', estimatedTime: '4 Weeks', projects: ['Hack The Box Challenges'] },
      { skillName: 'SIEM (Splunk, ELK)', domain: 'Cybersecurity', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Log Monitoring Dashboard'] },
      { skillName: 'Incident Response', domain: 'Cybersecurity', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['Malware Analysis Sandbox'] },
      { skillName: 'Cloud Security', domain: 'Cybersecurity', difficulty: 'Advanced', estimatedTime: '3 Weeks', projects: ['AWS IAM Policy Audit'] }
    ],
    includeDSA: false
  }
};

const { enrichSkillMetadata } = require('./skillMetadata');

/**
 * Returns a detailed roadmap blueprint based on the target role string.
 */
function getBlueprintForRole(targetRole) {
  const role = (targetRole || '').toLowerCase();
  let blueprintKey = 'fullstack'; // default fallback

  if (role.includes('data science') || role.includes('scientist')) {
    blueprintKey = 'datascience';
  } else if (role.includes('data analyst') || role.includes('analytics')) {
    blueprintKey = 'dataanalyst';
  } else if (role.includes('ai') || role.includes('ml') || role.includes('machine learning')) {
    blueprintKey = 'aiml';
  } else if (role.includes('cyber') || role.includes('security')) {
    blueprintKey = 'cybersecurity';
  } else if (role.includes('back') || role.includes('java') || role.includes('python dev')) {
    blueprintKey = 'backend';
  } else if (role.includes('front') || role.includes('ui') || role.includes('react')) {
    blueprintKey = 'frontend';
  } else if (role.includes('full') || role.includes('software')) {
    blueprintKey = 'fullstack';
  }

  // Deep copy to prevent mutation issues
  const selected = JSON.parse(JSON.stringify(blueprints[blueprintKey]));

  // Format into final structure with rich metadata and video/doc links
  const formatNode = (node, index) => {
    const metadata = enrichSkillMetadata(node.skillName, node.difficulty, node.domain);

    return {
      id: `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: node.skillName,
      description: `Master ${node.skillName} to strengthen your ${node.domain} expertise. Focus heavily on practical implementation.`,
      timeEstimate: node.estimatedTime,
      difficulty: node.difficulty,
      prerequisites: metadata.prerequisites,
      objectives: metadata.objectives,
      documentation: metadata.documentation,
      youtubePlaylists: metadata.youtubePlaylists,
      practiceQuestions: metadata.practiceQuestions,
      projectSuggestions: metadata.projectSuggestions,
      resources: [
        { title: `${node.skillName} Crash Course`, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(node.skillName + ' tutorial')}`, type: 'youtube' },
        { title: `Official ${node.skillName} Docs`, url: `https://www.google.com/search?q=${encodeURIComponent(node.skillName + ' official documentation')}`, type: 'docs' }
      ],
      projects: node.projects || [`Implement ${node.skillName} in a real project`]
    };
  };

  return {
    beginnerNodes: selected.beginner.map(formatNode),
    intermediateNodes: selected.intermediate.map(formatNode),
    advancedNodes: selected.advanced.map(formatNode)
  };
}

module.exports = { getBlueprintForRole };
