import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  getAdminOrderDetail,
  updateAdminOrderStatus,
  markAdminOrderAsPaid,
  cancelAdminOrder,
} from '../../api/orders'

const STATUS_TRANSITIONS = {
  PENDING: 'CONFIRMED',
  CONFIRMED: 'PROCESSING',
  PROCESSING: 'SHIPPED',
  SHIPPED: 'DELIVERED',
}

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

  return parsedDate.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatLabel = (value) => {
  if (!value) return '—'

  return value.charAt(0) + value.slice(1).toLowerCase()
}

const getBadgeClass = (value) => {
  return `admin-status-badge ${value?.toLowerCase() || 'unknown'}`
}

const getErrorMessage = (error) => {
  const data = error.response?.data

  if (typeof data?.detail === 'string') return data.detail
  if (typeof data?.message === 'string') return data.message

  if (data && typeof data === 'object') {
    const firstValue = Object.values(data)[0]

    if (Array.isArray(firstValue)) {
      return firstValue.join(' ')
    }

    if (typeof firstValue === 'string') {
      return firstValue
    }
  }

  return error.message || 'Something went wrong. Please try again.'
}

const AdminOrderDetail = () => {
  const { id } = useParams()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [cancellationReason, setCancellationReason] = useState('')

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAdminOrderDetail(id)
      setOrder(data)
    } catch (err) {
      console.error('Order detail loading failed:', err)
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchOrder()
  }, [fetchOrder])

  const nextStatus = useMemo(() => {
    return STATUS_TRANSITIONS[order?.order_status] || null
  }, [order])

  const canMarkPaid =
    order?.payment_method === 'COD' &&
    order?.payment_status === 'UNPAID' &&
    order?.order_status !== 'CANCELLED'

  const canCancel =
    ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order?.order_status) &&
    order?.payment_status === 'UNPAID' &&
    order?.stock_restored !== true

  const runAction = async (action, successMessage) => {
    try {
      setActionLoading(true)
      setError('')
      setActionMessage('')

      await action()

      await fetchOrder()

      setActionMessage(successMessage)
    } catch (err) {
      console.error('Order action failed:', err)
      setError(getErrorMessage(err))
    } finally {
      setActionLoading(false)
    }
  }

  const handleStatusUpdate = async () => {
    if (!nextStatus) return

    const confirmed = window.confirm(
      `Change order status from ${formatLabel(order.order_status)} to ${formatLabel(nextStatus)}?`,
    )

    if (!confirmed) return

    await runAction(
      () => updateAdminOrderStatus(id, nextStatus),
      `Order status successfully updated to ${formatLabel(nextStatus)}.`,
    )
  }

  const handlePaymentUpdate = async () => {
    const confirmed = window.confirm(
      'Confirm that the COD payment has been collected and mark this order as PAID?',
    )

    if (!confirmed) return

    await runAction(
      () => markAdminOrderAsPaid(id),
      'Payment successfully marked as PAID.',
    )
  }

  const handleCancellation = async (event) => {
    event.preventDefault()

    if (!canCancel) return

    const confirmed = window.confirm(
      'Are you sure you want to cancel this order? The backend will restore the reserved inventory.',
    )

    if (!confirmed) return

    await runAction(
      () => cancelAdminOrder(id, cancellationReason.trim()),
      'Order cancelled successfully. Inventory restoration was processed by the backend.',
    )

    setCancellationReason('')
  }

  if (loading) {
    return (
      <div className="admin-table-state">
        <div className="admin-loading-spinner" />
        <p>Loading order details...</p>
      </div>
    )
  }

  if (error && !order) {
    return (
      <div className="admin-order-detail-page">
        <Link to="/admin/orders" className="admin-back-link">
          <i className="bi bi-arrow-left" />
          Back to Orders
        </Link>

        <div className="admin-error-message" role="alert">
          <i className="bi bi-exclamation-circle" />
          <span>{error}</span>
          <button type="button" onClick={fetchOrder}>
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!order) return null

  return (
    <div className="admin-order-detail-page">

      {/* PAGE HEADER */}

      <div className="admin-detail-topbar">
        <div>
          <Link to="/admin/orders" className="admin-back-link">
            <i className="bi bi-arrow-left" />
            Back to Orders
          </Link>

          <div className="admin-page-heading admin-detail-heading">
            <div>
              <span className="admin-page-eyebrow">
                ORDER MANAGEMENT
              </span>

              <h2>Order #{order.order_number}</h2>

              <p>Placed on {formatDate(order.created_at)}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchOrder}
          disabled={actionLoading}
        >
          <i className="bi bi-arrow-clockwise" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-error-message" role="alert">
          <i className="bi bi-exclamation-circle" />
          <span>{error}</span>
          <button type="button" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      {actionMessage && (
        <div className="admin-success-message" role="status">
          <i className="bi bi-check-circle" />
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage('')}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {/* ORDER STATUS OVERVIEW */}

      <section className="admin-detail-status-card">
        <div>
          <span>ORDER STATUS</span>
          <h3>
            <span className={getBadgeClass(order.order_status)}>
              {formatLabel(order.order_status)}
            </span>
          </h3>
        </div>

        <div>
          <span>PAYMENT STATUS</span>
          <h3>
            <span className={getBadgeClass(order.payment_status)}>
              {formatLabel(order.payment_status)}
            </span>
          </h3>
        </div>

        <div>
          <span>PAYMENT METHOD</span>
          <h3>{formatLabel(order.payment_method)}</h3>
        </div>

        <div>
          <span>ORDER TOTAL</span>
          <h3>{formatCurrency(order.total_amount)}</h3>
        </div>
      </section>

      {/* ORDER ITEMS */}

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading">
          <div>
            <h3>Ordered Products</h3>
            <p>{order.items?.length || 0} product line(s)</p>
          </div>
        </div>

        <div className="admin-detail-table-wrapper">
          <table className="admin-detail-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>SKU</th>
                <th>SIZE</th>
                <th>COLOUR</th>
                <th>UNIT PRICE</th>
                <th>QUANTITY</th>
                <th>SUBTOTAL</th>
              </tr>
            </thead>

            <tbody>
              {order.items?.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.product_name}</strong>
                  </td>
                  <td>{item.sku || '—'}</td>
                  <td>{item.size || '—'}</td>
                  <td>{item.colour || '—'}</td>
                  <td>{formatCurrency(item.unit_price)}</td>
                  <td>{item.quantity}</td>
                  <td>
                    <strong>{formatCurrency(item.subtotal)}</strong>
                  </td>
                </tr>
              ))}

              {(!order.items || order.items.length === 0) && (
                <tr>
                  <td colSpan="7">No order items found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* CUSTOMER AND SHIPPING DETAILS */}

      <div className="admin-detail-two-column">

        <section className="admin-detail-section">
          <div className="admin-detail-section-heading">
            <div>
              <h3>Customer Information</h3>
              <p>Customer contact details</p>
            </div>
            <i className="bi bi-person-circle" />
          </div>

          <div className="admin-information-list">
            <div>
              <span>Customer Name</span>
              <strong>{order.customer_name || '—'}</strong>
            </div>

            <div>
              <span>Email Address</span>
              <strong>{order.email || '—'}</strong>
            </div>

            <div>
              <span>Mobile Number</span>
              <strong>{order.phone || '—'}</strong>
            </div>
          </div>
        </section>

        <section className="admin-detail-section">
          <div className="admin-detail-section-heading">
            <div>
              <h3>Shipping Address</h3>
              <p>Delivery destination</p>
            </div>
            <i className="bi bi-geo-alt" />
          </div>

          <div className="admin-shipping-address">
            <strong>{order.customer_name || 'Customer'}</strong>

            <p>{order.address_line_1 || '—'}</p>

            {order.address_line_2 && (
              <p>{order.address_line_2}</p>
            )}

            <p>
              {[order.city, order.state, order.postal_code]
                .filter(Boolean)
                .join(', ')}
            </p>

            <p>{order.country || '—'}</p>
          </div>
        </section>

      </div>

      {/* PRICE BREAKDOWN */}

      <section className="admin-detail-section">
        <div className="admin-detail-section-heading">
          <div>
            <h3>Price Breakdown</h3>
            <p>Order amount summary</p>
          </div>
          <i className="bi bi-receipt" />
        </div>

        <div className="admin-price-breakdown">
          <div>
            <span>Subtotal</span>
            <strong>{formatCurrency(order.subtotal)}</strong>
          </div>

          <div>
            <span>Shipping Fee</span>
            <strong>{formatCurrency(order.shipping_fee)}</strong>
          </div>

          <div>
            <span>GST</span>
            <strong>{formatCurrency(order.gst_amount)}</strong>
          </div>

          <div>
            <span>Other Taxes</span>
            <strong>{formatCurrency(order.other_tax_amount)}</strong>
          </div>

          <div className="admin-price-total">
            <span>Grand Total</span>
            <strong>{formatCurrency(order.total_amount)}</strong>
          </div>
        </div>
      </section>

      {/* ADMIN ACTIONS */}

      <section className="admin-detail-section admin-actions-section">
        <div className="admin-detail-section-heading">
          <div>
            <h3>Order Actions</h3>
            <p>Manage fulfilment and COD payment</p>
          </div>
          <i className="bi bi-gear" />
        </div>

        <div className="admin-action-card">
          <div>
            <h4>Update Order Status</h4>

            <p>
              {nextStatus
                ? `Move this order to ${formatLabel(nextStatus)}.`
                : 'No further status transitions are available.'}
            </p>
          </div>

          <button
            type="button"
            className="admin-action-button primary"
            onClick={handleStatusUpdate}
            disabled={!nextStatus || actionLoading}
          >
            {actionLoading ? 'Processing...' : nextStatus
              ? `Mark as ${formatLabel(nextStatus)}`
              : 'No Further Action'}
          </button>
        </div>

        <div className="admin-action-card">
          <div>
            <h4>COD Payment</h4>

            <p>
              {canMarkPaid
                ? 'Confirm collection of cash from the customer.'
                : 'Payment cannot be updated under the current order conditions.'}
            </p>
          </div>

          <button
            type="button"
            className="admin-action-button success"
            onClick={handlePaymentUpdate}
            disabled={!canMarkPaid || actionLoading}
          >
            Mark as Paid
          </button>
        </div>

        <div className="admin-cancellation-card">
          <div>
            <h4>Cancel Order</h4>

            <p>
              Cancellation is available only for eligible unpaid orders.
              The backend handles inventory restoration.
            </p>
          </div>

          {canCancel ? (
            <form onSubmit={handleCancellation}>
              <label htmlFor="admin-cancellation-reason">
                Cancellation Reason (Optional)
              </label>

              <textarea
                id="admin-cancellation-reason"
                rows="3"
                maxLength="1000"
                value={cancellationReason}
                onChange={(event) =>
                  setCancellationReason(event.target.value)
                }
                placeholder="Enter the reason for cancellation..."
                disabled={actionLoading}
              />

              <button
                type="submit"
                className="admin-action-button danger"
                disabled={actionLoading}
              >
                Cancel Order
              </button>
            </form>
          ) : (
            <span className="admin-action-unavailable">
              Cancellation unavailable
            </span>
          )}
        </div>
      </section>

      {/* CANCELLATION INFORMATION */}

      {order.order_status === 'CANCELLED' && (
        <section className="admin-detail-section admin-cancelled-section">
          <h3>Cancellation Information</h3>

          <div className="admin-information-list">
            <div>
              <span>Cancelled At</span>
              <strong>{formatDate(order.cancelled_at)}</strong>
            </div>

            <div>
              <span>Cancellation Reason</span>
              <strong>{order.cancellation_reason || 'Not provided'}</strong>
            </div>

            <div>
              <span>Inventory Restored</span>
              <strong>{order.stock_restored ? 'Yes' : 'No'}</strong>
            </div>
          </div>
        </section>
      )}

    </div>
  )
}

export default AdminOrderDetail