import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import '../admin.css'

const AdminLayout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Admin logout failed:', error)
    }
  }

  const closeSidebar = () => setSidebarOpen(false)

  return (
    <div className="admin-layout">
      <div
        className={`admin-sidebar-overlay ${sidebarOpen ? 'show' : ''}`}
        onClick={closeSidebar}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="admin-brand">
          <div className="admin-brand-logo">MF</div>

          <div>
            <h2>MURALIDHARA</h2>
            <span>FASHION ADMIN</span>
          </div>

          <button
            type="button"
            className="admin-mobile-close"
            onClick={closeSidebar}
            aria-label="Close navigation"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div className="admin-sidebar-section">
          <span className="admin-section-label">WORKSPACE</span>

          <nav className="admin-navigation">
            <NavLink
              to="/admin/orders"
              end
              onClick={closeSidebar}
              className={({ isActive }) =>
                isActive ? 'admin-nav-link active' : 'admin-nav-link'
              }
            >
              <i className="bi bi-box-seam" />
              <span>Orders</span>
            </NavLink>
          </nav>
        </div>

        <div className="admin-sidebar-bottom">
          <NavLink
            to="/"
            className="admin-store-link"
            onClick={closeSidebar}
          >
            <i className="bi bi-shop" />
            <span>Back to Store</span>
            <i className="bi bi-arrow-up-right" />
          </NavLink>

          <div className="admin-user-card">
            <div className="admin-user-avatar">
              {(user?.email?.charAt(0) || 'A').toUpperCase()}
            </div>

            <div className="admin-user-info">
              <strong>Administrator</strong>
              <span title={user?.email}>{user?.email}</span>
            </div>

            <button
              type="button"
              className="admin-logout-button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
            >
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <i className="bi bi-list" />
            </button>

            <div>
              <span className="admin-header-eyebrow">ADMINISTRATION</span>
              <h1>Management Dashboard</h1>
            </div>
          </div>

          <div className="admin-header-right">
            <span className="admin-status-indicator" />
            <span>Admin Workspace</span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>

        <footer className="admin-footer">
          <span>© {new Date().getFullYear()} Muralidhara Fashion</span>
          <span>Wake Up Your Confidence.</span>
        </footer>
      </div>
    </div>
  )
}

export default AdminLayout