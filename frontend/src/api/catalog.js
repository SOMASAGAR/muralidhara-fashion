import apiClient from './client'

// Get all active departments
export const getDepartments = async () => {
  const response = await apiClient.get('/catalog/departments/')
  return response.data
}

// Get categories, optionally filtered by department
export const getCategories = async (department = null) => {
  const response = await apiClient.get('/catalog/categories/', {
    params: department ? { department } : {},
  })

  return response.data
}

// Get products with optional filters
export const getProducts = async (filters = {}) => {
  const response = await apiClient.get('/catalog/products/', {
    params: filters,
  })

  return response.data
}

// Get individual product details using its slug
export const getProductDetail = async (slug) => {
  const response = await apiClient.get(`/catalog/products/${slug}/`)
  return response.data
}

// Get all active collections
export const getCollections = async () => {
  const response = await apiClient.get('/catalog/collections/')
  return response.data
}

// Get individual collection details using its slug
export const getCollectionDetail = async (slug) => {
  const response = await apiClient.get(
    `/catalog/collections/${slug}/`
  )

  return response.data
}