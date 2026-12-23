import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { getCSRFToken, registerUser } from '../../api/auth'

const Register = () => {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: '',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setErrors({})
    setGeneralError('')
    setLoading(true)

    try {
      await getCSRFToken()

      await registerUser(formData)

      navigate('/login', {
        state: {
          registrationSuccess: true,
        },
      })
    } catch (error) {
      const responseData = error.response?.data

      if (responseData && typeof responseData === 'object') {
        setErrors(responseData)
      } else {
        setGeneralError(
          'Something went wrong. Please try again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card shadow-sm border-0 p-4 register-card">

      <div className="row justify-content-center">

        <div className="col-12 col-md-10 col-lg-8 col-xl-6 register-wrapper">

          <div className="card shadow-sm border-0 p-4">

            <div className="text-center mb-4">

              <h2>Create Your Account</h2>

              <p className="text-muted">
                Join Muralidhara Fashion.
                Wake Up Your Confidence.
              </p>

            </div>

            {generalError && (
              <div className="alert alert-danger">
                {generalError}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* First Name */}
              <div className="mb-3">

                <label className="form-label">
                  First Name
                </label>

                <input
                  type="text"
                  name="first_name"
                  className="form-control"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />

                {errors.first_name && (
                  <small className="text-danger">
                    {errors.first_name.join(' ')}
                  </small>
                )}

              </div>

              {/* Last Name */}
              <div className="mb-3">

                <label className="form-label">
                  Last Name
                </label>

                <input
                  type="text"
                  name="last_name"
                  className="form-control"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />

                {errors.last_name && (
                  <small className="text-danger">
                    {errors.last_name.join(' ')}
                  </small>
                )}

              </div>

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
                  required
                />

                {errors.email && (
                  <small className="text-danger">
                    {errors.email.join(' ')}
                  </small>
                )}

              </div>

              {/* Password */}
              <div className="mb-3">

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
                    required
                  />

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i
                      className={
                        showPassword
                          ? 'bi bi-eye-slash'
                          : 'bi bi-eye'
                      }
                    />
                  </button>

                </div>

                {errors.password && (
                  <small className="text-danger d-block">
                    {Array.isArray(errors.password)
                      ? errors.password.join(' ')
                      : errors.password}
                  </small>
                )}

              </div>

              {/* Confirm Password */}
              <div className="mb-4">

                <label className="form-label">
                  Confirm Password
                </label>

                <div className="input-group">

                  <input
                    type={
                      showConfirmPassword ? 'text' : 'password'
                    }
                    name="confirm_password"
                    className="form-control"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    <i
                      className={
                        showConfirmPassword
                          ? 'bi bi-eye-slash'
                          : 'bi bi-eye'
                      }
                    />
                  </button>

                </div>

                {errors.confirm_password && (
                  <small className="text-danger d-block">
                    {errors.confirm_password.join(' ')}
                  </small>
                )}

              </div>

              {/* Submit */}
              <button
                type="submit"
                className="btn btn-dark w-100 py-2"
                disabled={loading}
              >
                {loading
                  ? 'Creating Account...'
                  : 'Create Account'}
              </button>

            </form>

            <div className="text-center mt-4">

              <p>
                Already have an account?{' '}
                <Link to="/login">
                  Sign In
                </Link>
              </p>

            </div>

          </div>

        </div>

      </div>

    </section>
  )
}

export default Register