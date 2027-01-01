import { useEffect, useState } from 'react'
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { useWishlist } from '../context/useWishlist'

import Header from '../components/navigation/header'

const MainLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const isHomePage = location.pathname === '/'

  const { isAuthenticated, logout } = useAuth()
  const { totalItems } = useCart()
  const { items: wishlistItems } = useWishlist()

  const wishlistCount = isAuthenticated
    ? wishlistItems.length
    : 0

  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)

// Close search, navigation and scroll to top whenever the page changes
useEffect(() => {
  setSearchOpen(false)
  setSearchQuery('')
  setMenuOpen(false)

  window.scrollTo(0, 0)
}, [location.pathname])

  // Homepage header scroll behaviour
  useEffect(() => {
    if (!isHomePage) {
      setIsScrolled(false)
      return
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    handleScroll()

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [isHomePage])

  // Close navigation
  const closeMenu = () => {
  setMenuOpen(false)
  setSearchOpen(false)
  setSearchQuery('')
 }

  // Logout
  const handleLogout = async () => {
    setLogoutError('')

    try {
      await logout()
      closeMenu()
      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
      setLogoutError('Unable to log out. Please try again.')
    }
  }

  // Product search
  const handleSearch = (event) => {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) return

    navigate(`/shop?search=${encodeURIComponent(query)}`)

    setSearchQuery('')
    setSearchOpen(false)
    closeMenu()
  }

  return (
    <div className="mf-site-wrapper">

      {/* Main Header and Navigation */}
      <Header
        isHomePage={isHomePage}
        isScrolled={isScrolled}
        menuOpen={menuOpen}
        onMenuToggle={() =>
          setMenuOpen((previous) => !previous)
        }
        onCloseMenu={closeMenu}
        searchOpen={searchOpen}
        onSearchToggle={() =>
          setSearchOpen((previous) => !previous)
        }
        searchQuery={searchQuery}
        onSearchChange={(event) =>
          setSearchQuery(event.target.value)
        }
        onSearchSubmit={handleSearch}
        onSearchClose={() => setSearchOpen(false)}
        wishlistCount={wishlistCount}
        cartCount={isAuthenticated ? totalItems : 0}
        isAuthenticated={isAuthenticated}
      />

      {/* Page Content */}
      <main className="mf-main-content">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mf-footer">

        <div className="container">

          <div className="row g-4">

            {/* Brand */}
            <div className="col-12 col-md-6 col-lg-4">

              <Link
                to="/"
                className="mf-footer-brand"
              >
                MURALIDHARA FASHION
              </Link>

              <p className="mf-footer-description">
                Discover your style. Express your individuality.
                Dress with confidence.
              </p>

              <p className="mf-footer-tagline">
                Wake Up Your Confidence.
              </p>

            </div>

            {/* Shopping */}
            <div className="col-6 col-md-3 col-lg-2">

              <h5>Shop</h5>

              <ul>
                <li>
                  <Link to="/shop/men">Men</Link>
                </li>

                <li>
                  <Link to="/shop/women">Women</Link>
                </li>

                <li>
                  <Link to="/collections">Collections</Link>
                </li>

                <li>
                  <Link to="/new-arrivals">New Arrivals</Link>
                </li>
              </ul>

            </div>

            {/* Customer Service */}
            <div className="col-6 col-md-3 col-lg-3">

              <h5>Customer Service</h5>

              <ul>
                <li>
                  <Link to="/contact">Contact Us</Link>
                </li>

                <li>
                  <Link to="/help">Help &amp; Support</Link>
                </li>

                <li>
                  <Link to="/account">My Account</Link>
                </li>

                <li>
                  <Link to="/cart">Shopping Cart</Link>
                </li>

                <li>
                  <Link to="/wishlist">Wishlist</Link>
                </li>

                {isAuthenticated && (
                  <li>
                    <button
                      type="button"
                      className="mf-footer-logout"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </li>
                )}
              </ul>

              {logoutError && (
                <div
                  className="alert alert-danger mt-2"
                  role="alert"
                >
                  {logoutError}
                </div>
              )}

            </div>

            {/* Company */}
            <div className="col-12 col-lg-3">

              <h5>Company</h5>

              <ul>
                <li>
                  <Link to="/about">About Us</Link>
                </li>

                <li>
                  <Link to="/contact">Get in Touch</Link>
                </li>
              </ul>

              {/* Social Links */}
              <div className="mf-social-links">

                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <i className="bi bi-instagram" />
                </a>

                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                >
                  <i className="bi bi-youtube" />
                </a>

                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <i className="bi bi-facebook" />
                </a>

              </div>

            </div>

          </div>

          {/* Copyright */}
          <div className="mf-footer-bottom">
            <p className="mb-0">
              © {new Date().getFullYear()} Muralidhara Fashion.
              All Rights Reserved.
            </p>
          </div>

        </div>

      </footer>

    </div>
  )
}

export default MainLayout