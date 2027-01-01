import { Link } from 'react-router-dom'

function ShopMegaMenu({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      id="mf-shop-mega-menu"
      className="mf-shop-mega-menu"
    >
      <div className="mf-mega-menu-inner">

        {/* Shop by Department */}
        <div className="mf-mega-menu-column">
          <h6 className="mf-mega-menu-heading">
            SHOP BY DEPARTMENT
          </h6>

          <Link to="/shop/men" onClick={onClose}>
            Men
          </Link>

          <Link to="/shop/women" onClick={onClose}>
            Women
          </Link>
        </div>

        {/* Shop by Category */}
        <div className="mf-mega-menu-column">
          <h6 className="mf-mega-menu-heading">
            SHOP BY CATEGORY
          </h6>

          <Link to="/shop/men/streetwear" onClick={onClose}>
            Streetwear
          </Link>

          <Link to="/shop/men/casual-wear" onClick={onClose}>
            Casual Wear
          </Link>

          <Link to="/shop/men/relaxed-wear" onClick={onClose}>
            Relaxed Wear
          </Link>

          <Link to="/shop/men/sportswear" onClick={onClose}>
            Sportswear
          </Link>

          <Link to="/shop/women/ethnic-wear" onClick={onClose}>
            Ethnic Wear
          </Link>

          <Link to="/shop/women/western-wear" onClick={onClose}>
            Western Wear
          </Link>

          <Link to="/shop/men/semi-formal-wear" onClick={onClose}>
            Semi-Formal Wear
          </Link>
        </div>

        {/* Discover */}
        <div className="mf-mega-menu-column">
          <h6 className="mf-mega-menu-heading">
            DISCOVER
          </h6>

          <Link to="/new-arrivals" onClick={onClose}>
            New Arrivals
          </Link>

          <Link to="/collections" onClick={onClose}>
            Collections
          </Link>

          <Link to="/shop" onClick={onClose}>
            Trending
          </Link>
        </div>

      </div>
    </div>
  )
}

export default ShopMegaMenu