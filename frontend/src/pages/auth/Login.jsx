import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const { login } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      await login(formData)

      const redirectPath = location.state?.from?.pathname || '/'

      navigate(redirectPath, { replace: true })

    } catch (error) {
      const responseData = error.response?.data

      setError(
        responseData?.detail ||
        responseData?.non_field_errors?.[0] ||
        'Invalid email or password. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="container py-5 login-page">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6 col-xl-5 login-wrapper">

          <div className="card shadow-sm border-0 p-4 login-card">

            <div className="text-center mb-4">
              <h2>Welcome Back</h2>

              <p className="text-muted">
                Sign in to continue your Muralidhara Fashion journey.
              </p>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* Email */}
              <div className="mb-3">
                <label className="form-label">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Password */}
              <div className="mb-4">
                <label className="form-label">
                  Password
                </label>

                <div className="input-group">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className="form-control"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    <i
                      className={
                        showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'
                      }
                    />
                  </button>
                </div>
              </div>

              {/* Sign In */}
              <button
                type="submit"
                className="btn btn-dark w-100 py-2"
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>

            </form>

            <div className="text-center mt-4">
              <p>
                Don't have an account?{' '}
                <Link to="/register">Create Account</Link>
              </p>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}

export default Login