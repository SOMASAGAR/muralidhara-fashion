import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getDepartments,
  getCategories,
} from '../../api/catalog'

const Shop = () => {
  const [departments, setDepartments] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState(null)

  const [loading, setLoading] = useState(true)
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [error, setError] = useState('')

  // Fetch departments
  useEffect(() => {
    let cancelled = false

    getDepartments()
      .then((data) => {
        if (cancelled) return

        setDepartments(data)

        if (data.length > 0) {
          setCategoryLoading(true)
          setSelectedDepartment(data[0].slug)
        }
      })
      .catch((err) => {
        if (cancelled) return

        console.error('Department loading failed:', err)
        setError('Unable to load departments. Please try again.')
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Fetch categories when department changes
  useEffect(() => {
    if (!selectedDepartment) return

    let cancelled = false

    getCategories(selectedDepartment)
      .then((data) => {
        if (!cancelled) {
          setCategories(data)
        }
      })
      .catch((err) => {
        if (cancelled) return

        console.error('Category loading failed:', err)
        setCategories([])
      })
      .finally(() => {
        if (!cancelled) {
          setCategoryLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [selectedDepartment])

  const handleDepartmentChange = (slug) => {
    setCategoryLoading(true)
    setSelectedDepartment(slug)
  }

  const retryDepartments = () => {
    setLoading(true)
    setError('')

    getDepartments()
      .then((data) => {
        setDepartments(data)

        if (data.length > 0) {
          setCategoryLoading(true)
          setSelectedDepartment(data[0].slug)
        }
      })
      .catch((err) => {
        console.error('Department loading failed:', err)
        setError('Unable to load departments. Please try again.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <section className="container py-5">
      <h1 className="mb-4">Shop Our Collections</h1>

      {loading && <p>Loading departments...</p>}

      {error && (
        <div className="alert alert-danger">
          <p className="mb-2">{error}</p>

          <button
            className="btn btn-outline-danger btn-sm"
            onClick={retryDepartments}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="d-flex gap-3 mb-4">
            {departments.map((department) => (
              <button
                key={department.id}
                className={`btn ${
                  selectedDepartment === department.slug
                    ? 'btn-dark'
                    : 'btn-outline-dark'
                }`}
                onClick={() => handleDepartmentChange(department.slug)}
              >
                {department.name}
              </button>
            ))}
          </div>

          <h2 className="mb-3">Categories</h2>

          {categoryLoading && <p>Loading categories...</p>}

          {!categoryLoading && categories.length === 0 && (
            <p>No categories available for this department.</p>
          )}

          {!categoryLoading && categories.length > 0 && (
            <div className="row g-3">
              {categories.map((category) => (
                <div className="col-12 col-md-4" key={category.id}>
                  <div className="card h-100">
                    <div className="card-body">
                      <h3 className="card-title">{category.name}</h3>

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
    </section>
  )
}

export default Shop