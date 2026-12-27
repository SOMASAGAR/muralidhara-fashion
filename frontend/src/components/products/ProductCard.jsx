import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../context/useAuth'
import { useWishlist } from '../../context/useWishlist'

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price))
}

const ProductCard = ({ product }) => {
  const [imageError, setImageError] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [actionError, setActionError] = useState('')

  const navigate = useNavigate()

  const { isAuthenticated } = useAuth()

  const {
    items,
    addItem,
    removeItem,
    isInWishlist,
  } = useWishlist()

  const imageUrl = product.primary_image
  const saved = isInWishlist(product.id)

  const handleWishlistToggle = async (event) => {
    event.preventDefault()
    event.stopPropagation()

    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (actionLoading) return

    setActionLoading(true)
    setActionError('')

    try {
      if (saved) {
        const wishlistItem = items.find(
          (item) => item.product?.id === product.id
        )

        if (wishlistItem) {
          await removeItem(wishlistItem.id)
        }
      } else {
        await addItem(product.id)
      }
    } catch (error) {
      setActionError(
        error.message || 'Unable to update wishlist.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="card h-100 product-card">

      {/* Product Image */}
      <div className="product-card-image position-relative">

        <Link
          to={`/product/${product.slug}`}
          className="text-decoration-none text-dark"
        >

          {imageUrl && !imageError ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="card-img-top"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="product-image-fallback">
              <i className="bi bi-image fs-1" />
              <span>No image available</span>
            </div>
          )}

        </Link>

        {/* Wishlist Button */}
        <button
          type="button"
          className="btn btn-light rounded-circle position-absolute top-0 end-0 m-2 shadow-sm"
          onClick={handleWishlistToggle}
          disabled={actionLoading}
          aria-label={
            saved ? 'Remove from wishlist' : 'Add to wishlist'
          }
          aria-pressed={saved}
          title={
            saved ? 'Remove from wishlist' : 'Add to wishlist'
          }
          style={{
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
          }}
        >
          {actionLoading ? (
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
          ) : (
            <i
              className={`bi ${
                saved ? 'bi-heart-fill text-danger' : 'bi-heart'
              } fs-5`}
            />
          )}
        </button>

      </div>

      {/* Product Information */}
      <Link
        to={`/product/${product.slug}`}
        className="text-decoration-none text-dark"
      >
        <div className="card-body">

          <p className="text-muted small mb-1">
            {product.brand}
          </p>

          <h5 className="card-title">
            {product.name}
          </h5>

          <p className="fw-bold mb-0">
            {formatPrice(product.base_price)}
          </p>

        </div>
      </Link>

      {actionError && (
        <div
          className="text-danger small px-3 pb-2"
          role="alert"
        >
          {actionError}
        </div>
      )}

    </div>
  )
}

export default ProductCard