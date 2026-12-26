import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/useCart'

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price || 0))

const Cart = () => {
  const {
    items,
    totalItems,
    subtotal,
    loading,
    error,
    updateItem,
    removeItem,
  } = useCart()

  const [updatingItem, setUpdatingItem] = useState(null)
  const [removingItem, setRemovingItem] = useState(null)
  const [actionError, setActionError] = useState('')

  const handleQuantityChange = async (item, quantity) => {
    if (quantity < 1 || quantity > item.stock_quantity) return

    try {
      setActionError('')
      setUpdatingItem(item.id)
      await updateItem(item.id, quantity)
    } catch (err) {
      setActionError(
        err.response?.data?.quantity?.[0] ||
        'Unable to update item quantity.'
      )
    } finally {
      setUpdatingItem(null)
    }
  }

  const handleRemove = async (itemId) => {
    try {
      setActionError('')
      setRemovingItem(itemId)
      await removeItem(itemId)
    } catch {
      setActionError('Unable to remove this item.')
    } finally {
      setRemovingItem(null)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" />
        <p className="mt-3">Loading your shopping cart...</p>
      </div>
    )
  }

  return (
    <section className="cart-page py-5">
      <div className="container">

        <div className="mb-4">
          <h1 className="fw-bold">Shopping Cart</h1>
          <p className="text-muted">
            Review your selected products before checkout.
          </p>
        </div>

        {(error || actionError) && (
          <div className="alert alert-danger" role="alert">
            {actionError || 'Unable to load your shopping cart.'}
          </div>
        )}

        {items.length === 0 ? (
          <div className="cart-empty text-center py-5">
            <i className="bi bi-bag fs-1 text-muted" />

            <h3 className="mt-3">Your cart is empty</h3>

            <p className="text-muted">
              Discover something you love at Muralidhara Fashion.
            </p>

            <Link to="/shop" className="btn btn-dark mt-3">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">

            <div className="col-lg-8">

              <div className="d-flex justify-content-between mb-3">
                <h5>Your Items</h5>
                <span className="text-muted">
                  {totalItems} items
                </span>
              </div>

              {items.map((item) => (
                <div
                  className="card mb-3 border-0 shadow-sm"
                  key={item.id}
                >
                  <div className="card-body">
                    <div className="row align-items-center g-3">

                      <div className="col-4 col-md-3">
                        {item.primary_image ? (
                          <img
                            src={item.primary_image}
                            alt={item.product_name}
                            className="img-fluid rounded"
                            style={{
                              width: '100%',
                              height: '150px',
                              objectFit: 'cover',
                            }}
                          />
                        ) : (
                          <div
                            className="bg-light rounded d-flex align-items-center justify-content-center"
                            style={{ height: '150px' }}
                          >
                            <i className="bi bi-image fs-2 text-muted" />
                          </div>
                        )}
                      </div>

                      <div className="col-8 col-md-9">

                        <div className="d-flex justify-content-between">
                          <div>
                            <p className="text-muted small mb-1">
                              {item.brand}
                            </p>

                            <h5 className="mb-2">
                              {item.product_name}
                            </h5>

                            <p className="small text-muted mb-1">
                              Size: {item.size}
                            </p>

                            <p className="small text-muted mb-2">
                              Colour: {item.colour}
                            </p>

                            <p className="fw-semibold mb-2">
                              {formatPrice(item.unit_price)}
                            </p>
                          </div>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleRemove(item.id)}
                            disabled={removingItem === item.id}
                            aria-label={`Remove ${item.product_name}`}
                          >
                            {removingItem === item.id ? (
                              <span className="spinner-border spinner-border-sm" />
                            ) : (
                              <i className="bi bi-trash" />
                            )}
                          </button>
                        </div>

                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">

                          <div className="btn-group" role="group">

                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              disabled={
                                item.quantity <= 1 ||
                                updatingItem === item.id
                              }
                              onClick={() =>
                                handleQuantityChange(
                                  item,
                                  item.quantity - 1
                                )
                              }
                            >
                              −
                            </button>

                            <span className="btn btn-outline-secondary">
                              {updatingItem === item.id
                                ? '...'
                                : item.quantity}
                            </span>

                            <button
                              type="button"
                              className="btn btn-outline-secondary"
                              disabled={
                                item.quantity >= item.stock_quantity ||
                                updatingItem === item.id
                              }
                              onClick={() =>
                                handleQuantityChange(
                                  item,
                                  item.quantity + 1
                                )
                              }
                            >
                              +
                            </button>

                          </div>

                          <strong>
                            {formatPrice(item.subtotal)}
                          </strong>

                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                to="/shop"
                className="btn btn-outline-dark mt-2"
              >
                <i className="bi bi-arrow-left me-2" />
                Continue Shopping
              </Link>

            </div>

            <div className="col-lg-4">

              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">

                  <h5 className="fw-bold mb-4">
                    Order Summary
                  </h5>

                  <div className="d-flex justify-content-between mb-3">
                    <span>Items ({totalItems})</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between mb-4">
                    <strong>Subtotal</strong>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  <button
                    type="button"
                    className="btn btn-dark w-100"
                    disabled
                  >
                    Proceed to Checkout
                  </button>

                  <p className="small text-muted text-center mt-3 mb-0">
                    Checkout will be available in the next development phase.
                  </p>

                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </section>
  )
}

export default Cart