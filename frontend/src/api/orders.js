import apiClient from './client'

// Place an order using the authenticated customer's cart.
export const createOrder = async (checkoutData) => {
  const response = await apiClient.post(
    '/orders/checkout/',
    checkoutData
  )

  return response.data
}

// Fetch all orders (Admin only).
export const getAdminOrders = async () => {
  const response = await apiClient.get('/orders/')

  return response.data
}

// Fetch a specific order (Admin only).
export const getAdminOrderDetail = async (orderId) => {
  const response = await apiClient.get(
    `/orders/${orderId}/`
  )

  return response.data
}

// Update order fulfilment status (Admin only).
export const updateAdminOrderStatus = async (
  orderId,
  orderStatus
) => {
  const response = await apiClient.patch(
    `/orders/${orderId}/status/`,
    {
      order_status: orderStatus,
    }
  )

  return response.data
}

// Mark COD payment as paid (Admin only).
export const markAdminOrderAsPaid = async (orderId) => {
  const response = await apiClient.patch(
    `/orders/${orderId}/payment/`,
    {
      payment_status: 'PAID',
    }
  )

  return response.data
}

// Cancel an order (Admin only).
export const cancelAdminOrder = async (
  orderId,
  cancellationReason = ''
) => {
  const response = await apiClient.post(
    `/orders/${orderId}/cancel/`,
    {
      cancellation_reason: cancellationReason,
    }
  )

  return response.data
}

// Fetch the authenticated customer's order history.
export const getCustomerOrders = async () => {
  const response = await apiClient.get('/orders/my-orders/')

  return response.data
}

// Fetch a specific order belonging to the authenticated customer.
export const getCustomerOrderDetail = async (orderId) => {
  const response = await apiClient.get(
    `/orders/my-orders/${orderId}/`
  )

  return response.data
}