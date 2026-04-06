import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import './index.css';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Programs from './pages/Programs';
import ActiveWorkout from './pages/ActiveWorkout';
import WorkoutComplete from './pages/WorkoutComplete';
import Progress from './pages/Progress';
import Nutrition from './pages/Nutrition';
import Profile from './pages/Profile';
import AICoach from './pages/AICoach';
import Recovery from './pages/Recovery';
import Onboarding from './pages/Onboarding';

import Sidebar from './components/Sidebar';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)', flexDirection: 'column', gap: 16 }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 42, letterSpacing: 4, color: 'var(--accent)' }}>APEX</div>
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (!user.currentProgram && !user.onboardingDone && window.location.pathname === '/') {
    return <Navigate to="/onboarding" />;
  }
  return children;
};

const AppLayout = ({ children }) => (
  <div style={{ display: 'flex', minHeight: '100vh' }}>
    <Sidebar />
    <main style={{ flex: 1, marginLeft: 'clamp(0px, 248px, 248px)', minHeight: '100vh', background: 'var(--bg)' }}>
      {children}
    </main>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1c1c2e', color: '#eeeeff',
              border: '1px solid #2d2d48',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 14,
              borderRadius: 10,
            },
            success: { iconTheme: { primary: '#00e676', secondary: '#080810' } },
            error:   { iconTheme: { primary: '#ff2d55', secondary: '#080810' } },
            duration: 3000,
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/workout-complete" element={<ProtectedRoute><WorkoutComplete /></ProtectedRoute>} />
          <Route path="/" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/programs" element={<ProtectedRoute><AppLayout><Programs /></AppLayout></ProtectedRoute>} />
          <Route path="/workout/:programId/:weekNum/:dayNum" element={<ProtectedRoute><AppLayout><ActiveWorkout /></AppLayout></ProtectedRoute>} />
          <Route path="/progress" element={<ProtectedRoute><AppLayout><Progress /></AppLayout></ProtectedRoute>} />
          <Route path="/nutrition" element={<ProtectedRoute><AppLayout><Nutrition /></AppLayout></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><AppLayout><Profile /></AppLayout></ProtectedRoute>} />
          <Route path="/coach" element={<ProtectedRoute><AppLayout><AICoach /></AppLayout></ProtectedRoute>} />
          <Route path="/recovery" element={<ProtectedRoute><AppLayout><Recovery /></AppLayout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
