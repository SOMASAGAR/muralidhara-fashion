import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './helpsupport.css'

const faqCategories = [
  {
    id: 'orders',
    title: 'Orders',
    icon: 'bi-bag-check',
    description: 'Ordering and order information',
    questions: [
      {
        question: 'How can I place an order?',
        answer:
          'Browse our collections, select a product, choose your size and add it to your cart. Proceed to checkout, enter your delivery details and place your order.',
      },
      {
        question: 'How can I check my order status?',
        answer:
          'Log in to your account and visit the My Orders section to view your order details and current status.',
      },
      {
        question: 'Can I cancel my order?',
        answer:
          'Order cancellation is not currently supported through the V1 customer interface. Contact our support team for assistance.',
      },
    ],
  },
  {
    id: 'shipping',
    title: 'Shipping & Delivery',
    icon: 'bi-truck',
    description: 'Delivery-related questions',
    questions: [
      {
        question: 'How can I track my order?',
        answer:
          'Log in to your account and visit your order history to check the latest available order status.',
      },
      {
        question: 'How long does delivery take?',
        answer:
          'Delivery timelines may vary depending on the delivery location. Contact our support team for assistance.',
      },
      {
        question: 'Can I change my delivery address after ordering?',
        answer:
          'Contact our support team as soon as possible. Address changes may not be possible once an order has been processed.',
      },
    ],
  },
  {
    id: 'payments',
    title: 'Payments',
    icon: 'bi-credit-card',
    description: 'Payment and COD information',
    questions: [
      {
        question: 'What payment methods are available?',
        answer:
          'Cash on Delivery (COD) is supported in the current V1 version.',
      },
      {
        question: 'Is Cash on Delivery available?',
        answer:
          'Yes. You can select Cash on Delivery during checkout.',
      },
      {
        question: 'Do I need to pay online to place an order?',
        answer:
          'No. You can place an order using the available Cash on Delivery option.',
      },
    ],
  },
  {
    id: 'returns',
    title: 'Returns & Exchanges',
    icon: 'bi-arrow-left-right',
    description: 'Return and exchange assistance',
    questions: [
      {
        question: "Can I return a product if the size doesn't fit?",
        answer:
          'For size-related concerns, please contact our support team. Return and refund processing is not currently implemented in this portfolio version.',
      },
      {
        question: 'Can I exchange a product for another size?',
        answer:
          'Please contact our support team to discuss your size-related concern. An automated exchange process is not currently available.',
      },
      {
        question: 'What should I do if I receive a damaged or incorrect product?',
        answer:
          'Contact our support team and provide your order details and relevant product photographs.',
      },
    ],
  },
  {
    id: 'products',
    title: 'Products & Sizing',
    icon: 'bi-tags',
    description: 'Product details and size guidance',
    questions: [
      {
        question: 'How do I choose the correct size?',
        answer:
          'Check the available size options on the product detail page before adding the product to your cart.',
      },
      {
        question: 'Can I see product details before purchasing?',
        answer:
          'Yes. Open a product to view its available information, pricing, sizes and other displayed details.',
      },
      {
        question: 'Are products available in different colours?',
        answer:
          'Available colour options depend on the individual product.',
      },
    ],
  },
  {
    id: 'account',
    title: 'My Account',
    icon: 'bi-person-circle',
    description: 'Login and account assistance',
    questions: [
      {
        question: 'How can I create an account?',
        answer:
          'Visit the registration page, enter the required information and complete the registration process.',
      },
      {
        question: 'How can I log in?',
        answer:
          'Open the Login page and enter your registered email address and password.',
      },
      {
        question: 'Where can I view my previous orders?',
        answer:
          'Log in and visit My Account to access your order history.',
      },
    ],
  },
]

const HelpSupport = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeQuestion, setActiveQuestion] = useState(null)
  const [pendingCategory, setPendingCategory] = useState(null)
  const categoryRequestRef = useRef(0)
  const faqResultsRef = useRef(null)

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    if (!query) return faqCategories

    return faqCategories
      .map((category) => ({
        ...category,
        questions: category.questions.filter(
          (item) =>
            item.question.toLowerCase().includes(query) ||
            item.answer.toLowerCase().includes(query)
        ),
      }))
      .filter((category) => category.questions.length > 0)
  }, [searchQuery])

   useEffect(() => {
  console.log('Search effect triggered:', searchQuery)

  if (!searchQuery.trim()) return

  const timer = window.setTimeout(() => {
    const faqSection = document.querySelector('.help-faq-section')

    console.log('FAQ section found:', !!faqSection)

    if (faqSection) {
      faqSection.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, 500)

  return () => window.clearTimeout(timer)
}, [searchQuery])


    useEffect(() => {
    if (!pendingCategory || searchQuery) return

    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(pendingCategory.id)

      if (section) {
        section.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }

      setPendingCategory(null)
    })

    return () => cancelAnimationFrame(frame)
  }, [pendingCategory, searchQuery])

  const handleCategoryClick = (categoryId) => {
    setActiveQuestion(null)
    setSearchQuery('')
    setPendingCategory({
      id: categoryId,
      request: ++categoryRequestRef.current,
    })
  }

  const toggleQuestion = (questionId) => {
    setActiveQuestion((previous) =>
      previous === questionId ? null : questionId
    )
  }

  return (
    <main className="help-page">

      {/* Hero Section */}
      <section className="help-hero">
        <div className="container">
          <span className="help-eyebrow">
            CUSTOMER ASSISTANCE
          </span>

          <h1>How Can We Help You?</h1>

          <div className="help-hero-divider"></div>

          <p>
            Find answers to common questions about shopping,
            products, orders and more.
          </p>

          <div className="help-search">
            <i className="bi bi-search"></i>

            <input
              type="search"
              placeholder="Search for help..."
              aria-label="Search frequently asked questions"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setActiveQuestion(null)
              }}
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Help Categories */}
      {!searchQuery && (
      <section className="help-categories-section">
        <div className="container">

          <div className="help-section-heading">
            <span className="help-eyebrow">
              FIND ANSWERS
            </span>
            <h2>Browse Help Topics</h2>
            <p>
              Choose a category to find the information you need.
            </p>
          </div>

          <div className="row g-4">
            {faqCategories.map((category) => (
              <div
                className="col-md-6 col-lg-4"
                key={category.id}
              >
                <button
                  type="button"
                  className="help-category-card"
                  onClick={() =>
                    handleCategoryClick(category.id)
                  }
                >
                  <span className="help-category-icon">
                    <i className={`bi ${category.icon}`}></i>
                  </span>

                  <span className="help-category-content">
                    <strong>{category.title}</strong>
                    <small>{category.description}</small>
                  </span>

                  <i className="bi bi-arrow-right help-category-arrow"></i>
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>
      )}

      {/* Frequently Asked Questions */}
      <section className="help-faq-section" ref={faqResultsRef}>
        <div className="container">

          <div className="help-section-heading">
            <span className="help-eyebrow">
              QUESTIONS & ANSWERS
            </span>

            <h2>Frequently Asked Questions</h2>

            <p>
              Everything you need to know about Muralidhara Fashion.
            </p>
          </div>

          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <section
                className="help-faq-category"
                id={category.id}
                key={category.id}
              >
                <div className="help-faq-category-heading">
                  <i className={`bi ${category.icon}`}></i>
                  <h3>{category.title}</h3>
                </div>

                <div className="help-accordion">
                  {category.questions.map((item, index) => {
                    const questionId = `${category.id}-${index}`
                    const isOpen = activeQuestion === questionId

                    return (
                      <div
                        className={`help-faq-item ${
                          isOpen ? 'active' : ''
                        }`}
                        key={questionId}
                      >
                        <button
                          type="button"
                          className="help-faq-question"
                          aria-expanded={isOpen}
                          onClick={() =>
                            toggleQuestion(questionId)
                          }
                        >
                          <span>{item.question}</span>

                          <i
                            className={`bi ${
                              isOpen
                                ? 'bi-dash-lg'
                                : 'bi-plus-lg'
                            }`}
                          ></i>
                        </button>

                        {isOpen && (
                          <div className="help-faq-answer">
                            <p>{item.answer}</p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            ))
          ) : (
            <div className="help-no-results">
              <i className="bi bi-search"></i>
              <h3>No matching questions found</h3>
              <p>
                Try another search term or contact our support team.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
              >
                CLEAR SEARCH
              </button>
            </div>
          )}

        </div>
      </section>

      {/* Contact Support */}
      <section className="help-contact-section">
        <div className="container">
          <div className="help-contact-card">
            <div>
              <span className="help-eyebrow">
                NEED MORE ASSISTANCE?
              </span>

              <h2>Still Need Help?</h2>

              <p>
                Can't find the answer you're looking for?
                Send us your enquiry.
              </p>
            </div>

            <Link
              to="/contact"
              className="help-contact-button"
            >
              CONTACT SUPPORT
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}

export default HelpSupport