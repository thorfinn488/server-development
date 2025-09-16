import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { AlertProvider } from './contexts/AlertContext';

// Components
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import LoadingSpinner from './components/common/LoadingSpinner';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import LearningModules from './pages/learning/LearningModules';
import ModuleDetail from './pages/learning/ModuleDetail';
import Quiz from './pages/learning/Quiz';
import Simulation from './pages/learning/Simulation';
import AgeAppropriateLearning from './pages/learning/AgeAppropriateLearning';
import Leaderboard from './pages/gamification/Leaderboard';
import Badges from './pages/gamification/Badges';
import Alerts from './pages/alerts/Alerts';
import EmergencySOS from './pages/emergency/EmergencySOS';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Main App Layout
const AppLayout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

// App Component
function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AlertProvider>
          <Router>
            <div className="App">
              <Toaster 
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                }}
              />
              
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected Routes */}
                <Route path="/" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/learning" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <LearningModules />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/age-appropriate-learning" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <AgeAppropriateLearning />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/learning/:id" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <ModuleDetail />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/learning/:id/quiz" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Quiz />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/learning/:id/simulation" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Simulation />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/leaderboard" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Leaderboard />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/badges" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Badges />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/alerts" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Alerts />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/emergency" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <EmergencySOS />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <AppLayout>
                      <Profile />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                {/* Admin Routes */}
                <Route path="/admin/*" element={
                  <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                    <AppLayout>
                      <Dashboard />
                    </AppLayout>
                  </ProtectedRoute>
                } />
                
                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </Router>
        </AlertProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
