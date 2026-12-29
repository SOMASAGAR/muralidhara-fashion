import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AuthContext from '../../context/authContext'

import {
  getCustomerProfile,
  updateCustomerProfile,
  changeCustomerPassword,
} from '../../api/profile'

import { useContext } from 'react'

const initialProfile = {
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  address_line_1: '',
  address_line_2: '',
  city: '',
  state: '',
  postal_code: '',
  country: 'India',
}

const Account = () => {
  const { user } = useContext(AuthContext)

  const [profile, setProfile] = useState(initialProfile)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
  })

  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true)
        const data = await getCustomerProfile()
        setProfile({ ...initialProfile, ...data })
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load your account information.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleProfileChange = (event) => {
    const { name, value } = event.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleProfileSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setSuccess('')
    setProfileSaved(false)
    setSaving(true)

    try {
      const updatedProfile = await updateCustomerProfile(profile)

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }))

      setSuccess('Your profile has been updated successfully.')
      setProfileSaved(true)

      window.setTimeout(() => {
        setProfileSaved(false)
     }, 2000)

    } catch (err) {
      const responseData = err.response?.data

      if (responseData && typeof responseData === 'object') {
        const messages = Object.entries(responseData)
          .map(([field, messages]) => {
            const detail = Array.isArray(messages)
              ? messages.join(' ')
              : messages

            return `${field}: ${detail}`
          })

        setError(messages.join(' | '))
      } else {
        setError('Unable to update your profile. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = (event) => {
    const { name, value } = event.target

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()

    setPasswordError('')
    setPasswordSuccess('')
    setPasswordSaving(true)

    try {
      const response = await changeCustomerPassword(passwordData)

      setPasswordSuccess(
        response.detail || 'Password changed successfully.'
      )

      setPasswordData({
        current_password: '',
        new_password: '',
      })
    } catch (err) {
      const responseData = err.response?.data

      if (responseData && typeof responseData === 'object') {
        const messages = Object.values(responseData)
          .flat()
          .join(' ')

        setPasswordError(messages)
      } else {
        setPasswordError('Unable to change your password.')
      }
    } finally {
      setPasswordSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading your account...</p>
      </div>
    )
  }

  return (
    <main className="container py-5 account-page">

      <div className="account-header mb-4">
        <span className="text-uppercase text-muted small">
          Customer Account
        </span>

        <h1 className="mt-2">My Account</h1>

        <p className="text-muted">
          Manage your personal information and account security.
        </p>
      </div>

      <div className="account-navigation mb-4">
        <Link to="/account" className="btn btn-dark me-2">
          My Profile
        </Link>

        <Link to="/orders" className="btn btn-outline-dark">
          My Orders
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success" role="alert">
          {success}
        </div>
      )}

      <section className="account-section mb-5">
        <div className="account-section-header">
          <h3>Personal Information</h3>
          <p>Update your personal and contact information.</p>
        </div>

        <form onSubmit={handleProfileSubmit}>

          <div className="row g-3">

            <div className="col-md-6">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="first_name"
                className="form-control"
                value={profile.first_name}
                onChange={handleProfileChange}
                maxLength={150}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="last_name"
                className="form-control"
                value={profile.last_name}
                onChange={handleProfileChange}
                maxLength={150}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={profile.email || user?.email || ''}
                readOnly
              />
              <small className="text-muted">
                Email address cannot be changed here.
              </small>
            </div>

            <div className="col-md-6">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone_number"
                className="form-control"
                value={profile.phone_number}
                onChange={handleProfileChange}
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                placeholder="10-digit mobile number"
              />
            </div>

          </div>

          <hr className="my-4" />

          <div className="account-section-header">
            <h3>Default Shipping Address</h3>
            <p>Save your preferred delivery address.</p>
          </div>

          <div className="row g-3">

            <div className="col-12">
              <label className="form-label">Address Line 1</label>
              <input
                type="text"
                name="address_line_1"
                className="form-control"
                value={profile.address_line_1}
                onChange={handleProfileChange}
                maxLength={255}
              />
            </div>

            <div className="col-12">
              <label className="form-label">Address Line 2</label>
              <input
                type="text"
                name="address_line_2"
                className="form-control"
                value={profile.address_line_2}
                onChange={handleProfileChange}
                maxLength={255}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">City</label>
              <input
                type="text"
                name="city"
                className="form-control"
                value={profile.city}
                onChange={handleProfileChange}
                maxLength={100}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">State</label>
              <input
                type="text"
                name="state"
                className="form-control"
                value={profile.state}
                onChange={handleProfileChange}
                maxLength={100}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">PIN Code</label>
              <input
                type="text"
                name="postal_code"
                className="form-control"
                value={profile.postal_code}
                onChange={handleProfileChange}
                maxLength={6}
                pattern="[1-9][0-9]{5}"
                placeholder="6-digit PIN code"
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Country</label>
              <input
                type="text"
                className="form-control"
                value="India"
                readOnly
              />
            </div>

          </div>

          <div className="mt-4">
            <button
              type="submit"
              className="btn btn-dark px-4"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : profileSaved
                  ? 'Changes Saved ✓'
                  : 'Save Changes'}
            </button>
          </div>

        </form>
      </section>

      <section className="account-section">
        <div className="account-section-header">
          <h3>Change Password</h3>
          <p>Keep your account secure with a strong password.</p>
        </div>

        {passwordError && (
          <div className="alert alert-danger" role="alert">
            {passwordError}
          </div>
        )}

        {passwordSuccess && (
          <div className="alert alert-success" role="alert">
            {passwordSuccess}
          </div>
        )}

        <form onSubmit={handlePasswordSubmit}>

          <div className="row g-3">

            <div className="col-md-6">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                name="current_password"
                className="form-control"
                value={passwordData.current_password}
                onChange={handlePasswordChange}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">New Password</label>
              <input
                type="password"
                name="new_password"
                className="form-control"
                value={passwordData.new_password}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                required
              />
            </div>

          </div>

          <div className="mt-4">
            <button
              type="submit"
              className="btn btn-outline-dark px-4"
              disabled={passwordSaving}
            >
              {passwordSaving ? 'Updating...' : 'Update Password'}
            </button>
          </div>

        </form>
      </section>

    </main>
  )
}

export default Account