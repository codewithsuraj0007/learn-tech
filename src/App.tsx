import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Challenges from './pages/Challenges';
import Leaderboard from './pages/Leaderboard';
import Certificates from './pages/Certificates';
import AIAssistant from './pages/AIAssistant';
import Analytics from './pages/Analytics';
import Profile from './pages/Profile';
import CoursePlayer from './pages/CoursePlayer';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AIFloatingButton from './components/ui/AIFloatingButton';
import Marketplace from './pages/Marketplace';
import InterviewSimulator from './pages/InterviewSimulator';
import InternshipSimulator from './pages/InternshipSimulator';
import HackathonPlatform from './pages/HackathonPlatform';
import CareerPredictor from './pages/CareerPredictor';
import AdminContentStudio from './pages/AdminContentStudio';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

        {/* Protected dashboard routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
              <AIFloatingButton />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="challenges" element={<Challenges />} />
          <Route path="courses" element={<Courses />} />
          <Route path="course/:id" element={<CoursePlayer />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="profile" element={<Profile />} />
          <Route path="resume" element={<PlaceholderPage title="Resume Builder" />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="ai-assistant" element={<AIAssistant />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route path="internship-simulator" element={<InternshipSimulator />} />
          <Route path="interview-simulator" element={<InterviewSimulator />} />
          <Route path="hackathon-arena" element={<HackathonPlatform />} />
          <Route path="career-predictor" element={<CareerPredictor />} />
          <Route path="admin" element={<AdminContentStudio />} />
          <Route path="settings" element={<PlaceholderPage title="Settings" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

/* Placeholder for future module pages */
const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="glass-card p-12 text-center max-w-md">
      <div className="w-16 h-16 rounded-lt-lg bg-lt-green/10 border border-lt-green/20 flex items-center justify-center mx-auto mb-4">
        <span className="text-2xl">🚀</span>
      </div>
      <h2 className="font-heading text-xl font-bold mb-2">{title}</h2>
      <p className="text-sm text-lt-text-secondary">
        This module is coming soon. Stay tuned!
      </p>
    </div>
  </div>
);

export default App;
