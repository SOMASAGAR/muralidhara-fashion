import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { getCategories, getProducts } from '../../api/catalog'
import ProductCard from '../../components/products/ProductCard'

const DepartmentShop = ({ departmentSlug, title }) => {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDepartmentData = async () => {
      try {
        setLoading(true)
        setError('')

        const [categoryData, productData] = await Promise.all([
          getCategories(departmentSlug),
          getProducts({ department: departmentSlug }),
        ])

        setCategories(categoryData)
        setProducts(productData)
      } catch (err) {
        console.error('Department data loading failed:', err)
        setError('Unable to load this collection. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchDepartmentData()
  }, [departmentSlug])

  return (
    <main className="department-shop-page">

      {/* Department Introduction */}
      <header className="department-shop-header">
        <div className="container">
          <span className="department-shop-eyebrow">
            MURALIDHARA FASHION
          </span>

          <h1>{title}</h1>

          <p>
            Explore our latest styles and discover your look.
          </p>
        </div>
      </header>

      <div className="container department-shop-content">

        {/* Categories */}
        <section className="department-category-section">
          <div className="department-section-heading">
            <h2>Shop by Category</h2>
          </div>

          {loading ? (
            <p>Loading categories...</p>
          ) : categories.length > 0 ? (
            <div className="department-category-list">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/shop/${category.department.slug}/${category.slug}`}
                  className="department-category-link"
                >
                  {category.name}
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="department-empty-message">
              Categories will be available soon.
            </p>
          )}
        </section>

        {/* Products */}
        <section className="department-products-section">

          <div className="department-products-heading">
            <h2>Explore Our Collection</h2>

            {!loading && (
              <span className="department-product-count">
                {products.length}{' '}
                {products.length === 1 ? 'product' : 'products'}
              </span>
            )}
          </div>

          {loading && <p>Loading products...</p>}

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="department-empty-state">
              <h3>No products available yet</h3>
              <p>
                We're working on bringing you new styles.
              </p>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="row g-4">
              {products.map((product) => (
                <div
                  className="col-12 col-sm-6 col-lg-4"
                  key={product.id}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}

        </section>
      </div>
    </main>
  )
}

export default DepartmentShop