import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MainNavigation from './MainNavigation'
import './Navigation.css'

function Header({
  isHomePage,
  isScrolled,
  menuOpen,
  onMenuToggle,
  onCloseMenu,
  searchOpen,
  onSearchToggle,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSearchClose,
  wishlistCount,
  cartCount,
  isAuthenticated,
}) {
  const [shopOpen, setShopOpen] = useState(false)
  const searchContainerRef = useRef(null)

  // Close search when clicking outside or pressing Escape
  useEffect(() => {
    if (!searchOpen) return

    const handleOutsideClick = (event) => {
      const clickedInsideSearch =
        searchContainerRef.current?.contains(event.target)

      const clickedSearchTrigger =
        event.target.closest('.mf-search-trigger')

      if (!clickedInsideSearch && !clickedSearchTrigger) {
        onSearchClose()
      }
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onSearchClose()
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [searchOpen, onSearchClose])

  // Close all navigation menus
  const handleCloseMenu = () => {
    setShopOpen(false)
    onCloseMenu()
    onSearchClose()
  }

  // Toggle mobile navigation
  const handleMobileToggle = () => {
    setShopOpen(false)
    onMenuToggle()
  }

  // Toggle SHOP mega menu
  const handleShopToggle = () => {
    onSearchClose()
    setShopOpen((previous) => !previous)
  }

  // Toggle search
  const handleSearchToggle = () => {
    setShopOpen(false)
    onSearchToggle()
  }

  return (
    <>
      {/* Announcement Bar */}
      {!isHomePage && (
        <div className="mf-announcement-bar">
          <div className="container text-center">
            <p className="mb-0">
              Welcome to Muralidhara Fashion — Wake Up Your Confidence.
            </p>
          </div>
        </div>
      )}

      {/* Brand Header */}
      <header
        className={`mf-header ${
          isHomePage ? 'mf-header-home' : ''
        } ${
          isHomePage && isScrolled ? 'mf-header-scrolled' : ''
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
              onClick={handleMobileToggle}
            >
              <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} />
            </button>

            {/* Brand Logo */}
            <Link
              to="/"
              className="mf-brand-logo"
              onClick={handleCloseMenu}
              aria-label="Muralidhara Fashion Home"
            >
              <span className="mf-brand-name">MURALIDHARA</span>
              <span className="mf-brand-subtitle">FASHION</span>
            </Link>

            {/* Main Navigation */}
            <MainNavigation
              menuOpen={menuOpen}
              shopOpen={shopOpen}
              onShopToggle={handleShopToggle}
              onCloseMenu={handleCloseMenu}
            />

            {/* Header Actions */}
            <div className="mf-header-actions">

              {/* Search */}
              <button
                type="button"
                className="mf-icon-button mf-search-trigger"
                aria-label="Search products"
                aria-expanded={searchOpen}
                onClick={handleSearchToggle}
              >
                <i className="bi bi-search" />
              </button>

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="mf-icon-button"
                aria-label={`Wishlist, ${wishlistCount} saved items`}
                onClick={handleCloseMenu}
              >
                <i className="bi bi-heart" />
                <span className="mf-cart-count">{wishlistCount}</span>
              </Link>

              {/* Account */}
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                className="mf-icon-button"
                aria-label="My account"
                onClick={handleCloseMenu}
              >
                <i className="bi bi-person" />
              </Link>

              {/* Shopping Cart */}
              <Link
                to="/cart"
                className="mf-icon-button mf-cart-button"
                aria-label={`Shopping cart, ${cartCount} items`}
                onClick={handleCloseMenu}
              >
                <i className="bi bi-bag" />
                <span className="mf-cart-count">{cartCount}</span>
              </Link>

            </div>
          </div>

          {/* Search Interface */}
          {searchOpen && (
            <div
              className="mf-search-container"
              ref={searchContainerRef}
            >
              <form
                className="mf-search-form"
                onSubmit={onSearchSubmit}
              >
                <i className="bi bi-search" />

                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={onSearchChange}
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
                  onClick={onSearchClose}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </form>
            </div>
          )}

        </div>
      </header>
    </>
  )
}

export default Header