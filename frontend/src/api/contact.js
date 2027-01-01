import apiClient from './client'

// Submit a customer contact enquiry.
export const submitContactEnquiry = async (contactData) => {
  const response = await apiClient.post(
    '/contact/',
    contactData
  )

  return response.data
}