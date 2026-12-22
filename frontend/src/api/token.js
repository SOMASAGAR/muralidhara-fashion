let accessToken = null;

// Store access token in memory
export const setAccessToken = (token) => {
  accessToken = token
}

// Retrieve access token
export const getAccessToken = () => {
  return accessToken
}

// Clear access token
export const clearAccessToken = () => {
  accessToken = null
}
