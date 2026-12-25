import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getProducts } from '../../api/catalog'
import ProductCard from '../../components/products/ProductCard'

const CategoryProducts = () => {
  const { department, category } = useParams()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getProducts({
          department,
          category,
        })

        setProducts(data)
      } catch (err) {
        console.error('Product loading failed:', err)
        setError('Unable to load products. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [department, category])

  return (
    <section className="container py-5">
      <h1 className="mb-4">
        {category.replaceAll('-', ' ')}
      </h1>

      {loading && <p>Loading products...</p>}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p>No products available in this category.</p>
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
  )
}

export default CategoryProducts