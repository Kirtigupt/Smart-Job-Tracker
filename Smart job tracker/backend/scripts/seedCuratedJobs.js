const mongoose = require('mongoose');
const dotenv = require('dotenv');
const JobListing = require('../models/JobListing');

dotenv.config();

const curatedJobs = [
  // Java
  {
    title: 'Senior Java Developer',
    companyName: 'Oracle',
    companyLogo: 'https://logo.clearbit.com/oracle.com',
    location: 'Austin, TX',
    workMode: 'Hybrid',
    salaryRange: '$130,000 - $160,000',
    description: 'We are looking for a Senior Java Developer to build enterprise-grade applications. You will be responsible for Java/Java EE application development while providing expertise in the full software development lifecycle.',
    requirements: ['Java', 'Spring Boot', 'Microservices', 'SQL', 'AWS'],
    sourceUrl: 'https://oracle.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Java', 'Spring Boot', 'Backend', 'Software Engineer'],
    isInternal: true,
    jobCategory: 'Software Engineering'
  },
  {
    title: 'Java Backend Engineer',
    companyName: 'Stripe',
    companyLogo: 'https://logo.clearbit.com/stripe.com',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$150,000 - $180,000',
    description: 'Join our Payments team as a Java Backend Engineer. You will design, build, and maintain APIs, services, and systems across Stripe\'s engineering teams.',
    requirements: ['Java 11+', 'REST APIs', 'PostgreSQL', 'Docker'],
    sourceUrl: 'https://stripe.com/jobs',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Java', 'Backend', 'API', 'Fintech'],
    isInternal: true,
    jobCategory: 'Software Engineering'
  },
  
  // Python
  {
    title: 'Python Developer',
    companyName: 'Spotify',
    companyLogo: 'https://logo.clearbit.com/spotify.com',
    location: 'New York, NY',
    workMode: 'Onsite',
    salaryRange: '$120,000 - $150,000',
    description: 'Build robust Python backend services that power Spotify\'s music recommendation engine. You will work closely with Data Scientists to productize ML models.',
    requirements: ['Python', 'Django', 'FastAPI', 'Google Cloud'],
    sourceUrl: 'https://spotify.com/jobs',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Python', 'Django', 'Backend'],
    isInternal: true,
    jobCategory: 'Software Engineering'
  },
  {
    title: 'Senior Python Engineer',
    companyName: 'Netflix',
    companyLogo: 'https://logo.clearbit.com/netflix.com',
    location: 'Los Gatos, CA',
    workMode: 'Hybrid',
    salaryRange: '$180,000 - $220,000',
    description: 'We are seeking a Senior Python Engineer to help scale our global content delivery network. Experience with high-throughput distributed systems is required.',
    requirements: ['Python', 'Asyncio', 'Microservices', 'AWS'],
    sourceUrl: 'https://netflix.com/jobs',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Python', 'Backend', 'Streaming'],
    isInternal: true,
    jobCategory: 'Software Engineering'
  },

  // React
  {
    title: 'React Developer',
    companyName: 'Airbnb',
    companyLogo: 'https://logo.clearbit.com/airbnb.com',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$130,000 - $170,000',
    description: 'Help build the next generation of Airbnb\'s frontend architecture using React. Focus on web performance, accessibility, and modern UI/UX components.',
    requirements: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS'],
    sourceUrl: 'https://airbnb.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['React', 'Frontend', 'JavaScript', 'TypeScript'],
    isInternal: true,
    jobCategory: 'Frontend Engineering'
  },
  
  // MERN
  {
    title: 'MERN Stack Developer',
    companyName: 'MongoDB',
    companyLogo: 'https://logo.clearbit.com/mongodb.com',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$110,000 - $140,000',
    description: 'Develop scalable web applications using MongoDB, Express, React, and Node.js. You will be building full-stack features from database design to UI.',
    requirements: ['MongoDB', 'Express.js', 'React', 'Node.js'],
    sourceUrl: 'https://mongodb.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['MERN', 'Full Stack', 'JavaScript', 'Node.js', 'React'],
    isInternal: true,
    jobCategory: 'Software Engineering'
  },

  // Full Stack
  {
    title: 'Senior Full Stack Developer',
    companyName: 'Uber',
    companyLogo: 'https://logo.clearbit.com/uber.com',
    location: 'San Francisco, CA',
    workMode: 'Hybrid',
    salaryRange: '$160,000 - $210,000',
    description: 'We need a Senior Full Stack Developer to build end-to-end features for Uber Eats. Experience with scalable backend systems and modern frontend frameworks.',
    requirements: ['Node.js', 'React', 'Go', 'Kubernetes'],
    sourceUrl: 'https://uber.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Full Stack', 'Backend', 'Frontend', 'Node.js', 'Go'],
    isInternal: true,
    jobCategory: 'Software Engineering'
  },

  // Backend
  {
    title: 'Backend Developer',
    companyName: 'Discord',
    companyLogo: 'https://logo.clearbit.com/discord.com',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$140,000 - $180,000',
    description: 'Join Discord\'s core infrastructure team. You will write high-performance backend code to support millions of concurrent users globally.',
    requirements: ['Rust', 'Elixir', 'PostgreSQL', 'Redis'],
    sourceUrl: 'https://discord.com/jobs',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Backend', 'Rust', 'Elixir', 'Infrastructure'],
    isInternal: true,
    jobCategory: 'Backend Engineering'
  },

  // Frontend
  {
    title: 'Frontend Engineer',
    companyName: 'Vercel',
    companyLogo: 'https://logo.clearbit.com/vercel.com',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$120,000 - $160,000',
    description: 'We are looking for a Frontend Engineer passionate about DX and web performance. Help build the dashboard that powers thousands of Next.js apps.',
    requirements: ['React', 'Next.js', 'TypeScript', 'CSS'],
    sourceUrl: 'https://vercel.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Frontend', 'React', 'Next.js', 'TypeScript'],
    isInternal: true,
    jobCategory: 'Frontend Engineering'
  },

  // Data Analyst
  {
    title: 'Data Analyst',
    companyName: 'Bloomberg',
    companyLogo: 'https://logo.clearbit.com/bloomberg.com',
    location: 'New York, NY',
    workMode: 'Onsite',
    salaryRange: '$90,000 - $130,000',
    description: 'Analyze massive financial datasets to extract actionable insights. Create dashboards and reports for key stakeholders.',
    requirements: ['SQL', 'Tableau', 'Python', 'Excel'],
    sourceUrl: 'https://bloomberg.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Data Analyst', 'SQL', 'Tableau', 'Analytics'],
    isInternal: true,
    jobCategory: 'Data'
  },

  // Data Scientist
  {
    title: 'Senior Data Scientist',
    companyName: 'Meta',
    companyLogo: 'https://logo.clearbit.com/meta.com',
    location: 'Menlo Park, CA',
    workMode: 'Hybrid',
    salaryRange: '$170,000 - $220,000',
    description: 'Apply advanced statistical methods and machine learning techniques to understand user behavior and improve product engagement across Meta apps.',
    requirements: ['Python', 'R', 'Machine Learning', 'SQL'],
    sourceUrl: 'https://metacareers.com',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Data Scientist', 'Machine Learning', 'Python', 'Data'],
    isInternal: true,
    jobCategory: 'Data Science'
  },

  // AI/ML Engineer
  {
    title: 'AI/ML Engineer',
    companyName: 'OpenAI',
    companyLogo: 'https://logo.clearbit.com/openai.com',
    location: 'San Francisco, CA',
    workMode: 'Hybrid',
    salaryRange: '$200,000 - $300,000',
    description: 'Train and fine-tune large language models. You will be responsible for optimizing inference pipelines and deploying state-of-the-art AI systems.',
    requirements: ['PyTorch', 'Python', 'CUDA', 'Transformers'],
    sourceUrl: 'https://openai.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['AI Engineer', 'Machine Learning', 'PyTorch', 'LLMs'],
    isInternal: true,
    jobCategory: 'Artificial Intelligence'
  },

  // DevOps Engineer
  {
    title: 'Senior DevOps Engineer',
    companyName: 'GitLab',
    companyLogo: 'https://logo.clearbit.com/gitlab.com',
    location: 'Remote',
    workMode: 'Remote',
    salaryRange: '$140,000 - $175,000',
    description: 'Manage and scale our cloud infrastructure. Build CI/CD pipelines, ensure high availability, and automate infrastructure provisioning.',
    requirements: ['Kubernetes', 'Terraform', 'AWS', 'CI/CD'],
    sourceUrl: 'https://about.gitlab.com/jobs/',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['DevOps', 'Infrastructure', 'Kubernetes', 'Cloud'],
    isInternal: true,
    jobCategory: 'DevOps'
  },

  // UI/UX Designer
  {
    title: 'UI/UX Designer',
    companyName: 'Figma',
    companyLogo: 'https://logo.clearbit.com/figma.com',
    location: 'San Francisco, CA',
    workMode: 'Hybrid',
    salaryRange: '$130,000 - $180,000',
    description: 'Design intuitive, beautiful interfaces for the world\'s leading design tool. Conduct user research and translate insights into polished UI.',
    requirements: ['Figma', 'Prototyping', 'User Research', 'Design Systems'],
    sourceUrl: 'https://figma.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['UI', 'UX', 'Design', 'Product Design'],
    isInternal: true,
    jobCategory: 'Design'
  },

  // Product Manager
  {
    title: 'Product Manager',
    companyName: 'Notion',
    companyLogo: 'https://logo.clearbit.com/notion.so',
    location: 'San Francisco, CA',
    workMode: 'Hybrid',
    salaryRange: '$150,000 - $200,000',
    description: 'Drive the product roadmap for Notion AI. Work cross-functionally with engineering, design, and marketing to ship features users love.',
    requirements: ['Product Management', 'Agile', 'Strategy', 'Analytics'],
    sourceUrl: 'https://notion.so/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Product Manager', 'PM', 'Product Strategy'],
    isInternal: true,
    jobCategory: 'Product'
  },

  // Marketing
  {
    title: 'Growth Marketing Manager',
    companyName: 'HubSpot',
    companyLogo: 'https://logo.clearbit.com/hubspot.com',
    location: 'Boston, MA',
    workMode: 'Hybrid',
    salaryRange: '$100,000 - $140,000',
    description: 'Lead multi-channel growth campaigns to acquire new customers. Optimize funnels, run A/B tests, and scale performance marketing efforts.',
    requirements: ['Performance Marketing', 'SEO', 'Data Analytics', 'HubSpot'],
    sourceUrl: 'https://hubspot.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Marketing', 'Growth', 'SEO', 'Digital Marketing'],
    isInternal: true,
    jobCategory: 'Marketing'
  },

  // HR
  {
    title: 'HR Business Partner',
    companyName: 'Salesforce',
    companyLogo: 'https://logo.clearbit.com/salesforce.com',
    location: 'Chicago, IL',
    workMode: 'Hybrid',
    salaryRange: '$110,000 - $150,000',
    description: 'Partner with engineering leaders to drive talent strategy, employee engagement, and organizational design initiatives.',
    requirements: ['HR', 'Employee Relations', 'Talent Management'],
    sourceUrl: 'https://salesforce.com/company/careers/',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['HR', 'Human Resources', 'People Operations'],
    isInternal: true,
    jobCategory: 'Human Resources'
  },

  // Finance
  {
    title: 'Financial Analyst',
    companyName: 'Goldman Sachs',
    companyLogo: 'https://logo.clearbit.com/goldmansachs.com',
    location: 'New York, NY',
    workMode: 'Onsite',
    salaryRange: '$100,000 - $140,000',
    description: 'Conduct financial modeling, forecasting, and variance analysis to support strategic decision-making at the firm.',
    requirements: ['Financial Modeling', 'Excel', 'Corporate Finance'],
    sourceUrl: 'https://goldmansachs.com/careers',
    postedDate: new Date(),
    sourceApi: 'AIHireX Curated',
    tags: ['Finance', 'Analyst', 'Banking'],
    isInternal: true,
    jobCategory: 'Finance'
  }
];

const seedDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env');
    }
    
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Delete existing curated jobs so we don't duplicate them
    await JobListing.deleteMany({ sourceApi: 'AIHireX Curated' });
    console.log('Cleared old curated jobs');

    // Insert new curated jobs
    const result = await JobListing.insertMany(curatedJobs.map(job => {
      // Create externalId if not provided
      job.externalId = `curated_${job.title.replace(/\s+/g, '_').toLowerCase()}_${job.companyName.replace(/\s+/g, '').toLowerCase()}`;
      return job;
    }));
    
    console.log(`Successfully seeded ${result.length} curated jobs`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding DB:', error);
    process.exit(1);
  }
};

seedDB();
