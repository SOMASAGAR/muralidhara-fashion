import { Link, useLocation, Navigate } from 'react-router-dom'

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(Number(price || 0))

const OrderSuccess = () => {
  const location = useLocation()

  const order = location.state?.order

  // Prevent access without a successful checkout response.
  if (!order) {
    return <Navigate to="/shop" replace />
  }

  return (
    <section className="order-success-page py-5">
      <div className="container">

        <div className="row justify-content-center">
          <div className="col-lg-7">

            <div className="card border-0 shadow-sm text-center">
              <div className="card-body p-4 p-md-5">

                <div className="mb-4">
                  <i
                    className="bi bi-check-circle-fill text-success"
                    style={{ fontSize: '4rem' }}
                  />
                </div>

                <h1 className="fw-bold mb-3">
                  Order Placed Successfully!
                </h1>

                <p className="text-muted mb-4">
                  Thank you for shopping with Muralidhara Fashion.
                  Your order has been received.
                </p>

                <div className="alert alert-success">
                  <strong>Order Number</strong>
                  <div className="fs-5 mt-2">
                    {order.order_number}
                  </div>
                </div>

                <div className="text-start border rounded p-3 mb-4">

                  <div className="d-flex justify-content-between mb-3">
                    <span>Payment Method</span>
                    <strong>Cash on Delivery</strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>Payment Status</span>
                    <strong>{order.payment_status}</strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>Order Status</span>
                    <strong>{order.order_status}</strong>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between">
                    <strong>Order Total</strong>
                    <strong className="fs-5">
                      {formatPrice(order.total_amount)}
                    </strong>
                  </div>

                </div>

                <p className="text-muted small mb-4">
                  Please keep your order number for future reference.
                  Payment will be collected when your order is delivered.
                </p>

                <div className="d-grid gap-2">

                  <Link to="/shop" className="btn btn-dark btn-lg">
                    Continue Shopping
                  </Link>

                  <Link to="/orders" className="btn btn-outline-dark">
                    View My Orders
                  </Link>

                </div>

              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}

export default OrderSuccess