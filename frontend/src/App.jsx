import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { Toaster } from './components/ui/Toaster'

// Layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Feed from './pages/Feed'
import AIChat from './pages/AIChat'
import Progress from './pages/Progress'
import Profile from './pages/Profile'
import InstructorDashboard from './pages/InstructorDashboard'
import ClientDetails from './pages/ClientDetails'
import Instructors from './pages/Instructors'

// Protected Route Component
function ProtectedRoute({ children, requireInstructor = false }) {
  const { isAuthenticated, user } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (requireInstructor && user?.role !== 'instructor') {
    return <Navigate to="/feed" replace />
  }
  
  return children
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background grain-overlay">
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          
          {/* Protected Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/feed" replace />} />
            <Route path="/feed" element={
              <ProtectedRoute>
                <Feed />
              </ProtectedRoute>
            } />
            <Route path="/ai-chat" element={
              <ProtectedRoute>
                <AIChat />
              </ProtectedRoute>
            } />
            <Route path="/progress" element={
              <ProtectedRoute>
                <Progress />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/instructors" element={
              <ProtectedRoute>
                <Instructors />
              </ProtectedRoute>
            } />
            
            {/* Instructor Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute requireInstructor>
                <InstructorDashboard />
              </ProtectedRoute>
            } />
            <Route path="/client/:clientId" element={
              <ProtectedRoute requireInstructor>
                <ClientDetails />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
        <Toaster />
      </div>
    </Router>
  )
}

export default App
