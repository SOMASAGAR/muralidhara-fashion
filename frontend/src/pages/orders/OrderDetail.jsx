import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCustomerOrderDetail } from '../../api/orders'

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(Number(amount || 0))
}

const formatDate = (date) => {
  if (!date) return 'Not available'

  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getStatusClass = (status) => {
  const statusClasses = {
    PENDING: 'orders-status-pending',
    CONFIRMED: 'orders-status-confirmed',
    PROCESSING: 'orders-status-processing',
    SHIPPED: 'orders-status-shipped',
    DELIVERED: 'orders-status-delivered',
    CANCELLED: 'orders-status-cancelled',
  }

  return statusClasses[status] || ''
}

const getPaymentClass = (status) => {
  const paymentClasses = {
    PAID: 'orders-payment-paid',
    UNPAID: 'orders-payment-unpaid',
    FAILED: 'orders-payment-failed',
    REFUNDED: 'orders-payment-refunded',
  }

  return paymentClasses[status] || ''
}

function OrderDetail() {
  const { id } = useParams()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    const fetchOrder = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getCustomerOrderDetail(id)

        if (isMounted) {
          setOrder(data)
        }
      } catch (err) {
        if (isMounted) {
          if (err.response?.status === 404) {
            setError('Order not found or you do not have permission to view it.')
          } else {
            setError(
              err.response?.data?.detail ||
              'Unable to load order details. Please try again.'
            )
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchOrder()

    return () => {
      isMounted = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="order-detail-page">
        <div className="order-detail-message">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading order details...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="order-detail-page">
        <div className="order-detail-message">
          <h2>Order Details Unavailable</h2>
          <p>{error || 'The requested order could not be found.'}</p>
          <Link to="/orders" className="btn btn-dark">
            Back to My Orders
          </Link>
        </div>
      </div>
    )
  }

  const address = [
    order.address_line_1,
    order.address_line_2,
    order.city,
    order.state,
    order.postal_code,
    order.country,
  ].filter(Boolean)

  return (
    <main className="order-detail-page">
      <div className="order-detail-container">

        <Link to="/orders" className="order-detail-back">
          ← Back to My Orders
        </Link>

        <section className="order-detail-header">
          <div>
            <p className="order-detail-eyebrow">ORDER INFORMATION</p>
            <h1>Order Details</h1>
            <p className="order-detail-number">
              Order #{order.order_number}
            </p>
            <p className="order-detail-date">
              Placed on {formatDate(order.created_at)}
            </p>
          </div>

          <span
            className={`orders-status ${getStatusClass(order.order_status)}`}          >
            {order.order_status}
          </span>
        </section>

        <section className="order-detail-card">
          <h2>Payment Information</h2>

          <div className="order-detail-info-grid">
            <div>
              <span>Payment Method</span>
              <strong>{order.payment_method}</strong>
            </div>

            <div>
              <span>Payment Status</span>
              <strong
                className={`orders-payment ${getPaymentClass(order.payment_status)}`}
              >
                {order.payment_status}
              </strong>
            </div>
          </div>
        </section>

        <section className="order-detail-card">
          <h2>Purchased Products</h2>

          {order.items?.length > 0 ? (
            <div className="order-detail-items">
              {order.items.map((item) => (
                <article
                  className="order-detail-item"
                  key={item.id}
                >
                  <div className="order-detail-item-info">
                    <h3>{item.product_name}</h3>
                    <p>SKU: {item.sku}</p>
                    <p>Size: {item.size}</p>
                    <p>Colour: {item.colour}</p>
                    <p>Quantity: {item.quantity}</p>
                  </div>

                  <div className="order-detail-item-price">
                    <span>{formatCurrency(item.unit_price)} each</span>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p>No product information available.</p>
          )}
        </section>

        <section className="order-detail-card">
          <h2>Order Summary</h2>

          <div className="order-detail-summary-row">
            <span>Subtotal</span>
            <strong>{formatCurrency(order.subtotal)}</strong>
          </div>

          <div className="order-detail-summary-row">
            <span>Shipping Fee</span>
            <strong>{formatCurrency(order.shipping_fee)}</strong>
          </div>

          <div className="order-detail-summary-row">
            <span>GST</span>
            <strong>{formatCurrency(order.gst_amount)}</strong>
          </div>

          <div className="order-detail-summary-row">
            <span>Other Taxes</span>
            <strong>{formatCurrency(order.other_tax_amount)}</strong>
          </div>

          <div className="order-detail-summary-total">
            <span>Total Amount</span>
            <strong>{formatCurrency(order.total_amount)}</strong>
          </div>
        </section>

        <section className="order-detail-card">
          <h2>Delivery Address</h2>

          <address className="order-detail-address">
            {address.map((line, index) => (
              <span key={index}>
                {line}
                <br />
              </span>
            ))}
          </address>
        </section>

        <div className="order-detail-footer">
          <Link to="/orders" className="btn btn-dark">
            Back to My Orders
          </Link>
        </div>

      </div>
    </main>
  )
}

export default OrderDetail