import { useState } from 'react'
import { submitContactEnquiry } from '../../api/contact'
import './Contact.css'

const initialFormData = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const Contact = () => {
  const [formData, setFormData] = useState(initialFormData)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setFieldErrors((previous) => ({
      ...previous,
      [name]: '',
    }))

    setSuccessMessage('')
    setErrorMessage('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setLoading(true)
    setSuccessMessage('')
    setErrorMessage('')
    setFieldErrors({})

    try {
      const response = await submitContactEnquiry(formData)

      setSuccessMessage(
        response.message ||
        'Your enquiry has been submitted successfully.'
      )

      setFormData(initialFormData)
    } catch (error) {
      const responseData = error.response?.data

      if (responseData && typeof responseData === 'object') {
        const errors = {}

        Object.entries(responseData).forEach(([field, messages]) => {
          if (Array.isArray(messages)) {
            errors[field] = messages[0]
          }
        })

        setFieldErrors(errors)

        if (Object.keys(errors).length === 0) {
          setErrorMessage(
            responseData.detail ||
            responseData.message ||
            'Unable to submit your enquiry. Please try again.'
          )
        }
      } else {
        setErrorMessage(
          'Unable to connect to the server. Please try again later.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="contact-page">

      {/* Hero Section */}
      <section className="contact-hero">
        <div className="container">
          <span className="contact-eyebrow">
            WE ARE HERE TO HELP
          </span>

          <h1>Contact Us</h1>

          <div className="contact-hero-divider"></div>

          <p>
            Have a question or need assistance?
            We'd love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="contact-section">
        <div className="container">
          <div className="row g-5">

            {/* Contact Information */}
            <div className="col-lg-5">
              <div className="contact-info">
                <span className="contact-eyebrow">
                  GET IN TOUCH
                </span>

                <h2>Let's Start a Conversation</h2>

                <p className="contact-description">
                  Whether you have a question about our collections
                  or need assistance, send us a message using
                  the contact form.
                </p>

                <div className="contact-info-card">
                  <div className="contact-info-icon">
                    <i className="bi bi-envelope"></i>
                  </div>

                  <div>
                    <h3>Email Support</h3>
                    <p>
                      Send us your enquiry through the contact form.
                    </p>
                  </div>
                </div>

                <div className="contact-info-card">
                  <div className="contact-info-icon">
                    <i className="bi bi-telephone"></i>
                  </div>

                  <div>
                    <h3>Phone Support</h3>
                    <p>
                      Phone support information will be available soon.
                    </p>
                  </div>
                </div>

                <div className="contact-info-card">
                  <div className="contact-info-icon">
                    <i className="bi bi-whatsapp"></i>
                  </div>

                  <div>
                    <h3>WhatsApp</h3>
                    <p>
                      WhatsApp support information will be available soon.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Contact Form */}
            <div className="col-lg-7">
              <div className="contact-form-card">

                <h2>Send Us a Message</h2>

                <p className="contact-form-subtitle">
                  Fill in the details below and submit your enquiry.
                </p>

                {successMessage && (
                  <div className="alert alert-success" role="alert">
                    {successMessage}
                  </div>
                )}

                {errorMessage && (
                  <div className="alert alert-danger" role="alert">
                    {errorMessage}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row g-3">

                    <div className="col-md-6">
                      <label htmlFor="contact-name">
                        Full Name
                      </label>

                      <input
                        type="text"
                        id="contact-name"
                        name="name"
                        className="form-control"
                        placeholder="Enter your name"
                        value={formData.name}
                        onChange={handleChange}
                        maxLength={150}
                        required
                        disabled={loading}
                      />

                      {fieldErrors.name && (
                        <small className="text-danger">
                          {fieldErrors.name}
                        </small>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="contact-email">
                        Email Address
                      </label>

                      <input
                        type="email"
                        id="contact-email"
                        name="email"
                        className="form-control"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={loading}
                      />

                      {fieldErrors.email && (
                        <small className="text-danger">
                          {fieldErrors.email}
                        </small>
                      )}
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-subject">
                        Subject
                      </label>

                      <input
                        type="text"
                        id="contact-subject"
                        name="subject"
                        className="form-control"
                        placeholder="Enter subject"
                        value={formData.subject}
                        onChange={handleChange}
                        maxLength={200}
                        required
                        disabled={loading}
                      />

                      {fieldErrors.subject && (
                        <small className="text-danger">
                          {fieldErrors.subject}
                        </small>
                      )}
                    </div>

                    <div className="col-12">
                      <label htmlFor="contact-message">
                        Your Message
                      </label>

                      <textarea
                        id="contact-message"
                        name="message"
                        className="form-control"
                        rows="6"
                        placeholder="Write your message here..."
                        value={formData.message}
                        onChange={handleChange}
                        maxLength={2000}
                        required
                        disabled={loading}
                      />

                      {fieldErrors.message && (
                        <small className="text-danger">
                          {fieldErrors.message}
                        </small>
                      )}
                    </div>

                    <div className="col-12">
                      <button
                        type="submit"
                        className="contact-submit-button"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              aria-hidden="true"
                            ></span>
                            Sending...
                          </>
                        ) : (
                          <>
                            SEND MESSAGE
                            <i className="bi bi-arrow-right ms-2"></i>
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                </form>

              </div>
            </div>

          </div>
        </div>
      </section>

    </main>
  )
}

export default Contact