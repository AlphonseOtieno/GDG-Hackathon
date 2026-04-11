import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import StaffDashboard from './pages/StaffDashboard'
import { VolunteerDashboard } from './pages/VolunteerDashboard'
import Profile from './pages/Profile'
import StaffProfile from './pages/StaffProfile'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/staff" element={
        <ProtectedRoute requiredRole="staff">
          <StaffDashboard />
        </ProtectedRoute>
      } />
      <Route path="/volunteer" element={
        <ProtectedRoute requiredRole="volunteer">
          <VolunteerDashboard />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute requiredRole="volunteer">
          <Profile />
        </ProtectedRoute>
      } />
      <Route path="/staff/profile" element={
        <ProtectedRoute requiredRole="staff">
          <StaffProfile />
        </ProtectedRoute>
      } />
    </Routes>
  )
}

//  a volunteer trying to access /staff gets bounced back to login