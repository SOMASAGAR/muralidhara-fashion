import apiClient from './client'

// Get the authenticated customer's cart
export const getCart = async () => {
  const response = await apiClient.get('/cart/')
  return response.data
}

// Add a product variant to the cart
export const addCartItem = async (variantId, quantity = 1) => {
  const response = await apiClient.post('/cart/items/', {
    variant_id: variantId,
    quantity,
  })

  return response.data
}

// Update cart item quantity
export const updateCartItem = async (itemId, quantity) => {
  const response = await apiClient.patch(
    `/cart/items/${itemId}/`,
    { quantity }
  )

  return response.data
}

// Remove an item from the cart
export const removeCartItem = async (itemId) => {
  const response = await apiClient.delete(
    `/cart/items/${itemId}/remove/`
  )

  return response.data
}