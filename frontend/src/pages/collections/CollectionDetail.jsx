import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCollectionDetail } from '../../api/catalog'
import ProductCard from '../../components/products/ProductCard'

const CollectionDetail = () => {
  const { slug } = useParams()

  const [collection, setCollection] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCollection = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getCollectionDetail(slug)
        setCollection(data)
      } catch (err) {
        console.error('Collection loading failed:', err)
        setError('Unable to load this collection. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchCollection()
  }, [slug])

  if (loading) {
    return (
      <section className="container py-5 text-center">
        Loading collection...
      </section>
    )
  }

  if (error) {
    return (
      <section className="container py-5">
        <div className="alert alert-danger">{error}</div>

        <Link to="/collections">
          ← Back to Collections
        </Link>
      </section>
    )
  }

  if (!collection) return null

  return (
    <section className="collection-detail-page">

      <div className="container py-5">

        <Link
          to="/collections"
          className="collection-back-link"
        >
          ← All Collections
        </Link>

        <div className="collection-detail-header text-center mb-5">

          <p className="collections-eyebrow">
            CURATED FOR YOUR STYLE
          </p>

          <h1 className="collections-title">
            {collection.name}
          </h1>

          {collection.description && (
            <p className="collections-subtitle">
              {collection.description}
            </p>
          )}

        </div>

        {collection.cover_image && (
          <div className="collection-detail-cover mb-5">
            <img
              src={collection.cover_image}
              alt={collection.name}
            />
          </div>
        )}

        <div className="mb-4">
          <h2 className="collection-products-title">
            Explore the Collection
          </h2>

          <p>
            {collection.products.length}{' '}
            {collection.products.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {collection.products.length === 0 ? (
          <div className="text-center py-5">
            <h3>Products coming soon</h3>
            <p>This collection is being updated.</p>
          </div>
        ) : (
          <div className="row g-4">

            {collection.products.map((product) => (
              <div
                className="col-12 col-sm-6 col-lg-4"
                key={product.id}
              >
                <ProductCard product={product} />
              </div>
            ))}

          </div>
        )}

      </div>

    </section>
  )
}

export default CollectionDetail