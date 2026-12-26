import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
} from '../api/cart'

import { useAuth } from './useAuth'

const CartContext = createContext(null)

const EMPTY_CART = {
  items: [],
  total_items: 0,
  subtotal: '0.00',
}

export const CartProvider = ({ children }) => {
  const { loading: authLoading, isAuthenticated } = useAuth()

  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Tracks the latest cart request.
  const requestVersion = useRef(0)

  // Prevents overlapping cart mutations.
  const mutationQueue = useRef(Promise.resolve())

  // Fetch authenticated customer's cart.
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      requestVersion.current += 1
      setCart(EMPTY_CART)
      setError('')
      return EMPTY_CART
    }

    const currentRequest = ++requestVersion.current

    try {
      setLoading(true)
      setError('')

      const data = await getCart()

      // Ignore outdated responses.
      if (currentRequest === requestVersion.current) {
        setCart(data)
      }

      return data
    } catch (err) {
      if (currentRequest === requestVersion.current) {
        setError(
          err.response?.data?.detail ||
          'Unable to load your cart.'
        )
      }

      throw err
    } finally {
      if (currentRequest === requestVersion.current) {
        setLoading(false)
      }
    }
  }, [isAuthenticated])

  // Load cart after authentication.
useEffect(() => {
  if (authLoading || !isAuthenticated) return undefined

  const loadCart = async () => {
    try {
      await fetchCart()
    } catch {
      // Error is handled inside fetchCart.
    }
  }

  loadCart()

  return () => {
    // Invalidate any outstanding cart request.
    requestVersion.current += 1
  }
}, [authLoading, isAuthenticated, fetchCart])

  // Execute mutations sequentially.
  const runMutation = useCallback((operation) => {
    const mutation = mutationQueue.current.then(
      operation,
      operation
    )

    mutationQueue.current = mutation.catch(() => {})

    return mutation
  }, [])

  // Add item to cart.
  const addItem = useCallback(
    (variantId, quantity = 1) =>
      runMutation(async () => {
        requestVersion.current += 1
        setError('')

        try {
          const data = await addCartItem(variantId, quantity)

          setCart(data)

          return data
        } catch (err) {
          setError(
            err.response?.data?.detail ||
            err.response?.data?.quantity?.[0] ||
            'Unable to add item to cart.'
          )

          throw err
        }
      }),
    [runMutation]
  )

  // Update cart item quantity.
const updateItem = useCallback(
  (itemId, quantity) =>
    runMutation(async () => {
      requestVersion.current += 1
      setError('')

      try {
        // Backend returns the updated CartItem.
        const updatedItem = await updateCartItem(itemId, quantity)

        // Update the item inside the existing cart.
        setCart((currentCart) => {
          const updatedItems = currentCart.items.map((item) =>
            item.id === updatedItem.id
              ? updatedItem
              : item
          )

          // Recalculate total quantity.
          const updatedTotal = updatedItems.reduce(
            (total, item) => total + item.quantity,
            0
          )

          // Recalculate subtotal.
          const updatedSubtotal = updatedItems.reduce(
            (total, item) =>
              total + Number(item.subtotal),
            0
          )

          return {
            ...currentCart,
            items: updatedItems,
            total_items: updatedTotal,
            subtotal: updatedSubtotal.toFixed(2),
          }
        })

        return updatedItem
      } catch (err) {
        setError(
          err.response?.data?.detail ||
          err.response?.data?.quantity?.[0] ||
          'Unable to update cart item.'
        )

        throw err
      }
    }),
  [runMutation]
)

  // Remove item from cart.
  const removeItem = useCallback(
    (itemId) =>
      runMutation(async () => {
        requestVersion.current += 1
        setError('')

        try {
          await removeCartItem(itemId)

          // Update local cart immediately without another GET.
          setCart((currentCart) => {
            const updatedItems = currentCart.items.filter(
              (item) => item.id !== itemId
            )

            const updatedTotal = updatedItems.reduce(
              (total, item) => total + item.quantity,
              0
            )

            const updatedSubtotal = updatedItems.reduce(
              (total, item) =>
                total + Number(item.subtotal),
              0
            )

            return {
              ...currentCart,
              items: updatedItems,
              total_items: updatedTotal,
              subtotal: updatedSubtotal.toFixed(2),
            }
          })
        } catch (err) {
          setError(
            err.response?.data?.detail ||
            'Unable to remove cart item.'
          )

          throw err
        }
      }),
    [runMutation]
  )

  const value = {
    cart,

    items: isAuthenticated
      ? cart.items
      : [],

    totalItems: isAuthenticated
      ? cart.total_items
      : 0,

    subtotal: isAuthenticated
      ? cart.subtotal
      : '0.00',

    loading,
    error,

    fetchCart,
    addItem,
    updateItem,
    removeItem,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export default CartContext