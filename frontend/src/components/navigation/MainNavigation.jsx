import { Link } from 'react-router-dom'
import ShopMegaMenu from './ShopMegaMenu'

function MainNavigation({
  menuOpen,
  shopOpen,
  onShopToggle,
  onCloseMenu,
}) {
  return (
    <nav
      id="mf-main-navigation"
      className={`mf-main-navigation ${
        menuOpen ? 'mf-navigation-open' : ''
      }`}
      aria-label="Main navigation"
    >
      <div className="mf-navigation-links">

        <Link
          to="/"
          className="mf-nav-link"
          onClick={onCloseMenu}
        >
          HOME
        </Link>

        <div className="mf-nav-item mf-shop-nav-item">
          <button
            type="button"
            className={`mf-nav-link mf-shop-toggle ${
              shopOpen ? 'active' : ''
            }`}
            onClick={onShopToggle}
            aria-expanded={shopOpen}
            aria-controls="mf-shop-mega-menu"
          >
            SHOP
            <i className="bi bi-chevron-down" aria-hidden="true" />
          </button>

          <ShopMegaMenu
            isOpen={shopOpen}
            onClose={onCloseMenu}
          />
        </div>

        <Link
          to="/shop"
          className="mf-nav-link"
          onClick={onCloseMenu}
        >
          BEST SELLERS
        </Link>

        <Link
          to="/shop"
          className="mf-nav-link"
          onClick={onCloseMenu}
        >
          OFFERS
        </Link>

      </div>
    </nav>
  )
}

export default MainNavigation