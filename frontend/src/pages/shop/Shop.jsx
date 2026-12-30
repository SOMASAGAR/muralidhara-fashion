import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import {
  getDepartments,
  getCategories,
  getProducts,
} from '../../api/catalog'

import ProductCard from '../../components/products/ProductCard'

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const searchQuery = (searchParams.get('search') || '').trim()
  const requestedDepartment = searchParams.get('department')
  const isSearching = searchQuery.length > 0

  const [departments, setDepartments] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState(null)
  const [products, setProducts] = useState([])

  const [loading, setLoading] = useState(true)
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [productLoading, setProductLoading] = useState(false)

  const [error, setError] = useState('')
  const [productError, setProductError] = useState('')

  // Fetch departments
  useEffect(() => {
    let cancelled = false

    const fetchDepartments = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await getDepartments()

        if (cancelled) return

        setDepartments(data)

        if (data.length > 0) {
        const matchingDepartment = data.find(
         (department) => department.slug === requestedDepartment
       )

        setCategoryLoading(true)
        setSelectedDepartment(
          matchingDepartment ? matchingDepartment.slug : data[0].slug
        )
    } else {
       setSelectedDepartment(null)
    }
      } catch (err) {
        if (cancelled) return

        console.error('Department loading failed:', err)
        setError('Unable to load departments. Please try again.')
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    if (!isSearching) {
      fetchDepartments()
    }

    return () => {
      cancelled = true
    }
  }, [isSearching, requestedDepartment])


  // Fetch categories
  useEffect(() => {
    if (isSearching || !selectedDepartment) return

    let cancelled = false

    const fetchCategories = async () => {
      try {
        const data = await getCategories(selectedDepartment)

        if (!cancelled) {
          setCategories(data)
        }
      } catch (err) {
        if (cancelled) return

        console.error('Category loading failed:', err)
        setCategories([])
      } finally {
        if (!cancelled) {
          setCategoryLoading(false)
        }
      }
    }

    fetchCategories()

    return () => {
      cancelled = true
    }
  }, [selectedDepartment, isSearching])

  // Search products
  useEffect(() => {
    if (!isSearching) return

    let cancelled = false

    const searchProducts = async () => {
      setProductLoading(true)
      setProductError('')

      try {
        const data = await getProducts({
          search: searchQuery,
        })

        if (!cancelled) {
          setProducts(data)
        }
      } catch (err) {
        if (cancelled) return

        console.error('Product search failed:', err)
        setProductError(
          'Unable to search products. Please try again.',
        )
      } finally {
        if (!cancelled) {
          setProductLoading(false)
        }
      }
    }

    searchProducts()

    return () => {
      cancelled = true
    }
  }, [searchQuery, isSearching])

  // Change department
  const handleDepartmentChange = (slug) => {
    if (slug === selectedDepartment) return

    setCategoryLoading(true)
    setSelectedDepartment(slug)
  }

  // Retry department loading
  const retryDepartments = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getDepartments()

      setDepartments(data)

      if (data.length > 0) {
        setCategoryLoading(true)
        setSelectedDepartment(data[0].slug)
      }
    } catch (err) {
      console.error('Department loading failed:', err)
      setError('Unable to load departments. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Retry product search
  const retrySearch = () => {
    if (!searchQuery) return

    setSearchParams({
      search: searchQuery,
    })
  }

  // Clear search
  const clearSearch = () => {
    setSearchParams({})
  }

  return (
    <section className="container py-5">

      {/* Search Results */}
      {isSearching ? (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

            <div>
              <h1 className="mb-2">Search Results</h1>

              <p className="text-muted mb-0">
                Results for: <strong>{searchQuery}</strong>
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-dark"
              onClick={clearSearch}
            >
              Clear Search
            </button>

          </div>

          {productLoading && (
            <p>Searching products...</p>
          )}

          {productError && (
            <div className="alert alert-danger">
              <p className="mb-2">{productError}</p>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={retrySearch}
              >
                Try Again
              </button>
            </div>
          )}

          {!productLoading &&
            !productError &&
            products.length === 0 && (
              <div className="text-center py-5">

                <i className="bi bi-search fs-1 text-muted" />

                <h3 className="mt-3">
                  No products found
                </h3>

                <p className="text-muted">
                  We couldn't find products matching "{searchQuery}".
                </p>

                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={clearSearch}
                >
                  Browse All Collections
                </button>

              </div>
            )}

          {!productLoading &&
            !productError &&
            products.length > 0 && (
              <>
                <p className="text-muted mb-4">
                  {products.length} product(s) found
                </p>

                <div className="row g-4">
                  {products.map((product) => (
                    <div
                      className="col-12 col-sm-6 col-lg-4 col-xl-3"
                      key={product.id}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </>
            )}

        </>
      ) : (

        /* Normal Collection Browsing */
        <>
          <h1 className="mb-4">
            Shop Our Collections
          </h1>

          {loading && (
            <p>Loading departments...</p>
          )}

          {error && (
            <div className="alert alert-danger">

              <p className="mb-2">{error}</p>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={retryDepartments}
              >
                Try Again
              </button>

            </div>
          )}

          {!loading && !error && (
            <>
              <div className="d-flex flex-wrap gap-3 mb-4">

                {departments.map((department) => (
                  <button
                    key={department.id}
                    type="button"
                    className={`btn ${
                      selectedDepartment === department.slug
                        ? 'btn-dark'
                        : 'btn-outline-dark'
                    }`}
                    onClick={() =>
                      handleDepartmentChange(department.slug)
                    }
                  >
                    {department.name}
                  </button>
                ))}

              </div>

              <h2 className="mb-3">
                Categories
              </h2>

              {categoryLoading && (
                <p>Loading categories...</p>
              )}

              {!categoryLoading && categories.length === 0 && (
                <p>
                  No categories available for this department.
                </p>
              )}

              {!categoryLoading && categories.length > 0 && (
                <div className="row g-3">

                  {categories.map((category) => (
                    <div
                      className="col-12 col-md-4"
                      key={category.id}
                    >
                      <div className="card h-100">

                        <div className="card-body">

                          <h3 className="card-title">
                            {category.name}
                          </h3>

                          <p className="card-text">
                            {category.description}
                          </p>

                          <Link
                            to={`/shop/${category.department.slug}/${category.slug}`}
                            className="btn btn-outline-dark"
                          >
                            Explore Category
                          </Link>

                        </div>

                      </div>
                    </div>
                  ))}

                </div>
              )}
            </>
          )}
        </>
      )}

    </section>
  )
}

export default Shop