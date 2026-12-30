import { useEffect, useState } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { useAuth } from '../context/useAuth'
import { useCart } from '../context/useCart'
import { useWishlist } from '../context/useWishlist'

const MainLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()

  const isHomePage = location.pathname === '/'

  const { user, isAuthenticated, logout } = useAuth()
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

  const closeMenu = () => {
    setMenuOpen(false)
  }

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

  const handleSearch = (event) => {
    event.preventDefault()

    const query = searchQuery.trim()

    if (!query) return

    navigate(`/shop?search=${encodeURIComponent(query)}`)

    setSearchQuery('')
    setSearchOpen(false)
    closeMenu()
  }

  const navLinkClass = ({ isActive }) =>
    `mf-nav-link ${isActive ? 'active' : ''}`

  const userName =
    user?.first_name || user?.email || 'Customer'

  return (
    <div className="mf-site-wrapper">

      {/* Announcement Bar - Hidden on Homepage */}
      {!isHomePage && (
        <div className="mf-announcement-bar">
          <div className="container text-center">
            <p className="mb-0">
              <span>✦</span>
              {' '}Welcome to Muralidhara Fashion —
              {' '}Wake Up Your Confidence.
              {' '}<span>✦</span>
            </p>
          </div>
        </div>
      )}

      {/* Brand Header */}
      <header
        className={`mf-header ${
          isHomePage ? 'mf-header-home' : ''
        } ${
          isHomePage && isScrolled
            ? 'mf-header-scrolled'
            : ''
        }`}
      >
        <div className="container">
          <div className="mf-header-inner">

            {/* Mobile Menu Button */}
            <button
              type="button"
              className="mf-mobile-toggle"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mf-main-navigation"
              onClick={() => setMenuOpen((previous) => !previous)}
            >
              <i
                className={`bi ${
                  menuOpen ? 'bi-x-lg' : 'bi-list'
                }`}
              />
            </button>

            {/* Brand Logo */}
            <Link
              to="/"
              className="mf-brand-logo"
              onClick={closeMenu}
              aria-label="Muralidhara Fashion Home"
            >
              <span className="mf-brand-name">
                MURALIDHARA
              </span>

              <span className="mf-brand-subtitle">
                FASHION
              </span>
            </Link>

            {/* Header Actions */}
            <div className="mf-header-actions">

              <button
                type="button"
                className="mf-icon-button"
                aria-label="Search products"
                aria-expanded={searchOpen}
                onClick={() =>
                  setSearchOpen((previous) => !previous)
                }
              >
                <i className="bi bi-search" />
              </button>

              <Link
                to="/wishlist"
                className="mf-icon-button"
                aria-label={`Wishlist, ${wishlistCount} saved items`}
              >
                <i className="bi bi-heart" />

                <span className="mf-cart-count">
                  {wishlistCount}
                </span>
              </Link>

              <Link
                to="/cart"
                className="mf-icon-button mf-cart-button"
                aria-label={`Shopping cart, ${
                  isAuthenticated ? totalItems : 0
                } items`}
              >
                <i className="bi bi-bag" />

                <span className="mf-cart-count">
                  {isAuthenticated ? totalItems : 0}
                </span>
              </Link>

            </div>
          </div>

          {/* Search Interface */}
          {searchOpen && (
            <div className="mf-search-container">
              <form
                className="mf-search-form"
                onSubmit={handleSearch}
              >
                <i className="bi bi-search" />

                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  aria-label="Search products"
                  autoFocus
                />

                <button
                  type="submit"
                  className="mf-search-submit"
                  disabled={!searchQuery.trim()}
                >
                  Search
                </button>

                <button
                  type="button"
                  className="mf-search-close"
                  aria-label="Close search"
                  onClick={() => setSearchOpen(false)}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </form>
            </div>
          )}
        </div>
      </header>

      {/* Main Navigation */}
      <nav
        id="mf-main-navigation"
        className={`mf-navigation ${
          menuOpen ? 'mf-menu-open' : ''
        } ${
          isHomePage ? 'mf-navigation-home' : ''
        } ${
          isHomePage && isScrolled
            ? 'mf-navigation-scrolled'
            : ''
        }`}
        aria-label="Main navigation"
      >
        <div className="container">

          <div className="mf-navigation-inner">

            <div className="mf-nav-links">

              <NavLink
                to="/"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                Home
              </NavLink>

              <NavLink
                to="/shop/men"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                Men
              </NavLink>

              <NavLink
                to="/shop/women"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                Women
              </NavLink>

              <NavLink
                to="/collections"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                Collections
              </NavLink>

              <NavLink
                to="/new-arrivals"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                New Arrivals
              </NavLink>

              <NavLink
                to="/about"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                About
              </NavLink>

              <NavLink
                to="/contact"
                end
                className={navLinkClass}
                onClick={closeMenu}
              >
                Contact
              </NavLink>

            </div>

            {/* Account Navigation */}
            <div className="mf-account-navigation">

              {isAuthenticated ? (
                <>
                  <Link
                    to="/account"
                    className="mf-account-link"
                    onClick={closeMenu}
                  >
                    <i className="bi bi-person-circle" />
                    <span>{userName}</span>
                  </Link>

                  <button
                    type="button"
                    className="mf-logout-button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  className="mf-login-button"
                  onClick={closeMenu}
                >
                  <i className="bi bi-person" />
                  Login
                </Link>
              )}

            </div>

          </div>

          {logoutError && (
            <div
              className="alert alert-danger mt-2 mb-2"
              role="alert"
            >
              {logoutError}
            </div>
          )}

        </div>
      </nav>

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
                  <Link to="/account">My Account</Link>
                </li>

                <li>
                  <Link to="/cart">Shopping Cart</Link>
                </li>

                <li>
                  <Link to="/wishlist">Wishlist</Link>
                </li>
              </ul>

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