import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminOrders } from '../../api/orders'

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)
}

const formatDate = (date) => {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatStatus = (status) => {
  if (!status) return 'Unknown'

  return status.charAt(0) + status.slice(1).toLowerCase()
}

const getStatusClass = (status) => {
  return `admin-status-badge ${status?.toLowerCase() || 'unknown'}`
}

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [orderStatus, setOrderStatus] = useState('ALL')
  const [paymentStatus, setPaymentStatus] = useState('ALL')

  const fetchOrders = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminOrders()

      if (!Array.isArray(data)) {
        throw new Error('Unexpected response received from the orders API.')
      }

      setOrders(data)
    } catch (err) {
      console.error('Admin orders loading failed:', err)

      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'Unable to load orders. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return orders.filter((order) => {
      const matchesSearch =
        !normalizedSearch ||
        String(order.order_number || '').toLowerCase().includes(normalizedSearch) ||
        String(order.customer_name || '').toLowerCase().includes(normalizedSearch) ||
        String(order.email || '').toLowerCase().includes(normalizedSearch)

      const matchesOrderStatus =
        orderStatus === 'ALL' || order.order_status === orderStatus

      const matchesPaymentStatus =
        paymentStatus === 'ALL' || order.payment_status === paymentStatus

      return matchesSearch && matchesOrderStatus && matchesPaymentStatus
    })
  }, [orders, search, orderStatus, paymentStatus])

  const summary = useMemo(() => {
    return {
      totalOrders: orders.length,

      totalValue: orders.reduce(
        (total, order) => total + (Number(order.total_amount) || 0),
        0,
      ),

      pendingOrders: orders.filter(
        (order) => order.order_status === 'PENDING',
      ).length,

      unpaidOrders: orders.filter(
        (order) => order.payment_status === 'UNPAID',
      ).length,
    }
  }, [orders])

  return (
    <div className="admin-orders-page">

      {/* PAGE HEADING */}

      <div className="admin-page-heading">
        <div>
          <span className="admin-page-eyebrow">SALES MANAGEMENT</span>
          <h2>Order Management</h2>
          <p>Monitor and manage customer orders.</p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchOrders}
          disabled={loading}
        >
          <i className={`bi bi-arrow-clockwise ${loading ? 'admin-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div className="admin-summary-grid">

        <div className="admin-summary-card">
          <div className="admin-summary-icon navy">
            <i className="bi bi-box-seam" />
          </div>

          <div>
            <span>Total Orders</span>
            <h3>{summary.totalOrders}</h3>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon teal">
            <i className="bi bi-currency-rupee" />
          </div>

          <div>
            <span>Total Order Value</span>
            <h3>{formatCurrency(summary.totalValue)}</h3>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon gold">
            <i className="bi bi-clock-history" />
          </div>

          <div>
            <span>Pending Orders</span>
            <h3>{summary.pendingOrders}</h3>
          </div>
        </div>

        <div className="admin-summary-card">
          <div className="admin-summary-icon red">
            <i className="bi bi-wallet2" />
          </div>

          <div>
            <span>Unpaid Orders</span>
            <h3>{summary.unpaidOrders}</h3>
          </div>
        </div>

      </div>

      {/* ORDER TABLE */}

      <section className="admin-orders-section">

        <div className="admin-orders-toolbar">
          <div>
            <h3>All Orders</h3>
            <p>
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>

          <div className="admin-order-filters">

            <div className="admin-search-box">
              <i className="bi bi-search" />

              <input
                type="search"
                placeholder="Search orders or customers..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={orderStatus}
              onChange={(event) => setOrderStatus(event.target.value)}
              aria-label="Filter by order status"
            >
              <option value="ALL">All Order Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={paymentStatus}
              onChange={(event) => setPaymentStatus(event.target.value)}
              aria-label="Filter by payment status"
            >
              <option value="ALL">All Payments</option>
              <option value="UNPAID">Unpaid</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>

          </div>
        </div>

        {error && (
          <div className="admin-error-message" role="alert">
            <i className="bi bi-exclamation-circle" />
            <span>{error}</span>

            <button type="button" onClick={fetchOrders}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="admin-table-state">
            <div className="admin-loading-spinner" />
            <p>Loading orders...</p>
          </div>
        ) : !error && filteredOrders.length === 0 ? (
          <div className="admin-table-state">
            <i className="bi bi-inbox" />
            <h4>No orders found</h4>
            <p>
              {orders.length === 0
                ? 'Customer orders will appear here.'
                : 'Try changing your search or filters.'}
            </p>
          </div>
        ) : !error ? (
          <div className="admin-table-wrapper">
            <table className="admin-orders-table">

              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>ITEMS</th>
                  <th>TOTAL</th>
                  <th>PAYMENT</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>

                    <td>
                      <strong className="admin-order-number">
                        #{order.order_number}
                      </strong>
                    </td>

                    <td>
                      <div className="admin-customer-cell">
                        <strong>{order.customer_name || 'Customer'}</strong>
                        <span>{order.email || '—'}</span>
                      </div>
                    </td>

                    <td>{formatDate(order.created_at)}</td>

                    <td>{order.items_count ?? 0}</td>

                    <td>
                      <strong>{formatCurrency(order.total_amount)}</strong>
                    </td>

                    <td>
                      <span className={getStatusClass(order.payment_status)}>
                        {formatStatus(order.payment_status)}
                      </span>
                    </td>

                    <td>
                      <span className={getStatusClass(order.order_status)}>
                        {formatStatus(order.order_status)}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="admin-view-button"
                        aria-label={`View order ${order.order_number}`}
                      >
                        View
                        <i className="bi bi-arrow-right" />
                      </Link>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        ) : null}

      </section>

    </div>
  )
}

export default AdminOrders