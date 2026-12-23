import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const MainLayout = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <p>Welcome to Muralidhara Fashion — Wake Up Your Confidence.</p>
      </div>

      {/* Header */}
      <header>
        <div className="container py-3">
          <h2>MURALIDHARA FASHION</h2>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-top border-bottom">
        <div className="container py-3 d-flex justify-content-between align-items-center">
          <p>Navigation will be implemented here.</p>

          {isAuthenticated && (
            <div>
              <span className="me-3">
                Welcome, {user?.first_name || user?.email}
              </span>

              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-top mt-5 py-4">
        <div className="container">
          <p>MURALIDHARA FASHION &copy; {new Date().getFullYear()}</p>
          <p>Wake Up Your Confidence.</p>
        </div>
      </footer>
    </>
  )
}

export default MainLayout