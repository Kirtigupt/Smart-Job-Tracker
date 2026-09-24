const mongoose = require('mongoose');
const dotenv = require('dotenv');
const LearningResource = require('./models/LearningResource');

dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aihirex')
  .then(() => console.log('MongoDB connected for seeding'))
  .catch(err => console.log(err));

const domains = {
  "Frontend": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Vue", "Angular", "Svelte", "Next.js", "Nuxt", "TailwindCSS", "Bootstrap", "Sass", "Redux", "Zustand", "Webpack", "Vite", "Jest", "Cypress", "Web Accessibility (a11y)"],
  "Backend": ["Node.js", "Express", "NestJS", "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot", "C#", ".NET Core", "Ruby", "Ruby on Rails", "Go", "PHP", "Laravel", "Rust", "GraphQL", "REST APIs", "gRPC", "WebSockets", "Microservices Architecture", "Server-Sent Events", "OData"],
  "Databases": ["SQL", "MySQL", "PostgreSQL", "MongoDB", "Redis", "Cassandra", "DynamoDB", "Elasticsearch", "Neo4j", "Firebase", "Supabase", "Prisma", "Sequelize", "Mongoose", "Database Design", "Normalization", "ACID Properties", "CAP Theorem", "Database Sharding"],
  "DevOps": ["Linux", "Bash Scripting", "Docker", "Kubernetes", "Jenkins", "GitLab CI", "GitHub Actions", "Terraform", "Ansible", "Prometheus", "Grafana", "Nginx", "Apache", "CI/CD Pipelines", "Vagrant", "Packer", "Helm", "Istio"],
  "Cloud Computing": ["AWS EC2", "AWS S3", "AWS Lambda", "AWS RDS", "AWS IAM", "Azure Virtual Machines", "Azure Functions", "Google Cloud Platform", "GCP Compute", "Serverless Architecture", "Cloudflare", "Vercel", "Heroku", "DigitalOcean", "Linode", "AWS ECS", "AWS EKS", "GCP Cloud Run"],
  "AI/ML": ["Mathematics for ML", "Linear Algebra", "Calculus", "Probability & Statistics", "NumPy", "Pandas", "Scikit-Learn", "TensorFlow", "PyTorch", "Keras", "Natural Language Processing (NLP)", "Computer Vision", "LLMs", "LangChain", "Hugging Face", "OpenAI API", "Reinforcement Learning", "Data Cleaning", "Feature Engineering", "Stable Diffusion", "Midjourney API"],
  "Data Science": ["Data Visualization", "Matplotlib", "Seaborn", "Tableau", "Power BI", "Apache Spark", "Hadoop", "Kafka", "Data Warehousing", "Snowflake", "BigQuery", "ETL Pipelines", "Airflow", "Jupyter Notebooks", "R Programming", "dbt", "Fivetran"],
  "Cybersecurity": ["Networking Basics", "TCP/IP", "OSI Model", "Wireshark", "Nmap", "Metasploit", "Burp Suite", "OWASP Top 10", "Penetration Testing", "Cryptography", "Identity and Access Management (IAM)", "SIEM", "Splunk", "Incident Response", "Malware Analysis", "Digital Forensics", "Reverse Engineering", "Ethical Hacking", "SOC Analyst Skills", "Zero Trust Architecture"],
  "Mobile Development": ["React Native", "Flutter", "Dart", "Swift", "iOS Development", "Kotlin", "Android Development", "Jetpack Compose", "SwiftUI", "Xamarin", "Ionic", "Capacitor", "Mobile UI Design", "App Store Deployment", "React Navigation"],
  "System Design": ["Scalability", "Load Balancing", "Caching", "Microservices", "Event-Driven Architecture", "Message Queues", "RabbitMQ", "System Design Interview Prep", "CDN", "Sharding", "Replication", "API Gateway", "Rate Limiting", "Consistent Hashing"],
  "UI/UX": ["Figma", "Adobe XD", "Sketch", "Wireframing", "Prototyping", "User Research", "Usability Testing", "Design Systems", "Color Theory", "Typography", "Interaction Design", "Information Architecture", "Heuristic Evaluation", "A/B Testing"],
  "Programming Fundamentals": ["Data Structures", "Algorithms", "Big O Notation", "Object-Oriented Programming (OOP)", "Functional Programming", "Design Patterns", "Clean Code", "Test-Driven Development (TDD)", "Version Control (Git)", "Debugging Techniques", "SOLID Principles", "DRY Principle"]
};

const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
const timeEstimates = ['1 Week', '2 Weeks', '3 Weeks', '4 Weeks'];

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

async function seedMassiveResources() {
  await LearningResource.deleteMany({});
  console.log('Cleared existing resources.');

  let totalSeeded = 0;
  const docs = [];

  for (const [domain, skills] of Object.entries(domains)) {
    for (const skill of skills) {
      const slug = slugify(skill);
      const domainSlug = slugify(domain);
      
      const doc = {
        skillName: skill,
        domain: domain,
        difficulty: difficulties[Math.floor(Math.random() * difficulties.length)],
        estimatedTime: timeEstimates[Math.floor(Math.random() * timeEstimates.length)],
        prerequisites: [],
        
        docsUrl: "https://devdocs.io/" + slug.split('-')[0],
        youtubeCourse: "https://www.youtube.com/results?search_query=freecodecamp+" + slug + "+full+course",
        practicePlatform: "https://roadmap.sh/" + domainSlug,
        interviewPrep: "https://leetcode.com/discuss/interview-question?queryString=" + slug,
        certifications: ["Certified " + skill + " Professional"],
        projects: ["Build a scalable " + skill + " application", "Integrate " + skill + " into a legacy codebase"],
        
        isVerified: true,
      };

      if (skill === "React") {
         doc.docsUrl = "https://react.dev/";
         doc.youtubeCourse = "https://www.youtube.com/watch?v=bMknfKXIFA8";
         doc.practicePlatform = "https://react-tutorial.app/";
         doc.projects = ["Build an E-Commerce Cart", "Build a Netflix Clone"];
         doc.prerequisites = ["HTML", "CSS", "JavaScript"];
      } else if (skill === "Docker") {
         doc.docsUrl = "https://docs.docker.com/";
         doc.youtubeCourse = "https://www.youtube.com/watch?v=3c-iBn73dDE";
         doc.practicePlatform = "https://labs.play-with-docker.com/";
         doc.projects = ["Containerize a MERN app", "Deploy multi-container app with Compose"];
         doc.prerequisites = ["Linux", "Networking Basics"];
      } else if (skill === "Python") {
         doc.docsUrl = "https://docs.python.org/3/";
         doc.youtubeCourse = "https://www.youtube.com/watch?v=rfscVS0vtbw";
         doc.practicePlatform = "https://www.hackerrank.com/domains/python";
      }

      docs.push(doc);
      totalSeeded++;
    }
  }

  try {
    await LearningResource.insertMany(docs);
    console.log("Successfully seeded " + totalSeeded + " skills across " + Object.keys(domains).length + " domains.");
    process.exit(0);
  } catch (error) {
    console.error('Error seeding resources:', error);
    process.exit(1);
  }
}

seedMassiveResources();
