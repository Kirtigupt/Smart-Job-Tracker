# Smart Job Application Tracker with AI Resume Feedback

A full-stack, production-ready application to track job applications, visualize application analytics, and get AI-powered feedback on your resume.

## Features

- **Authentication System:** Secure JWT-based registration and login with bcrypt password hashing.
- **Job Application Tracker:** Manage applications with status tracking (Applied, Interview, Rejected, Offer), notes, and date tracking.
- **Dashboard Analytics:** Comprehensive charts (using Recharts) to visualize application trends, success rates, and offer rates. Includes a Smart Insights Engine to provide actionable advice.
- **AI Resume Feedback:** Upload a PDF resume, extract text, and get an ATS score, skills gap analysis, and tailored suggestions via OpenAI.
- **Premium UI:** Glassmorphism design, dark mode aesthetics, and responsive layouts built with Tailwind CSS.

## Tech Stack

- **Frontend:** React.js, Tailwind CSS (v4), React Router, Axios, Recharts, Lucide React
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
5. The extracted text is sent in a prompt to the `OpenAI API` using the `gpt-3.5-turbo` model.
6. The AI returns a structured JSON response containing the ATS score, skill gaps, and suggestions.
7. The temporary PDF is deleted, and the JSON feedback is sent back to the frontend to populate the circular score chart and feedback lists.
