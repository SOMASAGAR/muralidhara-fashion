import { Link } from 'react-router-dom'

import { useWishlist } from '../../context/useWishlist'

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price))
}

const Wishlist = () => {
  const {
    items,
    loading,
    error,
    removeItem,
  } = useWishlist()

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId)
    } catch {
      // Error is already managed by WishlistContext.
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div
          className="spinner-border"
          role="status"
          aria-label="Loading wishlist"
        />
        <p className="mt-3">Loading your wishlist...</p>
      </div>
    )
  }

  return (
    <section className="wishlist-page container py-5">

      {/* Page Heading */}
      <div className="wishlist-heading mb-4">
        <h1 className="mb-2">My Wishlist</h1>
        <p className="text-muted">
          Your favourite styles, all in one place.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Empty Wishlist */}
      {items.length === 0 ? (
        <div className="wishlist-empty text-center py-5">

          <i
            className="bi bi-heart display-1 text-muted"
            aria-hidden="true"
          />

          <h3 className="mt-4">
            Your wishlist is waiting
          </h3>

          <p className="text-muted">
            Save the styles you love and find them here later.
          </p>

          <Link
            to="/shop"
            className="btn btn-dark mt-3 px-4"
          >
            Explore Collections
          </Link>

        </div>
      ) : (
        <>
          {/* Wishlist Count */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <p className="text-muted mb-0">
              {items.length} saved{' '}
              {items.length === 1 ? 'item' : 'items'}
            </p>

            <Link
              to="/shop"
              className="text-dark text-decoration-none"
            >
              Continue Shopping
              <i className="bi bi-arrow-right ms-2" />
            </Link>
          </div>

          {/* Wishlist Products */}
          <div className="row g-4">
            {items.map((item) => {
              const product = item.product

              if (!product) return null

              return (
                <div
                  className="col-12 col-sm-6 col-lg-4 col-xl-3"
                  key={item.id}
                >
                  <div className="card h-100 wishlist-card">

                    {/* Product Image */}
                    <div className="wishlist-card-image position-relative">

                      <Link
                        to={`/product/${product.slug}`}
                        className="text-decoration-none"
                      >
                        {product.primary_image ? (
                          <img
                            src={product.primary_image}
                            alt={product.name}
                            loading="lazy"
                            className="card-img-top"
                          />
                        ) : (
                          <div className="product-image-fallback">
                            <i className="bi bi-image fs-1" />
                            <span>No image available</span>
                          </div>
                        )}
                      </Link>

                      {/* Remove Button */}
                      <button
                        type="button"
                        className="btn btn-light rounded-circle position-absolute top-0 end-0 m-2 shadow-sm"
                        onClick={() => handleRemove(item.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        title="Remove from wishlist"
                      >
                        <i className="bi bi-heart-fill text-danger" />
                      </button>

                    </div>

                    {/* Product Information */}
                    <div className="card-body d-flex flex-column">

                      <p className="text-muted small mb-1">
                        {product.brand}
                      </p>

                      <h5 className="card-title">
                        {product.name}
                      </h5>

                      <p className="fw-bold mb-3">
                        {formatPrice(product.base_price)}
                      </p>

                      <Link
                        to={`/product/${product.slug}`}
                        className="btn btn-outline-dark mt-auto"
                      >
                        View Product
                      </Link>

                    </div>

                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

    </section>
  )
}

export default Wishlist