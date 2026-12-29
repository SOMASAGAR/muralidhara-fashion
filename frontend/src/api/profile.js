import apiClient from './client'

// Fetch the authenticated customer's profile.
export const getCustomerProfile = async () => {
  const response = await apiClient.get('/auth/profile/')
  return response.data
}

// Update the authenticated customer's profile.
export const updateCustomerProfile = async (profileData) => {
  const response = await apiClient.patch(
    '/auth/profile/',
    profileData
  )

  return response.data.profile
}

// Change the authenticated customer's password.
export const changeCustomerPassword = async (passwordData) => {
  const response = await apiClient.post(
    '/auth/change-password/',
    passwordData
  )

  return response.data
}