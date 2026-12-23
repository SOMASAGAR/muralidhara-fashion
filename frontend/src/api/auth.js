import apiClient from './client'
import {
  setAccessToken,
  clearAccessToken,
} from './token'

// Obtain CSRF token from Django
export const getCSRFToken = async () => {
  const response = await apiClient.get('/auth/csrf/')
  return response.data.csrfToken
}

// Customer login
export const loginUser = async (credentials) => {
  const response = await apiClient.post('/auth/login/', credentials)

  setAccessToken(response.data.access)

  return response.data
}

// Refresh access token
export const refreshAccessToken = async () => {
  const response = await apiClient.post('/auth/refresh/')

  setAccessToken(response.data.access)

  return response.data
}

// Get authenticated customer details
export const getCurrentUser = async () => {
  const response = await apiClient.get('/auth/me/')
  return response.data
}

// Customer logout
export const logoutUser = async () => {
  const response = await apiClient.post('/auth/logout/')
  clearAccessToken()
  return response
}

// Customer registration
export const registerUser = async (userData) => {
  const response = await apiClient.post(
    '/auth/register/',
    userData
  )

  return response.data
}