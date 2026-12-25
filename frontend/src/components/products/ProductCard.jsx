import { Link } from 'react-router-dom'

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price))
}

const ProductCard = ({ product }) => {
  return (
    <div className="card h-100">
      <Link
        to={`/product/${product.slug}`}
        className="text-decoration-none text-dark"
      >
        {product.primary_image ? (
          <img
            src={product.primary_image}
            alt={product.name}
            className="card-img-top"
            style={{
              height: '280px',
              objectFit: 'cover',
            }}
          />
        ) : (
          <div
            className="bg-light d-flex align-items-center justify-content-center"
            style={{ height: '280px' }}
          >
            <span className="text-muted">No image available</span>
          </div>
        )}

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