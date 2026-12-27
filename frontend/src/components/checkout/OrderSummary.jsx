const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price || 0))

const OrderSummary = ({
  items = [],
  subtotal = '0.00',
  shippingFee = '0.00',
  submitting = false,
}) => {
  const total = Number(subtotal) + Number(shippingFee)

  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-4">

        <h5 className="fw-bold mb-4">
          Order Summary
        </h5>

        {/* Products */}
        {items.map((item) => (
          <div
            key={item.id}
            className="d-flex justify-content-between gap-3 mb-3"
          >
            <div>
              <h6 className="mb-1">
                {item.product_name}
              </h6>

              <small className="text-muted">
                Size: {item.size} | Colour: {item.colour}
              </small>

              <div className="small text-muted">
                Quantity: {item.quantity}
              </div>
            </div>

            <strong className="text-nowrap">
              {formatPrice(item.subtotal)}
            </strong>
          </div>
        ))}

        <hr />

        {/* Price Details */}
        <div className="d-flex justify-content-between mb-3">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        <div className="d-flex justify-content-between mb-3">
          <span>Shipping</span>
          <span>
            {Number(shippingFee) === 0
              ? 'Free'
              : formatPrice(shippingFee)}
          </span>
        </div>

        <hr />

        <div className="d-flex justify-content-between mb-3">
          <strong>Order Total</strong>
          <strong className="fs-5">
            {formatPrice(total)}
          </strong>
        </div>

        {/* Payment Method */}
        <div className="alert alert-light border mb-3">
          <strong>Payment Method</strong>

          <div className="mt-2">
            <i className="bi bi-cash-coin me-2" />
            Cash on Delivery
          </div>
        </div>

        <p className="small text-muted mb-0">
          Your order will be placed with Cash on Delivery.
        </p>

        {submitting && (
          <div className="text-center mt-3">
            <span className="spinner-border spinner-border-sm me-2" />
            Processing your order...
          </div>
        )}

      </div>
    </div>
  )
}

export default OrderSummary