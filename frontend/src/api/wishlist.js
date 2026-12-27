import apiClient from './client'

// Get the authenticated customer's wishlist
export const getWishlist = async () => {
  const response = await apiClient.get('/wishlist/')
  return response.data
}

// Add a product to the wishlist
export const addWishlistItem = async (productId) => {
  const response = await apiClient.post('/wishlist/', {
    product_id: productId,
  })

  return response.data
}

// Remove a product from the wishlist
export const removeWishlistItem = async (itemId) => {
  const response = await apiClient.delete(
    `/wishlist/${itemId}/`
  )

  return response.data
}