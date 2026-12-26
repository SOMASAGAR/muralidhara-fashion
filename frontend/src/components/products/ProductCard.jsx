import { useState } from 'react'
import { Link } from 'react-router-dom'

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price))
}

const ProductCard = ({ product }) => {
  const [imageError, setImageError] = useState(false)

  const imageUrl = product.primary_image

  return (
    <div className="card h-100 product-card">

      <Link
        to={`/product/${product.slug}`}
        className="text-decoration-none text-dark"
      >

        {/* Product Image */}
        <div className="product-card-image">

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

        </div>

        {/* Product Information */}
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

    </div>
  )
}

export default ProductCard