import axios from 'axios'
import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from './token'

// Shared Axios instance
const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true,

  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  withXSRFToken: true,

  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

// Separate instance prevents refresh requests
// from triggering the same response interceptor.
const refreshClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true,

  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  withXSRFToken: true,
})

// Attach access token to protected requests
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Refresh coordination
let refreshPromise = null

apiClient.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/login/') ||
      originalRequest.url?.includes('/auth/refresh/') ||
      originalRequest.url?.includes('/auth/logout/')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = refreshClient
          .post('/auth/refresh/')
          .then((response) => {
            const newAccessToken = response.data.access

            setAccessToken(newAccessToken)

            return newAccessToken
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccessToken = await refreshPromise

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`

      return apiClient(originalRequest)
    } catch (refreshError) {
  if (refreshError.response?.status === 401) {
    clearAccessToken()

    // Notify AuthContext that the session has expired
    window.dispatchEvent(
      new Event('auth:session-expired')
    )
  }

  return Promise.reject(refreshError)
}
  }
)

export default apiClient
