import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import NotificationPopup from './components/NotificationPopup';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import JobList from './pages/JobList';
import JobRecommendations from './pages/JobRecommendations';
import ResumeUpload from './pages/ResumeUpload';
import InterviewPrep from './pages/InterviewPrep';
import InterviewSession from './pages/InterviewSession';
import InterviewFeedback from './pages/InterviewFeedback';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import CareerRoadmap from './pages/CareerRoadmap';
import AdminResources from './pages/AdminResources';
import LearningModule from './pages/LearningModule';
import PerformanceDashboard from './pages/PerformanceDashboard';
import MyResumes from './pages/MyResumes';
import ResumeBuilder from './pages/ResumeBuilder';
import ResumeEditor from './pages/ResumeEditor';
import JobSearch from './pages/JobSearch';
import JobDetails from './pages/JobDetails';
import SavedJobs from './pages/SavedJobs';
import RecruiterDashboard from './pages/RecruiterDashboard';
import ApplicantManagement from './pages/ApplicantManagement';

const AppLayout = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-[#000000]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader />
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 custom-scrollbar">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="min-h-screen relative" style={{ backgroundColor: '#000000', color: '#fafafa', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NotificationPopup />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
              <Route path="/jobs" element={<ProtectedRoute><AppLayout><JobList /></AppLayout></ProtectedRoute>} />
              <Route path="/job-search" element={<ProtectedRoute><AppLayout><JobSearch /></AppLayout></ProtectedRoute>} />
              <Route path="/job-search/saved" element={<ProtectedRoute><AppLayout><SavedJobs /></AppLayout></ProtectedRoute>} />
              <Route path="/job-search/:id" element={<ProtectedRoute><AppLayout><JobDetails /></AppLayout></ProtectedRoute>} />
              <Route path="/jobs/discover" element={<ProtectedRoute><AppLayout><JobRecommendations /></AppLayout></ProtectedRoute>} />
              <Route path="/resume" element={<ProtectedRoute><AppLayout><ResumeUpload /></AppLayout></ProtectedRoute>} />
              <Route path="/my-resumes" element={<ProtectedRoute><AppLayout><MyResumes /></AppLayout></ProtectedRoute>} />
              <Route path="/resume-builder" element={<ProtectedRoute><AppLayout><ResumeBuilder /></AppLayout></ProtectedRoute>} />
              <Route path="/resume-editor/:id" element={<ProtectedRoute><AppLayout><ResumeEditor /></AppLayout></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><AppLayout><Settings /></AppLayout></ProtectedRoute>} />
              <Route path="/interview-prep" element={<ProtectedRoute><AppLayout><InterviewPrep /></AppLayout></ProtectedRoute>} />
              <Route path="/roadmap" element={<ProtectedRoute><AppLayout><CareerRoadmap /></AppLayout></ProtectedRoute>} />
              <Route path="/learning-module/:domain/:topic" element={<ProtectedRoute><AppLayout><LearningModule /></AppLayout></ProtectedRoute>} />
              <Route path="/performance" element={<ProtectedRoute><AppLayout><PerformanceDashboard /></AppLayout></ProtectedRoute>} />
              <Route path="/interview-session" element={<ProtectedRoute><AppLayout><InterviewSession /></AppLayout></ProtectedRoute>} />
              <Route path="/interview-feedback" element={<ProtectedRoute><AppLayout><InterviewFeedback /></AppLayout></ProtectedRoute>} />
              
              <Route path="/recruiter/dashboard" element={<ProtectedRoute><AppLayout><RecruiterDashboard /></AppLayout></ProtectedRoute>} />
              <Route path="/recruiter/jobs/:id/applicants" element={<ProtectedRoute><AppLayout><ApplicantManagement /></AppLayout></ProtectedRoute>} />
              
              <Route path="/admin" element={<ProtectedRoute><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>} />
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
