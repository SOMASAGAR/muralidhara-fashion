import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import { useAuth } from './useAuth'
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from '../api/wishlist'

const WishlistContext = createContext(null)

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated, loading: authLoading } = useAuth()

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const requestVersion = useRef(0)

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      return
    }

    const currentVersion = ++requestVersion.current

    setLoading(true)
    setError(null)

    try {
      const data = await getWishlist()

      if (currentVersion === requestVersion.current) {
        setItems(Array.isArray(data) ? data : data.results || [])
      }
    } catch (err) {
      if (currentVersion === requestVersion.current) {
        setError(
          err.response?.data?.detail ||
          'Unable to load your wishlist.'
        )
      }
    } finally {
      if (currentVersion === requestVersion.current) {
        setLoading(false)
      }
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (authLoading || !isAuthenticated) return

    let cancelled = false
    const currentVersion = ++requestVersion.current

    const loadWishlist = async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await getWishlist()

        if (
          !cancelled &&
          currentVersion === requestVersion.current
        ) {
          setItems(Array.isArray(data) ? data : data.results || [])
        }
      } catch (err) {
        if (
          !cancelled &&
          currentVersion === requestVersion.current
        ) {
          setError(
            err.response?.data?.detail ||
            'Unable to load your wishlist.'
          )
        }
      } finally {
        if (
          !cancelled &&
          currentVersion === requestVersion.current
        ) {
          setLoading(false)
        }
      }
    }

    loadWishlist()

    return () => {
      cancelled = true
      requestVersion.current += 1
    }
  }, [authLoading, isAuthenticated])

  const addItem = async (productId) => {
    if (!isAuthenticated) {
      throw new Error('Please log in to use your wishlist.')
    }

    setError(null)

    try {
      const result = await addWishlistItem(productId)
      await fetchWishlist()
      return result
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        'Unable to add this product to your wishlist.'

      setError(message)
      throw err
    }
  }

  const removeItem = async (itemId) => {
    setError(null)

    try {
      await removeWishlistItem(itemId)

      setItems((currentItems) =>
        currentItems.filter((item) => item.id !== itemId)
      )
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        'Unable to remove this product from your wishlist.'

      setError(message)
      throw err
    }
  }

  const visibleItems = isAuthenticated ? items : []

  const isInWishlist = (productId) =>
    visibleItems.some((item) => item.product?.id === productId)

  const value = {
    items: visibleItems,
    totalItems: visibleItems.length,
    loading: authLoading || (isAuthenticated && loading),
    error: isAuthenticated ? error : null,
    fetchWishlist,
    addItem,
    removeItem,
    isInWishlist,
  }

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}

export default WishlistContext