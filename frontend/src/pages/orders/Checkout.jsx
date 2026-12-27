import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

import { useCart } from '../../context/useCart'
import { createOrder } from '../../api/orders'

import ShippingAddressForm from '../../components/checkout/ShippingAddressForm'
import OrderSummary from '../../components/checkout/OrderSummary'

const Checkout = () => {
  const {
    items,
    subtotal,
    loading,
    error,
    fetchCart,
  } = useCart()

  const navigate = useNavigate()

  const [submitting, setSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [serverErrors, setServerErrors] = useState({})

  const handleCheckout = async (checkoutData) => {
    try {
      setSubmitting(true)
      setCheckoutError('')
      setServerErrors({})

      const response = await createOrder(checkoutData)

      // The order is already created.
      // A cart refresh failure must not be reported as an order failure.
      try {
        await fetchCart()
      } catch (cartError) {
        console.error('Cart refresh failed:', cartError)
    }

      navigate('/order-success', {
        replace: true,
        state: {
          order: response.order,
          message: response.message,
        },
      })
    } catch (err) {
      const responseData = err.response?.data

      if (responseData && typeof responseData === 'object') {
        setServerErrors(responseData)
      }

      setCheckoutError(
        responseData?.detail ||
        responseData?.cart ||
        responseData?.stock ||
        'Unable to place your order. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" role="status" />
        <p className="mt-3">Loading checkout...</p>
      </div>
    )
  }

  if (error || items.length === 0) {
    return (
      <section className="container py-5 text-center">
        <h2>Your cart is empty</h2>
        <p className="text-muted">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link to="/shop" className="btn btn-dark">
          Continue Shopping
        </Link>
      </section>
    )
  }

  return (
    <section className="checkout-page py-5">
      <div className="container">

        <div className="mb-4">
          <h1 className="fw-bold">Checkout</h1>
          <p className="text-muted">
            Complete your delivery information to place your order.
          </p>
        </div>

        {checkoutError && (
          <div className="alert alert-danger" role="alert">
            {checkoutError}
          </div>
        )}

        <div className="row g-4">

          <div className="col-lg-7">
            <ShippingAddressForm
              onSubmit={handleCheckout}
              submitting={submitting}
              serverErrors={serverErrors}
            />

            <button
               type="submit"
               form="checkout-form"
               className="btn btn-dark btn-lg w-100 mt-3"
               disabled={submitting}
             >
                {submitting ? (
                  <>
                     <span className="spinner-border spinner-border-sm me-2" />
                     Placing Order...
                   </>
                 ) : (
                   'Place Order — Cash on Delivery'
                )}
            </button>

            <Link
              to="/cart"
              className="btn btn-outline-secondary w-100 mt-2"
            >
              Return to Cart
            </Link>
          </div>

          <div className="col-lg-5">
            <OrderSummary
              items={items}
              subtotal={subtotal}
              shippingFee="0.00"
              submitting={submitting}
            />
          </div>

        </div>
      </div>
    </section>
  )
}

export default Checkout