import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCustomerOrders } from '../../api/orders'

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount))
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const getStatusClass = (status) => {
  const statusClasses = {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled',
  }

  return statusClasses[status] || 'default'
}

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getCustomerOrders()
        setOrders(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          'Unable to load your orders. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [])

  if (loading) {
    return (
      <div className="container py-5 text-center orders-loading">
        <div className="spinner-border text-dark" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading your orders...</p>
      </div>
    )
  }

  return (
    <main className="container py-5 orders-page">

      <header className="orders-header mb-4">
        <span className="text-uppercase text-muted small">
          Customer Account
        </span>

        <h1 className="mt-2">My Orders</h1>

        <p className="text-muted">
          View and track your purchases from Muralidhara Fashion.
        </p>
      </header>

      <nav className="orders-navigation mb-4">
        <Link to="/account" className="btn btn-outline-dark me-2">
          My Profile
        </Link>

        <Link to="/orders" className="btn btn-dark">
          My Orders
        </Link>
      </nav>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!error && orders.length === 0 && (
        <section className="orders-empty text-center">
          <h3>No Orders Yet</h3>

          <p className="text-muted mt-2">
            You haven't placed any orders yet.
            Your purchases will appear here.
          </p>

          <Link to="/shop" className="btn btn-dark mt-4 px-4">
            Explore Collection
          </Link>
        </section>
      )}

      {orders.length > 0 && (
        <section className="orders-list">

          <div className="orders-list-heading mb-3">
            <h3>Your Purchase History</h3>
            <span>{orders.length} Orders</span>
          </div>

          {orders.map((order) => (
            <article className="orders-card" key={order.id}>

              <div className="orders-card-header">

                <div>
                  <span className="orders-label">Order Number</span>
                  <h4>{order.order_number}</h4>
                </div>

                <span
                  className={`orders-status orders-status-${getStatusClass(
                    order.order_status
                  )}`}
                >
                  {order.order_status}
                </span>

              </div>

              <div className="orders-card-details">

                <div>
                  <span className="orders-label">Order Date</span>
                  <p>{formatDate(order.created_at)}</p>
                </div>

                <div>
                  <span className="orders-label">Items</span>
                  <p>
                    {order.items_count}{' '}
                    {order.items_count === 1 ? 'Item' : 'Items'}
                  </p>
                </div>

                <div>
                  <span className="orders-label">Payment</span>
                  <p>
                    {order.payment_method} · {order.payment_status}
                  </p>
                </div>

                <div>
                  <span className="orders-label">Order Total</span>
                  <p className="orders-total">
                    {formatCurrency(order.total_amount)}
                  </p>
                </div>

              </div>

              <div className="orders-card-footer">

                <span
                  className={`orders-payment orders-payment-${order.payment_status?.toLowerCase()}`}
                >
                  Payment: {order.payment_status}
                </span>

                <Link
                  to={`/orders/${order.id}`}
                  className="btn btn-outline-dark orders-detail-button"
                >
                  View Details
                </Link>

              </div>

            </article>
          ))}

        </section>
      )}

    </main>
  )
}

export default Orders