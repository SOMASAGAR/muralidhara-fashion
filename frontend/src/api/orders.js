import apiClient from './client'

// Place an order using the authenticated customer's cart.
export const createOrder = async (checkoutData) => {
  const response = await apiClient.post(
    '/orders/checkout/',
    checkoutData
  )

  return response.data
}