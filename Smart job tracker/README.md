<div align="center">
  <h1>🚀 AIHireX</h1>
  <p><strong>Advanced AI-Powered Career Growth & Job Tracking Platform</strong></p>
  <p>Bridging the gap between academia and industry through intelligent skill mapping, real-time job discovery, and automated interview preparation.</p>
</div>

<hr />

## 📖 Table of Contents
- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Job Data Synchronization](#-job-data-synchronization)
- [Installation and Local Setup](#-installation-and-local-setup)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [Project Structure](#-project-structure)
- [Deployment](#-deployment)
- [Future Improvements](#-future-improvements)
- [License](#-license)

---

## 🎯 Project Overview

**AIHireX** is a comprehensive career ecosystem designed to solve the disconnect between academic preparation and industry requirements. 

For **job seekers and students**, AIHireX acts as a personalized career mentor—analyzing resumes against real-world Applicant Tracking Systems (ATS), generating interactive mock interviews, recommending tailored learning roadmaps, and providing live, aggregated job listings from across the web.

For **recruiters**, it serves as an intelligent applicant management portal, streamlining the sourcing and evaluation of top-tier talent.

---

## ✨ Key Features

- **🔍 Intelligent Job Search:** Infinite scrolling interface with advanced filters (Location, Work Mode, Experience, Job Type).
- **🌍 Live External Job Aggregation:** Real-time synchronization of active job postings from Remotive, Arbeitnow, and Jobvetta.
- **📈 Application Tracker:** Kanban-style board to track applied jobs, interview stages, and offers.
- **📄 Pro Resume Builder:** Overleaf-style developer experience. Features a Monaco JSON code editor on the left and a live A4 PDF preview on the right. Includes **14 professional templates** (LaTeX Academic, Two-Column, Executive, etc.).
- **🤖 ATS Scoring Engine:** Deep NLP-driven resume analysis. Calculates quantifiable scores, identifies missing skills, and suggests improvements based on target roles.
- **🎤 Dynamic Mock Interviews:** Generates company-specific (Google, Microsoft, Amazon, etc.) and domain-specific questions across Technical, HR, and System Design rounds.
- **🗺️ Career Roadmaps:** Step-by-step visual pathways from Junior to Senior levels based on identified skill gaps.
- **🏢 Recruiter Portal:** Dedicated dashboard for companies to post jobs and manage inbound applicants.

---

## 📸 Screenshots

*(Replace placeholder links with actual image paths)*

| Dashboard & Tracking | Resume Builder (Overleaf-style) |
| :---: | :---: |
| ![Dashboard Placeholder](docs/screenshots/dashboard.png) | ![Resume Builder Placeholder](docs/screenshots/resume_builder.png) |

| ATS Analysis | Job Search & Aggregation |
| :---: | :---: |
| ![ATS Placeholder](docs/screenshots/ats_analysis.png) | ![Job Search Placeholder](docs/screenshots/job_search.png) |

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** React 19, Vite
- **Styling:** Tailwind CSS (Custom Emerald/Cyan Deep Slate theme)
- **Editor:** Monaco Editor (`@monaco-editor/react`)
- **PDF Generation:** `react-to-print`
- **Charts/Icons:** Recharts, Lucide React

### Backend
- **Runtime:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **Authentication:** JWT, bcrypt
- **AI Integrations:** OpenAI API (`@google/genai` & `openai`), Puppeteer
- **Document Processing:** `pdf-parse`, `mammoth`

### External APIs
- **Job Data:** Remotive API, Arbeitnow API, Jobvetta API

---

## 🏗️ System Architecture

AIHireX follows a robust decoupled architecture:

1. **Client Layer:** A heavily optimized React SPA running on Vite.
2. **API Layer:** Node/Express RESTful backend handling authentication, database transactions, and AI proxying.
3. **Data Layer:** MongoDB Atlas storing user profiles, resumes, internal curated jobs, and aggregated external listings.
4. **Automation Layer:** GitHub Actions executes chron jobs every 3 hours to invoke a headless Node.js script (`syncJobs.js`) that safely aggregates and deduplicates external job data directly into MongoDB without blocking the main Express thread.

---

## 🔄 Job Data Synchronization

AIHireX behaves like a real job discovery platform. It doesn't rely solely on user-posted jobs.

- **Current Providers:** Remotive, Arbeitnow, and Jobvetta (focused on Indian tech jobs).
- **Background Sync:** Managed via GitHub Actions (`.github/workflows/sync-jobs.yml`), running on a `0 */3 * * *` cron schedule.
- **Deduplication:** Jobs are cleanly upserted into MongoDB using a unique `externalId` to prevent database bloat.
- **Safe Expiration:** Jobs older than 72 hours are automatically flagged as expired, ensuring the feed remains fresh and highly actionable.
- **Manual Trigger:** Can be run locally via `npm run sync-jobs` inside the backend directory.

---

## 💻 Installation and Local Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ recommended)
- A [MongoDB](https://www.mongodb.com/) cluster (Atlas or Local)

### 1. Clone the Repository
```bash
git clone https://github.com/Kirtigupt/AIHireX.git
cd AIHireX/"Smart job tracker"
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Configure your `.env` (see below) and start the server:
```bash
npm run dev
```
*The backend will run on `http://localhost:5000`.*

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
```
Start the development server:
```bash
npm run dev
```
*The frontend will typically run on `http://localhost:5173`.*

---

## 🔐 Environment Variables

Create a `.env` file in the `backend` directory. **Never commit actual secrets to version control.**

```env
# Server
PORT=5000

# Database
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/aihirex

# Authentication
JWT_SECRET=your_super_secret_jwt_key

# AI Integrations (Required for Mock Interviews / ATS deep analysis)
OPENAI_API_KEY=sk-your_openai_api_key

# Job Aggregation (Required for sync script)
JOBVETTA_API_KEY=your_jobvetta_key
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
INDIANAPI_ENABLED=false
INDIANAPI_API_KEY=your_indianapi_key
```

*(Note: The frontend uses proxy configuration in Vite, so `VITE_API_URL` is generally only needed for production deployments).*

---

## 🔌 API Overview

Core REST endpoints implemented in the Express backend:

- **Auth:** 
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Jobs:** 
  - `GET /api/jobs/search` (Infinite scroll, filtering, text-search)
  - `GET /api/jobs/:id` 
- **Resumes:** 
  - `POST /api/resume/build` (Create JSON draft)
  - `PUT /api/resume/:id` (Update JSON schema)
  - `POST /api/resume/analyze` (Trigger ATS scoring)
- **Interviews:** 
  - `POST /api/interview/generate`
  - `POST /api/interview/evaluate`

---

## 📁 Project Structure

```text
AIHireX/
└── Smart job tracker/
    ├── .github/
    │   └── workflows/
    │       └── sync-jobs.yml       # Background job aggregation cron
    ├── backend/
    │   ├── controllers/            # Route logic
    │   ├── models/                 # Mongoose schemas (User, JobListing, Resume)
    │   ├── routes/                 # Express API routes
    │   ├── scripts/
    │   │   └── syncJobs.js         # Headless job aggregator
    │   ├── services/               # JobAggregatorService, AI integration
    │   ├── utils/                  # Job normalizer, helpers
    │   └── server.js               # Entry point
    └── frontend/
        ├── src/
        │   ├── components/
        │   │   └── ResumeTemplates/# 14 React-based PDF templates
        │   ├── context/            # Auth & Notification contexts
        │   ├── pages/              # ResumeBuilder, JobSearch, Dashboard, etc.
        │   └── services/           # Axios API wrappers
        ├── vite.config.js
        └── package.json
```

---

## 🚀 Deployment

AIHireX is configured for modern cloud deployment:

- **Frontend (Vercel):** Connect the GitHub repository to Vercel. Set the Root Directory to `Smart job tracker/frontend`. Vercel automatically detects Vite and builds the project.
- **Backend (Render):** Deploy as a Web Service on Render. Set the Root Directory to `Smart job tracker/backend`. Use `npm install` for the build command and `npm start` for the start command. Ensure all environment variables are mapped in the Render dashboard.
- **Database:** MongoDB Atlas serverless or dedicated clusters.

---

## 🔮 Future Improvements

- [ ] Implement WebRTC for live video-based mock interviews.
- [ ] Expand job aggregation to include LinkedIn and Indeed via verified API partners.
- [ ] Add an Alumni Mentorship networking portal.
- [ ] Introduce a comprehensive admin dashboard for platform analytics.

---

## 📜 License

This project is intended for educational, academic, and portfolio purposes. All external job data belongs to their respective API providers (Remotive, Arbeitnow, Jobvetta).
