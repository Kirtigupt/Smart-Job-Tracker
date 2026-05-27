# AIHireX

A comprehensive, AI-powered career recruitment and preparation ecosystem. AIHireX goes beyond simple job tracking to provide users with intelligent career roadmaps, real-time mock interviews with emotion tracking, ATS resume analysis, and a dedicated recruiter dashboard.

## Features

- **Authentication System:** Secure JWT-based registration and login with bcrypt password hashing.
- **Job Application Tracker:** Manage applications with status tracking (Applied, Interview, Rejected, Offer), notes, and date tracking.
- **Dashboard Analytics:** Comprehensive charts (using Recharts) to visualize application trends, success rates, and offer rates. Includes a Smart Insights Engine to provide actionable advice.
- **AI Resume Feedback:** Upload a PDF resume, extract text, and get an ATS score, skills gap analysis, and tailored suggestions via OpenAI.
- **Dynamic Career Roadmap Generator:** Generates an intelligent, customized month-by-month learning plan based on any inputted career domain (e.g. Data Science, MERN Stack, Cybersecurity) using a beautiful vertical timeline.
- **AI Mock Interviews & Emotion Tracking:** Practice interviews in real-time. Uses `face-api.js` to track your facial expressions, confidence, and focus through your webcam, along with speech recognition to capture your answers.
- **Persistent Interview Analytics:** Track your interview performance over time. View your score trajectory, confidence metrics, and historical improvement through the Performance Dashboard.
- **Recruiter Admin Dashboard:** A dedicated portal for recruiters to view macro-level statistics on candidate pools, confidence trends, and skill mappings across the platform.
- **Premium UI Ecosystem:** Unified enterprise-grade dark mode aesthetics with deep slate, emerald, and cyan glassmorphism elements built with Tailwind CSS.

## Tech Stack

- **Frontend:** React.js, Tailwind CSS (v4), React Router, Axios, Recharts, Framer Motion, Lucide React, face-api.js
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JSON Web Tokens (JWT), Multer (file upload), PDF-Parse, OpenAI API

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or a MongoDB Atlas URI)
- OpenAI API Key

### 1. Clone the repository (or navigate to the project folder)

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Make sure the `.env` file exists in the `backend` directory.
   - Example `.env`:
     ```env
     PORT=5000
     MONGO_URI=mongodb://127.0.0.1:27017/jobtracker
     JWT_SECRET=your_jwt_secret_key_here
     OPENAI_API_KEY=your_openai_api_key_here
     ```
4. Start the backend server:
   ```bash
   npm run dev
   # Server will run on http://localhost:5000
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   # App will run on http://localhost:5173
   ```

---

## Architecture Overview

### 🔐 JWT Authentication Flow
1. User submits login/register credentials.
2. Backend verifies/creates the user and generates a signed JWT using `jsonwebtoken`.
3. The token is sent to the client and stored in `localStorage`.
4. The `api.js` Axios instance intercepts all outgoing requests and appends `Authorization: Bearer <token>` to the headers.
5. Protected backend routes use `authMiddleware.js` to verify the JWT and attach the `user` object to the request.

### 🧠 AI Resume Integration Flow
1. User uploads a PDF resume in the React frontend.
2. The file is sent via `multipart/form-data` to the backend.
3. `multer` middleware saves the PDF temporarily in the `/uploads` folder.
4. The controller uses `pdf-parse` to read the buffer and extract the raw text.
5. The extracted text is sent in a prompt to the `OpenAI API`.
6. The AI returns a structured JSON response containing the ATS score, skill gaps, and suggestions.
7. The temporary PDF is deleted, and the JSON feedback is sent back to the frontend to populate the circular score chart and feedback lists.

### 🎥 Interview Tracking Flow
1. User requests an interview session via `/interview-prep`.
2. Frontend loads `face-api.js` models for live emotion, smile, and focus tracking from the webcam.
3. User completes the session using Speech-to-Text.
4. Text answers and visual emotion metrics are compiled and sent to the backend for AI evaluation.
5. Result is immediately mapped to the `InterviewResult` MongoDB model.
6. The `PerformanceDashboard` fetches the history to map the user's trajectory over time.
