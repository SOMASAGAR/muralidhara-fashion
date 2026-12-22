import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  // Wait until authentication initialization finishes
  if (loading) {
    return (
      <div className="auth-loading">
        <p>Checking your session...</p>
      </div>
    )
  }

  // Redirect unauthenticated customers to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  return children
}

export default ProtectedRoute
