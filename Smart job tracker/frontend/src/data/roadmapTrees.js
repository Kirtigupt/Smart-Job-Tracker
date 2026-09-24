export const roadmapTrees = {
  "Full Stack Development": [
    {
      id: "fs-1",
      title: "Internet Basics & HTML",
      description: "Understand how the web works (HTTP, DNS, Hosting) and learn Semantic HTML for structuring web pages.",
      time: "1 Week",
      objectives: ["Understand HTTP/HTTPS", "Domain Names & Hosting", "Semantic HTML5 Tags", "Forms & Validations"],
      resources: [
        { title: "HTML Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=UB1O30fR-EE" },
        { title: "Internet Basics - FreeCodeCamp", url: "https://www.youtube.com/watch?v=kCwdB-kFbpU" }
      ],
      docs: [{ title: "MDN Web Docs: HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML" }],
      projects: ["Build a personal portfolio using only HTML", "Create a complex multi-page form"]
    },
    {
      id: "fs-2",
      title: "CSS Foundations & Layouts",
      description: "Learn how to style websites, create responsive layouts using Flexbox and Grid, and add animations.",
      time: "2 Weeks",
      objectives: ["CSS Selectors & Specificity", "Box Model", "Flexbox & CSS Grid", "Media Queries & Responsive Design"],
      resources: [
        { title: "CSS Crash Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=1Rs2ND1ryYc" },
        { title: "Flexbox & Grid - Web Dev Simplified", url: "https://www.youtube.com/watch?v=fYq5PXgSsbE" }
      ],
      docs: [{ title: "CSS Tricks: Flexbox Guide", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/" }],
      projects: ["Clone the Netflix homepage layout", "Build a responsive grid-based photo gallery"]
    },
    {
      id: "fs-3",
      title: "JavaScript Basics & DOM",
      description: "Bring your pages to life. Learn variables, loops, functions, and how to manipulate the Document Object Model.",
      time: "3 Weeks",
      objectives: ["ES6+ Syntax", "Functions & Scopes", "DOM Manipulation", "Event Listeners"],
      resources: [
        { title: "JavaScript Tutorial - CodeWithHarry", url: "https://www.youtube.com/watch?v=hKB-YGF14SY" },
        { title: "JS DOM Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=0ik6X4DJKCc" }
      ],
      docs: [{ title: "JavaScript.info", url: "https://javascript.info/" }],
      projects: ["Build a To-Do List App", "Create an interactive Quiz game"]
    },
    {
      id: "fs-4",
      title: "Advanced JS & Asynchronous",
      description: "Master modern JS features. Learn Promises, Async/Await, Fetch API, and array methods.",
      time: "2 Weeks",
      objectives: ["Promises & Async/Await", "Fetch API & AJAX", "Map, Filter, Reduce", "Closures & Hoisting"],
      resources: [
        { title: "Async JS Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=PoRJizFvM7s" },
        { title: "Namaste JavaScript - Akshay Saini", url: "https://www.youtube.com/playlist?list=PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP" }
      ],
      docs: [{ title: "MDN: Using Promises", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises" }],
      projects: ["Fetch and display data from the Pokémon API", "Build a weather app using OpenWeatherMap"]
    },
    {
      id: "fs-5",
      title: "Git & Version Control",
      description: "Learn how to track changes, branch code, and collaborate with other developers using GitHub.",
      time: "1 Week",
      objectives: ["Git Init, Add, Commit, Push", "Branching & Merging", "Resolving Merge Conflicts", "Pull Requests"],
      resources: [
        { title: "Git & GitHub Crash Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=RGOj5yH7evk" }
      ],
      docs: [{ title: "Atlassian Git Tutorial", url: "https://www.atlassian.com/git/tutorials" }],
      projects: ["Create a repository, branch out, and merge a PR", "Contribute to an Open Source beginner repository"]
    },
    {
      id: "fs-6",
      title: "React.js Ecosystem",
      description: "Build robust single-page applications using React, Components, Hooks, and State Management.",
      time: "4 Weeks",
      objectives: ["JSX & Components", "Props & State (useState)", "Lifecycle (useEffect)", "Context API / Redux"],
      resources: [
        { title: "React JS Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=bMknfKXIFA8" },
        { title: "React Tutorial - Codevolution", url: "https://www.youtube.com/playlist?list=PLC3y8-rCajAHp15G0O6YI1y2j37XGIfG1" }
      ],
      docs: [{ title: "React Official Docs", url: "https://react.dev/" }],
      projects: ["Build an E-commerce Cart", "Create a Movie Search App with OMDB API"]
    },
    {
      id: "fs-7",
      title: "Node.js & Express.js",
      description: "Learn server-side JavaScript to build robust REST APIs and handle HTTP requests securely.",
      time: "3 Weeks",
      objectives: ["Node Architecture", "Express Routing", "Middlewares", "Error Handling"],
      resources: [
        { title: "Node.js Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=fBNz5xF-Kx4" },
        { title: "Express.js Tutorial - FreeCodeCamp", url: "https://www.youtube.com/watch?v=SccSCuHhOw0" }
      ],
      docs: [{ title: "Express Docs", url: "https://expressjs.com/" }],
      projects: ["Build a RESTful CRUD API for a Blog", "Create a URL Shortener service"]
    },
    {
      id: "fs-8",
      title: "Databases (MongoDB / SQL)",
      description: "Store and retrieve data securely. Understand schema design, relationships, and queries.",
      time: "2 Weeks",
      objectives: ["NoSQL (MongoDB/Mongoose)", "SQL (PostgreSQL/MySQL)", "CRUD Operations", "Aggregation Pipelines"],
      resources: [
        { title: "MongoDB Crash Course - Web Dev Simplified", url: "https://www.youtube.com/watch?v=ofme2o29ngU" },
        { title: "SQL Tutorial - Programming with Mosh", url: "https://www.youtube.com/watch?v=7S_tz1z_5bA" }
      ],
      docs: [{ title: "MongoDB Manual", url: "https://www.mongodb.com/docs/manual/" }],
      projects: ["Design a database schema for an Instagram clone", "Implement complex search aggregations"]
    },
    {
      id: "fs-9",
      title: "Authentication & Security",
      description: "Secure your applications using modern authentication protocols like JWT and OAuth.",
      time: "2 Weeks",
      objectives: ["JWT (JSON Web Tokens)", "Password Hashing (Bcrypt)", "OAuth (Google/GitHub Login)", "CORS & Security Best Practices"],
      resources: [
        { title: "JWT Auth with Node & React - Web Dev Simplified", url: "https://www.youtube.com/watch?v=mbsmsiPbGWb" }
      ],
      docs: [{ title: "OWASP Top 10", url: "https://owasp.org/Top10/" }],
      projects: ["Build a secure Login/Register system", "Implement Role-Based Access Control (Admin vs User)"]
    },
    {
      id: "fs-10",
      title: "Deployment & CI/CD",
      description: "Ship your code to production. Learn how to host applications on Vercel, Render, and AWS.",
      time: "1 Week",
      objectives: ["Hosting Frontend (Vercel/Netlify)", "Hosting Backend (Render/Heroku)", "Basic Docker Containerization", "GitHub Actions CI/CD"],
      resources: [
        { title: "Deploy MERN Stack - Traversy Media", url: "https://www.youtube.com/watch?v=l134cBAJCuc" }
      ],
      docs: [{ title: "Vercel Docs", url: "https://vercel.com/docs" }],
      projects: ["Deploy your full-stack E-commerce app to the internet with a custom domain"]
    }
  ],
  "AI/ML": [
    {
      id: "ai-1",
      title: "Python for Data Science",
      description: "Master Python programming and the core libraries used in Data Science and Machine Learning.",
      time: "3 Weeks",
      objectives: ["Advanced Python Syntax", "NumPy (Arrays, Matrices)", "Pandas (DataFrames)", "Matplotlib & Seaborn (Plotting)"],
      resources: [
        { title: "Python for Data Science - FreeCodeCamp", url: "https://www.youtube.com/watch?v=r-uOLxNrNk8" },
        { title: "Pandas Data Analysis - Corey Schafer", url: "https://www.youtube.com/playlist?list=PL-osiE80TeTsWmV9i9c58mdDZAskY9rF1" }
      ],
      docs: [{ title: "Pandas Documentation", url: "https://pandas.pydata.org/docs/" }],
      projects: ["Clean and analyze a messy Kaggle dataset", "Visualize trends in global COVID-19 data"]
    },
    {
      id: "ai-2",
      title: "Applied Math & Statistics",
      description: "Understand the mathematical foundations that power Machine Learning algorithms.",
      time: "4 Weeks",
      objectives: ["Linear Algebra (Vectors, Matrices)", "Calculus (Derivatives, Gradients)", "Probability & Distributions", "Hypothesis Testing"],
      resources: [
        { title: "Essence of Linear Algebra - 3Blue1Brown", url: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" },
        { title: "Statistics Fundamentals - StatQuest", url: "https://www.youtube.com/playlist?list=PLblh5JKOoLUK0FLuzwntyYI10UQFUhsY9" }
      ],
      docs: [{ title: "Khan Academy Statistics", url: "https://www.khanacademy.org/math/statistics-probability" }],
      projects: ["Write a Gradient Descent algorithm from scratch in Python without libraries"]
    },
    {
      id: "ai-3",
      title: "Machine Learning Foundations",
      description: "Learn classic ML algorithms using Scikit-Learn for classification, regression, and clustering.",
      time: "4 Weeks",
      objectives: ["Supervised vs Unsupervised Learning", "Linear & Logistic Regression", "Decision Trees & Random Forests", "Model Evaluation Metrics (F1, ROC-AUC)"],
      resources: [
        { title: "Machine Learning with Scikit-Learn - FreeCodeCamp", url: "https://www.youtube.com/watch?v=0B5eIE_1vpU" },
        { title: "Machine Learning Specialization - Andrew Ng", url: "https://www.youtube.com/watch?v=jGwO_UgTS7I" }
      ],
      docs: [{ title: "Scikit-Learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html" }],
      projects: ["Predict Titanic survivability", "Build a real-estate price prediction model"]
    },
    {
      id: "ai-4",
      title: "Deep Learning & Neural Networks",
      description: "Dive into deep learning. Build artificial neural networks using PyTorch or TensorFlow.",
      time: "4 Weeks",
      objectives: ["Perceptrons & Activation Functions", "Forward & Backpropagation", "PyTorch/TensorFlow Basics", "Handling Overfitting"],
      resources: [
        { title: "Deep Learning Crash Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=VyWAvY2CF9c" },
        { title: "PyTorch Tutorial - Sentdex", url: "https://www.youtube.com/playlist?list=PLQVvvaa0QuDdc2E5dtrKGsUIEyyLw03aM" }
      ],
      docs: [{ title: "PyTorch Tutorials", url: "https://pytorch.org/tutorials/" }],
      projects: ["Build an image classifier for handwritten digits (MNIST)", "Create a multi-layer perceptron from scratch"]
    },
    {
      id: "ai-5",
      title: "Computer Vision & NLP",
      description: "Teach computers to see and read using Convolutional and Recurrent Neural Networks.",
      time: "4 Weeks",
      objectives: ["CNN Architecture (Convolutions, Pooling)", "Image Augmentation", "RNNs, LSTMs & GRUs", "Word Embeddings (Word2Vec)"],
      resources: [
        { title: "Computer Vision with PyTorch - FreeCodeCamp", url: "https://www.youtube.com/watch?v=V_xro1bcAuA" },
        { title: "NLP Tutorial - Krish Naik", url: "https://www.youtube.com/playlist?list=PLZoTAELRMXVMdJ5sqbCK2LiM0HhQVWNzm" }
      ],
      docs: [{ title: "Hugging Face Course", url: "https://huggingface.co/course" }],
      projects: ["Build a facial expression recognizer", "Create a Movie Review Sentiment Classifier"]
    },
    {
      id: "ai-6",
      title: "LLMs & Generative AI",
      description: "Master modern AI: Transformers, Large Language Models (LLMs), Prompt Engineering, and RAG architectures.",
      time: "3 Weeks",
      objectives: ["Attention Mechanisms & Transformers", "Prompt Engineering", "Fine-Tuning (LoRA)", "RAG (Retrieval-Augmented Generation) with LangChain"],
      resources: [
        { title: "LangChain Crash Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=lG7Uxts9cQ" },
        { title: "Let's build GPT - Andrej Karpathy", url: "https://www.youtube.com/watch?v=kCc8FmEb1nY" }
      ],
      docs: [{ title: "OpenAI Cookbook", url: "https://cookbook.openai.com/" }],
      projects: ["Build an AI Assistant that chats with your personal PDF documents (RAG)"]
    }
  ],
  "Data Science": [
    {
      id: "ds-1",
      title: "Excel & SQL Fundamentals",
      description: "Learn the foundational tools of data manipulation. Query databases and perform spreadsheet analysis.",
      time: "3 Weeks",
      objectives: ["Advanced Excel (VLOOKUP, Pivot Tables)", "SQL SELECT, JOINs, Grouping", "Window Functions", "Data Modeling basics"],
      resources: [
        { title: "SQL Tutorial for Beginners - Programming with Mosh", url: "https://www.youtube.com/watch?v=7S_tz1z_5bA" },
        { title: "Excel Full Course - Simplilearn", url: "https://www.youtube.com/watch?v=rwbho0CgEAE" }
      ],
      docs: [{ title: "PostgreSQL Tutorial", url: "https://www.postgresqltutorial.com/" }],
      projects: ["Analyze a retail database and extract monthly sales trends using SQL"]
    },
    {
      id: "ds-2",
      title: "Python & Pandas",
      description: "Switch from spreadsheets to code. Master Python's data analysis libraries.",
      time: "3 Weeks",
      objectives: ["Python Data Structures", "Pandas DataFrames", "Data Cleaning & Imputation", "Exploratory Data Analysis (EDA)"],
      resources: [
        { title: "Pandas Data Analysis - Corey Schafer", url: "https://www.youtube.com/playlist?list=PL-osiE80TeTsWmV9i9c58mdDZAskY9rF1" }
      ],
      docs: [{ title: "Pandas Documentation", url: "https://pandas.pydata.org/docs/" }],
      projects: ["Perform comprehensive EDA on a messy CSV of tech salaries"]
    },
    {
      id: "ds-3",
      title: "Data Visualization & BI",
      description: "Learn how to tell compelling stories with data using visualization libraries and BI tools.",
      time: "2 Weeks",
      objectives: ["Matplotlib & Seaborn", "Tableau or PowerBI Basics", "Dashboard Creation", "Data Storytelling Principles"],
      resources: [
        { title: "Tableau Full Course - Edureka", url: "https://www.youtube.com/watch?v=aHaOIvR00So" },
        { title: "Matplotlib Tutorial - FreeCodeCamp", url: "https://www.youtube.com/watch?v=3Xc3CA655Ls" }
      ],
      docs: [{ title: "Storytelling with Data (Book Overview)", url: "https://www.storytellingwithdata.com/" }],
      projects: ["Build an interactive C-level KPI dashboard in Tableau"]
    },
    {
      id: "ds-4",
      title: "Statistics & A/B Testing",
      description: "Understand statistical significance and how tech companies run experiments.",
      time: "3 Weeks",
      objectives: ["Descriptive & Inferential Stats", "Probability Distributions", "Hypothesis Testing (p-values)", "A/B Testing Frameworks"],
      resources: [
        { title: "Statistics for Data Science - FreeCodeCamp", url: "https://www.youtube.com/watch?v=xxpc-HPKN28" },
        { title: "A/B Testing - Udacity", url: "https://www.youtube.com/watch?v=8H6qcGGmeHE" }
      ],
      docs: [{ title: "Trustworthy Online Controlled Experiments", url: "https://experimentguide.com/" }],
      projects: ["Analyze an A/B test dataset to determine if a UI change increased conversion rates"]
    },
    {
      id: "ds-5",
      title: "Predictive Analytics (ML)",
      description: "Use Scikit-Learn to build predictive models from your clean data.",
      time: "4 Weeks",
      objectives: ["Feature Engineering", "Linear/Logistic Regression", "Random Forests & XGBoost", "Cross-Validation"],
      resources: [
        { title: "Machine Learning with Scikit-Learn - FreeCodeCamp", url: "https://www.youtube.com/watch?v=0B5eIE_1vpU" }
      ],
      docs: [{ title: "Scikit-Learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html" }],
      projects: ["Predict customer churn for a telecom company using XGBoost"]
    }
  ],
  "Cybersecurity": [
    {
      id: "cs-1",
      title: "Networking & Protocols",
      description: "Understand the backbone of the internet. You cannot hack or defend what you don't understand.",
      time: "3 Weeks",
      objectives: ["OSI & TCP/IP Models", "IP Addressing & Subnetting", "HTTP/HTTPS, DNS, DHCP", "Packet Analysis (Wireshark)"],
      resources: [
        { title: "Networking Fundamentals - NetworkChuck", url: "https://www.youtube.com/watch?v=IPvYjXCsTg8" },
        { title: "CompTIA Network+ Full Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=qiQR5rTSshw" }
      ],
      docs: [{ title: "Cisco Networking Basics", url: "https://www.netacad.com/courses/networking" }],
      projects: ["Capture and analyze local network traffic using Wireshark"]
    },
    {
      id: "cs-2",
      title: "Linux & Scripting",
      description: "Master the Linux command line and learn Python/Bash to automate security tasks.",
      time: "3 Weeks",
      objectives: ["Linux File System & Permissions", "Bash Shell Scripting", "Python for Automation", "System Administration Basics"],
      resources: [
        { title: "Linux for Ethical Hackers - FreeCodeCamp", url: "https://www.youtube.com/watch?v=v_1qaXPBhJ4" },
        { title: "Python for Cybersecurity - FreeCodeCamp", url: "https://www.youtube.com/watch?v=vjTOLXk9XzE" }
      ],
      docs: [{ title: "Linux Journey", url: "https://linuxjourney.com/" }],
      projects: ["Write a Python script to scan open ports on a server"]
    },
    {
      id: "cs-3",
      title: "Security Foundations & Cryptography",
      description: "Learn the core concepts of InfoSec: Encryption, Hashing, Identity Management, and Threat Modeling.",
      time: "3 Weeks",
      objectives: ["Symmetric vs Asymmetric Encryption", "Hashing Algorithms (SHA-256)", "IAM & Active Directory", "Risk Management Frameworks"],
      resources: [
        { title: "CompTIA Security+ Full Course - Professor Messer", url: "https://www.youtube.com/watch?v=9sgZGFOJDCk" },
        { title: "Cryptography Full Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=jhXCTbFnK8o" }
      ],
      docs: [{ title: "NIST Cybersecurity Framework", url: "https://www.nist.gov/cyberframework" }],
      projects: ["Implement AES encryption and RSA key exchange in a small Python app"]
    },
    {
      id: "cs-4",
      title: "Offensive Security (Red Team)",
      description: "Learn to break into systems legally. Reconnaissance, Vulnerability Scanning, and Exploitation.",
      time: "4 Weeks",
      objectives: ["Nmap Scanning & Enumeration", "Metasploit Framework", "Web App Hacking (OWASP Top 10)", "Privilege Escalation"],
      resources: [
        { title: "Ethical Hacking Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=3Kq1MIfTWCE" },
        { title: "Web App Penetration Testing - The Cyber Mentor", url: "https://www.youtube.com/watch?v=24fA2K7V_A" }
      ],
      docs: [{ title: "PortSwigger Web Security Academy", url: "https://portswigger.net/web-security" }],
      projects: ["Hack vulnerable boxes on HackTheBox or TryHackMe"]
    },
    {
      id: "cs-5",
      title: "Defensive Security (Blue Team)",
      description: "Learn how to defend networks, analyze malware, and respond to incidents.",
      time: "4 Weeks",
      objectives: ["SIEM (Splunk, ELK)", "Intrusion Detection (Snort/Suricata)", "Digital Forensics", "Incident Response Procedures"],
      resources: [
        { title: "SOC Analyst Fundamentals - John Hammond", url: "https://www.youtube.com/watch?v=yP5_a40k1r4" },
        { title: "Splunk Tutorial for Beginners - Edureka", url: "https://www.youtube.com/watch?v=i6l7NtsU00Y" }
      ],
      docs: [{ title: "MITRE ATT&CK Framework", url: "https://attack.mitre.org/" }],
      projects: ["Set up a local ELK stack and ingest syslog data for analysis"]
    }
  ],
  "DevOps": [
    {
      id: "do-1",
      title: "Linux & System Administration",
      description: "DevOps requires extreme comfort in the terminal. Master Linux environments.",
      time: "2 Weeks",
      objectives: ["Advanced Shell Commands", "Process & Service Management (systemd)", "SSH & Security", "Bash Scripting"],
      resources: [
        { title: "Linux Crash Course - NetworkChuck", url: "https://www.youtube.com/watch?v=VbEx7B_PTOE" }
      ],
      docs: [{ title: "Linux Command Library", url: "https://linuxcommandlibrary.com/" }],
      projects: ["Write bash scripts to automate daily server backups to a remote server"]
    },
    {
      id: "do-2",
      title: "Networking Basics",
      description: "Understand how packets flow between servers, load balancers, and clients.",
      time: "2 Weeks",
      objectives: ["DNS & Routing", "Firewalls & iptables", "Load Balancing Fundamentals", "Reverse Proxies (Nginx)"],
      resources: [
        { title: "Nginx Crash Course - Traversy Media", url: "https://www.youtube.com/watch?v=JKxlsvZXG7c" }
      ],
      docs: [{ title: "Nginx Documentation", url: "https://nginx.org/en/docs/" }],
      projects: ["Set up a reverse proxy using Nginx to serve multiple web apps"]
    },
    {
      id: "do-3",
      title: "Containers (Docker)",
      description: "Package applications with all their dependencies so they run identically everywhere.",
      time: "2 Weeks",
      objectives: ["Docker Architecture", "Writing Dockerfiles", "Docker Compose", "Volume & Network Management"],
      resources: [
        { title: "Docker Tutorial for Beginners - TechWorld with Nana", url: "https://www.youtube.com/watch?v=3c-iBn73dDE" }
      ],
      docs: [{ title: "Docker Docs", url: "https://docs.docker.com/" }],
      projects: ["Containerize a multi-tier application (Node Backend + React Frontend + DB)"]
    },
    {
      id: "do-4",
      title: "CI/CD Pipelines",
      description: "Automate testing and deployment workflows to ship code faster and safer.",
      time: "2 Weeks",
      objectives: ["GitHub Actions / GitLab CI", "Automated Testing Integration", "Artifact Management", "Deployment Strategies"],
      resources: [
        { title: "GitHub Actions Tutorial - TechWorld with Nana", url: "https://www.youtube.com/watch?v=R8_veQiYBjI" }
      ],
      docs: [{ title: "GitHub Actions Documentation", url: "https://docs.github.com/en/actions" }],
      projects: ["Build a CI/CD pipeline that runs tests and automatically deploys to an AWS EC2 instance"]
    },
    {
      id: "do-5",
      title: "Infrastructure as Code (IaC)",
      description: "Manage servers and cloud infrastructure using code rather than manual clicks.",
      time: "3 Weeks",
      objectives: ["Terraform Fundamentals", "Providers & State Management", "Ansible Configuration Management", "Idempotency"],
      resources: [
        { title: "Terraform Course - FreeCodeCamp", url: "https://www.youtube.com/watch?v=7xngnjfIlK4" }
      ],
      docs: [{ title: "HashiCorp Terraform Learn", url: "https://developer.hashicorp.com/terraform/tutorials" }],
      projects: ["Provision a complete VPC, EC2, and RDS architecture on AWS using Terraform"]
    },
    {
      id: "do-6",
      title: "Kubernetes & Cloud",
      description: "Master orchestration at scale and learn fundamental cloud architecture (AWS/Azure).",
      time: "4 Weeks",
      objectives: ["K8s Architecture (Pods, Nodes)", "Deployments & Services", "Ingress Controllers", "AWS Core Services (EC2, S3, IAM)"],
      resources: [
        { title: "Kubernetes Crash Course - TechWorld with Nana", url: "https://www.youtube.com/watch?v=X48VuDVv0do" }
      ],
      docs: [{ title: "Kubernetes Documentation", url: "https://kubernetes.io/docs/home/" }],
      projects: ["Deploy your containerized microservices application to a local Minikube cluster"]
    }
  ]
};
