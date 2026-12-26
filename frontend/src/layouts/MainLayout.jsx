import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'

const MainLayout = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const { totalItems } = useCart()

  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const navLinkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'active fw-bold' : ''}`

  return (
    <>
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <p>
          Welcome to Muralidhara Fashion — Wake Up Your Confidence.
        </p>
      </div>

      {/* Header */}
      <header>
        <div className="container py-3">
          <Link
            to="/"
            className="text-decoration-none text-dark"
          >
            <h2 className="mb-0">MURALIDHARA FASHION</h2>
          </Link>
        </div>
      </header>

      {/* Main Navigation */}
      <nav className="navbar navbar-expand-lg border-top border-bottom bg-white">
        <div className="container">

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNavigation"
            aria-controls="mainNavigation"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div
            className="collapse navbar-collapse"
            id="mainNavigation"
          >
            <div className="navbar-nav me-auto">

              <NavLink to="/" className={navLinkClass}>
                Home
              </NavLink>

              <NavLink to="/shop" className={navLinkClass}>
                Shop
              </NavLink>

              <NavLink to="/shop/men" className={navLinkClass}>
                Men
              </NavLink>

              <NavLink to="/shop/women" className={navLinkClass}>
                Women
              </NavLink>

            </div>

            <div className="navbar-nav align-items-lg-center">

              <NavLink
                to="/cart"
                className={({ isActive }) =>
                  `nav-link ${isActive ? 'active fw-bold' : ''}`
                }
              >
                <i className="bi bi-bag me-1" />
                Cart

                <span className="badge rounded-pill bg-dark ms-2">
                  {isAuthenticated ? totalItems : 0}
                </span>
              </NavLink>

              {isAuthenticated && (
                <>
                  <NavLink
                    to="/wishlist"
                    className={navLinkClass}
                  >
                    Wishlist
                  </NavLink>

                  <NavLink
                    to="/account"
                    className={navLinkClass}
                  >
                    My Account
                  </NavLink>

                  <span className="nav-link text-muted">
                    Welcome, {user?.first_name || user?.email}
                  </span>

                  <button
                    type="button"
                    className="btn btn-outline-dark btn-sm ms-lg-2"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              )}

              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="nav-link"
                >
                  Login
                </Link>
              )}

            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-top mt-5 py-4">
        <div className="container">
          <p>
            MURALIDHARA FASHION &copy; {new Date().getFullYear()}
          </p>
          <p>Wake Up Your Confidence.</p>
        </div>
      </footer>
    </>
  )
}

export default MainLayout