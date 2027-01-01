import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCollections } from '../../api/catalog'

const Collections = () => {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCollections = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getCollections()
        setCollections(data)
      } catch (err) {
        console.error('Collection loading failed:', err)
        setError('Unable to load collections. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchCollections()
  }, [])

  return (
    <section className="collections-page">
      <div className="container py-5">

        <div className="text-center mb-5">
          <p className="collections-eyebrow">
            DISCOVER YOUR STYLE
          </p>

          <h1 className="collections-title">
            Our Collections
          </h1>

          <p className="collections-subtitle">
            Explore thoughtfully curated fashion collections.
          </p>
        </div>

        {loading && (
          <p className="text-center">
            Loading collections...
          </p>
        )}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {!loading && !error && collections.length === 0 && (
          <div className="text-center py-5">
            <h3>No collections available</h3>
            <p>Please check back later.</p>
          </div>
        )}

        {!loading && !error && collections.length > 0 && (
          <div className="row g-4">

            {collections.map((collection) => (
              <div
                className="col-12 col-md-6 col-lg-4"
                key={collection.id}
              >
                <Link
                  to={`/collections/${collection.slug}`}
                  className="collection-card-link"
                >
                  <article className="collection-card">

                    {collection.cover_image ? (
                      <img
                        src={collection.cover_image}
                        alt={collection.name}
                        className="collection-card-image"
                      />
                    ) : (
                      <div className="collection-card-placeholder">
                        <span>MF</span>
                      </div>
                    )}

                    <div className="collection-card-content">
                      <h2>{collection.name}</h2>

                      {collection.description && (
                        <p>{collection.description}</p>
                      )}

                      <span className="collection-card-action">
                        EXPLORE COLLECTION →
                      </span>
                    </div>

                  </article>
                </Link>
              </div>
            ))}

          </div>
        )}

      </div>
    </section>
  )
}

export default Collections