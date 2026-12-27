import { useState } from 'react'

const initialFormData = {
  customer_name: '',
  email: '',
  phone: '',
  shipping_address: {
    address_line_1: '',
    address_line_2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  },
}

const ShippingAddressForm = ({
  onSubmit,
  submitting = false,
  serverErrors = {},
}) => {
  const [formData, setFormData] = useState(initialFormData)

  const handleCustomerChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleAddressChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      shipping_address: {
        ...previous.shipping_address,
        [name]: value,
      },
    }))
  }

  const getError = (field) => {
    const error = serverErrors[field]

    return Array.isArray(error) ? error[0] : error
  }

  const getAddressError = (field) => {
    const error = serverErrors.shipping_address?.[field]

    return Array.isArray(error) ? error[0] : error
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    onSubmit({
      ...formData,
      customer_name: formData.customer_name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      shipping_address: {
        ...formData.shipping_address,
        address_line_1:
          formData.shipping_address.address_line_1.trim(),
        address_line_2:
          formData.shipping_address.address_line_2.trim(),
        city: formData.shipping_address.city.trim(),
        state: formData.shipping_address.state.trim(),
        postal_code:
          formData.shipping_address.postal_code.trim(),
        country: 'India',
      },
      payment_method: 'COD',
    })
  }

  return (
    <form id="checkout-form" onSubmit={handleSubmit}>

      {/* Customer Information */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">

          <h5 className="fw-bold mb-4">
            Customer Information
          </h5>

          <div className="mb-3">
            <label htmlFor="customer_name" className="form-label">
              Full Name *
            </label>

            <input
              type="text"
              id="customer_name"
              name="customer_name"
              className="form-control"
              value={formData.customer_name}
              onChange={handleCustomerChange}
              required
              maxLength={150}
              disabled={submitting}
            />

            {getError('customer_name') && (
              <div className="text-danger small mt-1">
                {getError('customer_name')}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email Address *
            </label>

            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleCustomerChange}
              required
              maxLength={254}
              disabled={submitting}
            />

            {getError('email') && (
              <div className="text-danger small mt-1">
                {getError('email')}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="phone" className="form-label">
              Mobile Number *
            </label>

            <input
              type="tel"
              id="phone"
              name="phone"
              className="form-control"
              value={formData.phone}
              onChange={handleCustomerChange}
              placeholder="10-digit mobile number"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              required
              disabled={submitting}
            />

            <small className="text-muted">
              Enter a valid 10-digit Indian mobile number.
            </small>

            {getError('phone') && (
              <div className="text-danger small mt-1">
                {getError('phone')}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Delivery Address */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">

          <h5 className="fw-bold mb-4">
            Delivery Address
          </h5>

          <div className="mb-3">
            <label
              htmlFor="address_line_1"
              className="form-label"
            >
              Address Line 1 *
            </label>

            <input
              type="text"
              id="address_line_1"
              name="address_line_1"
              className="form-control"
              value={formData.shipping_address.address_line_1}
              onChange={handleAddressChange}
              required
              maxLength={255}
              disabled={submitting}
            />

            {getAddressError('address_line_1') && (
              <div className="text-danger small mt-1">
                {getAddressError('address_line_1')}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label
              htmlFor="address_line_2"
              className="form-label"
            >
              Address Line 2
            </label>

            <input
              type="text"
              id="address_line_2"
              name="address_line_2"
              className="form-control"
              value={formData.shipping_address.address_line_2}
              onChange={handleAddressChange}
              maxLength={255}
              disabled={submitting}
            />
          </div>

          <div className="row">

            <div className="col-md-6 mb-3">
              <label htmlFor="city" className="form-label">
                City *
              </label>

              <input
                type="text"
                id="city"
                name="city"
                className="form-control"
                value={formData.shipping_address.city}
                onChange={handleAddressChange}
                required
                maxLength={100}
                disabled={submitting}
              />

              {getAddressError('city') && (
                <div className="text-danger small mt-1">
                  {getAddressError('city')}
                </div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <label htmlFor="state" className="form-label">
                State *
              </label>

              <input
                type="text"
                id="state"
                name="state"
                className="form-control"
                value={formData.shipping_address.state}
                onChange={handleAddressChange}
                required
                maxLength={100}
                disabled={submitting}
              />

              {getAddressError('state') && (
                <div className="text-danger small mt-1">
                  {getAddressError('state')}
                </div>
              )}
            </div>

          </div>

          <div className="row">

            <div className="col-md-6 mb-3">
              <label
                htmlFor="postal_code"
                className="form-label"
              >
                PIN Code *
              </label>

              <input
                type="text"
                id="postal_code"
                name="postal_code"
                className="form-control"
                value={formData.shipping_address.postal_code}
                onChange={handleAddressChange}
                placeholder="6-digit PIN code"
                pattern="[1-9][0-9]{5}"
                maxLength={6}
                required
                disabled={submitting}
              />

              {getAddressError('postal_code') && (
                <div className="text-danger small mt-1">
                  {getAddressError('postal_code')}
                </div>
              )}
            </div>

            <div className="col-md-6 mb-3">
              <label htmlFor="country" className="form-label">
                Country
              </label>

              <input
                type="text"
                id="country"
                className="form-control"
                value="India"
                readOnly
              />
            </div>

          </div>

        </div>
      </div>

    </form>
  )
}

export default ShippingAddressForm