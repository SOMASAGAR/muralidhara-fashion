import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const AdminRoute = ({ children }) => {
  const { user, isAuthenticated, loading } = useAuth()
  const location = useLocation()

  // Wait until authentication is initialized
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Checking administrator access...</p>
      </div>
    )
  }

  // Redirect unauthenticated users to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  // Block authenticated customers
  if (user?.is_staff !== true) {
    return <Navigate to="/" replace />
  }

  // Allow staff members
  return children
}

export default AdminRoute