# 🚀 AIHireX

AIHireX is an advanced, AI-powered career growth and job tracking platform. It offers deep resume analysis, dynamic mock interview generation, and personalized career roadmaps designed to help candidates land their dream jobs at top-tier companies.

## 🌟 Key Features

### 📄 Dynamic NLP Resume Analyzer
- **Smart Domain Inference:** Automatically detects your career track (e.g., Frontend, Data Science, DevOps) without needing manual input.
- **ATS Scoring Engine:** Calculates real-time ATS scores based on quantifiable metrics (%, $), action verbs, and keyword density.
- **Personalized Feedback:** Generates dynamic suggestions and identifies critical missing skills based on your specific job role requirements.

### 🎤 Previous Year Interview Question Engine
- **Company-Specific Tags:** Practices with real questions asked at Google, Microsoft, Amazon, Meta, TCS, Infosys, and more.
- **Domain-Specific Logic:** Dynamically shuffles questions across Technical, HR, Behavioral, and System Design rounds.
- **Smart Fallback:** Runs flawlessly with or without an OpenAI API key using an advanced localized NLP engine.

### 🗺️ Career Roadmap Generator
- Step-by-step visual guides on how to progress from Junior to Senior levels.
- Tailored learning pathways based on the gaps identified in your resume analysis.

### 📊 Dashboard & Performance Tracking
- Track your interview performance, resume scores, and job application status all in one centralized, glassmorphism-styled dashboard.

---

## 💻 Tech Stack

- **Frontend:** React, Vite, Tailwind CSS (Custom Emerald/Cyan Deep Slate theme)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **AI Integrations:** OpenAI API (GPT-3.5) with highly robust local NLP mock fallbacks.

---

## 🛠️ Local Setup & Installation

### Prerequisites
- Node.js installed
- A MongoDB cluster (Atlas or Local)

### 1. Clone the Repository
```bash
git clone https://github.com/Kirtigupt/AIHireX.git
cd AIHireX
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
OPENAI_API_KEY=your_openai_api_key (Optional)
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
*(Optional)* If you want to connect to a deployed backend instead of localhost, create a `.env` file in the `frontend` folder:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend server:
```bash
npm run dev
```

---

## 🚀 Deployment Guide

### Backend (Render)
1. Create a New Web Service on Render.
2. Root Directory: `backend`
3. Build Command: `npm install`
4. Start Command: `npm start`
5. **Environment Variables**: Add `MONGO_URI` and `JWT_SECRET` in the Render dashboard.

### Frontend (Vercel)
1. Import the project into Vercel.
2. Framework Preset: **Vite**
3. Root Directory: `frontend`
4. **Environment Variables**: Vercel will automatically read the `.env.production` file to route traffic to your live backend, so no manual configuration is needed!

---

## 📝 License
This project is for educational and portfolio purposes.
