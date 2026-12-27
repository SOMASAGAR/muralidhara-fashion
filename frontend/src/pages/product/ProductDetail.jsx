import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

import { getProductDetail } from '../../api/catalog'
import { useCart } from '../../context/useCart'
import { useAuth } from '../../context/useAuth'
import { useWishlist } from '../../context/useWishlist'

// Format prices in Indian Rupees
const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(price))
}

// Get colour information from a variant
const getColour = (variant) => {
  return typeof variant.colour === 'object'
    ? variant.colour
    : {
        id: variant.colour_id,
        name: variant.colour_name,
        hex_code: variant.colour_hex_code,
      }
}

// Get size information from a variant
const getSize = (variant) => {
  return typeof variant.size === 'object'
    ? variant.size
    : {
        id: variant.size_id,
        name: variant.size_name,
      }
}

const ProductDetail = () => {
  const { slug } = useParams()
  const navigate = useNavigate()

  const { addItem } = useCart()
  const { isAuthenticated } = useAuth()

  const {
    items: wishlistItems,
    addItem: addWishlistItem,
    removeItem: removeWishlistItem,
    isInWishlist,
  } = useWishlist()

  const [product, setProduct] = useState(null)
  const [selectedImage, setSelectedImage] = useState(null)
  const [selectedColourId, setSelectedColourId] = useState(null)
  const [selectedSizeId, setSelectedSizeId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [addingToCart, setAddingToCart] = useState(false)
  const [cartMessage, setCartMessage] = useState('')
  const [cartError, setCartError] = useState('')

  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistError, setWishlistError] = useState('')

  // Fetch product details
  useEffect(() => {
    let isMounted = true

    const fetchProduct = async () => {
      try {
        setLoading(true)
        setError('')
        setProduct(null)
        setSelectedImage(null)
        setSelectedColourId(null)
        setSelectedSizeId(null)

        const data = await getProductDetail(slug)

        if (isMounted) {
          setProduct(data)

          const primaryImage = data.images?.find(
            (image) => image.is_primary
          )

          setSelectedImage(
            primaryImage || data.images?.[0] || null
          )

          const productVariants = data.variants || []

          if (productVariants.length > 0) {
            const firstVariant = productVariants[0]

            const firstColour = getColour(firstVariant)
            const firstSize = getSize(firstVariant)

            setSelectedColourId(firstColour?.id ?? null)
            setSelectedSizeId(firstSize?.id ?? null)
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.status === 404
              ? 'Product not found.'
              : 'Unable to load product. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchProduct()

    return () => {
      isMounted = false
    }
  }, [slug])

  // Active product variants
  const variants = useMemo(
    () => product?.variants || [],
    [product?.variants]
  )

  // Get unique colours available for this product
  const colours = useMemo(() => {
    const colourMap = new Map()

    variants.forEach((variant) => {
      const colour = getColour(variant)

      if (colour?.id != null) {
        colourMap.set(colour.id, colour)
      }
    })

    return Array.from(colourMap.values())
  }, [variants])

  // Get sizes available for the selected colour
  const sizes = useMemo(() => {
    const sizeMap = new Map()

    variants.forEach((variant) => {
      const colour = getColour(variant)
      const size = getSize(variant)

      if (
        colour?.id === selectedColourId &&
        size?.id != null
      ) {
        sizeMap.set(size.id, size)
      }
    })

    return Array.from(sizeMap.values())
  }, [variants, selectedColourId])

  // Find selected size-colour variant
  const selectedVariant = variants.find((variant) => {
    const colour = getColour(variant)
    const size = getSize(variant)

    return (
      colour?.id === selectedColourId &&
      size?.id === selectedSizeId
    )
  })

  // Filter gallery images according to selected colour
  const galleryImages = useMemo(() => {
    if (!product) return []

    const images = product.images || []

    const variantColourMap = new Map(
      variants.map((variant) => [
        variant.id,
        getColour(variant)?.id,
      ])
    )

    const matchingImages = images.filter((image) => {
      if (image.variant_id == null) {
        return true
      }

      return (
        variantColourMap.get(image.variant_id) ===
        selectedColourId
      )
    })

    return matchingImages.length > 0
      ? matchingImages
      : images.filter((image) => image.variant_id == null)
  }, [product, variants, selectedColourId])

  // Determine image to display
  const displayedImage =
    galleryImages.find(
      (image) => image.id === selectedImage?.id
    ) ||
    galleryImages.find((image) => image.is_primary) ||
    galleryImages[0] ||
    null

  // Check whether product is in wishlist
  const savedInWishlist = product
    ? isInWishlist(product.id)
    : false

  // Add or remove product from wishlist
  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (wishlistLoading || !product) return

    setWishlistLoading(true)
    setWishlistMessage('')
    setWishlistError('')

    try {
      if (savedInWishlist) {
        const wishlistItem = wishlistItems.find(
          (item) => item.product?.id === product.id
        )

        if (wishlistItem) {
          await removeWishlistItem(wishlistItem.id)

          setWishlistMessage(
            'Product removed from your wishlist.'
          )
        }
      } else {
        await addWishlistItem(product.id)

        setWishlistMessage(
          'Product added to your wishlist.'
        )
      }
    } catch (err) {
      setWishlistError(
        err.response?.data?.detail ||
        err.message ||
        'Unable to update your wishlist. Please try again.'
      )
    } finally {
      setWishlistLoading(false)
    }
  }

  // Add product variant to cart
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    if (
      !selectedVariant ||
      !selectedVariant.is_available ||
      selectedVariant.stock_quantity <= 0
    ) {
      setCartError('Please select an available product variant.')
      return
    }

    try {
      setAddingToCart(true)
      setCartMessage('')
      setCartError('')

      await addItem(selectedVariant.id, 1)

      setCartMessage('Product added to your cart successfully.')
    } catch (err) {
      const errorData = err.response?.data

      setCartError(
        errorData?.detail ||
        errorData?.quantity?.[0] ||
        errorData?.variant_id?.[0] ||
        'Unable to add this product to your cart. Please try again.'
      )
    } finally {
      setAddingToCart(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="container py-5">
        Loading product...
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="container py-5">
        {error}
      </div>
    )
  }

  // Product unavailable state
  if (!product) {
    return (
      <div className="container py-5">
        Product not available.
      </div>
    )
  }

  const isVariantAvailable =
    selectedVariant?.is_available &&
    selectedVariant?.stock_quantity > 0

  return (
    <div className="container product-detail-page">
      <div className="row g-5">

        {/* Product Image Gallery */}
        <div className="col-12 col-lg-6">
          <div className="product-detail-gallery">

            {/* Main Image */}
            <div className="product-main-image">
              {displayedImage ? (
                <img
                  src={displayedImage.image}
                  alt={
                    displayedImage.alt_text || product.name
                  }
                />
              ) : (
                <div className="product-image-placeholder">
                  No image available
                </div>
              )}
            </div>

            {/* Image Thumbnails */}
            {galleryImages.length > 1 && (
              <div className="product-thumbnail-list">
                {galleryImages.map((image) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`product-thumbnail ${
                      displayedImage?.id === image.id
                        ? 'active'
                        : ''
                    }`}
                    aria-label={`View image ${image.id}`}
                    aria-pressed={
                      displayedImage?.id === image.id
                    }
                  >
                    <img
                      src={image.image}
                      alt={image.alt_text || product.name}
                    />
                  </button>
                ))}
              </div>
            )}

          </div>
        </div>

        {/* Product Information */}
        <div className="col-12 col-lg-6">
          <div className="product-information">

            <p className="product-brand">
              {product.brand}
            </p>

            <h1 className="product-title">
              {product.name}
            </h1>

            <p className="product-description">
              {product.description}
            </p>

            {/* Dynamic Price */}
            <h3 className="product-price">
              {formatPrice(
                selectedVariant?.price ?? product.base_price
              )}
            </h3>

            <hr className="product-detail-divider" />

            {/* Colour Selection */}
            <div className="mb-4">
              <h6 className="product-option-title">
                Colour

                {colours.find(
                  (colour) => colour.id === selectedColourId
                ) && (
                  <span className="fw-normal text-muted ms-2">
                    {
                      colours.find(
                        (colour) => colour.id === selectedColourId
                      ).name
                    }
                  </span>
                )}
              </h6>

              {colours.length > 0 ? (
                <div className="product-colour-list">
                  {colours.map((colour) => (
                    <button
                      key={colour.id}
                      type="button"
                      onClick={() => {
                        setSelectedColourId(colour.id)
                        setCartMessage('')
                        setCartError('')

                        const firstSizeVariant = variants.find(
                          (variant) =>
                            getColour(variant)?.id === colour.id
                        )

                        setSelectedSizeId(
                          firstSizeVariant
                            ? getSize(firstSizeVariant)?.id
                            : null
                        )
                      }}
                      title={colour.name}
                      aria-label={`Select ${colour.name}`}
                      aria-pressed={
                        selectedColourId === colour.id
                      }
                      className={`product-colour-swatch ${
                        selectedColourId === colour.id
                          ? 'active'
                          : ''
                      }`}
                      style={{
                        backgroundColor:
                          colour.hex_code || '#CCCCCC',
                        border: '1px solid rgba(0,0,0,0.15)',
                      }}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-muted">
                  No colours available.
                </p>
              )}
            </div>

            {/* Size Selection */}
            <div className="mb-4">
              <h6 className="product-option-title">
                Select Size
              </h6>

              {sizes.length > 0 ? (
                <div className="product-size-list">
                  {sizes.map((size) => {
                    const isSelected =
                      selectedSizeId === size.id

                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => {
                          setSelectedSizeId(size.id)
                          setCartMessage('')
                          setCartError('')
                        }}
                        aria-pressed={isSelected}
                        className={`product-size-button ${
                          isSelected ? 'active' : ''
                        }`}
                      >
                        {size.name}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="text-muted">
                  No sizes available for this colour.
                </p>
              )}
            </div>

            {/* Stock Availability */}
            <div className="product-stock-status">
              {selectedVariant ? (
                isVariantAvailable ? (
                  <p className="text-success fw-semibold">
                    In Stock — {selectedVariant.stock_quantity} available
                  </p>
                ) : (
                  <p className="text-danger fw-semibold">
                    Out of Stock
                  </p>
                )
              ) : (
                <p className="text-muted">
                  Select an available size and colour.
                </p>
              )}
            </div>

            {/* Wishlist and Cart Actions */}
            <div className="product-cart-actions mt-4">

              {/* Wishlist Button */}
              <button
                type="button"
                className={`btn ${
                  savedInWishlist
                    ? 'btn-outline-danger'
                    : 'btn-outline-dark'
                } w-100 mb-3`}
                onClick={handleWishlistToggle}
                disabled={wishlistLoading}
                aria-pressed={savedInWishlist}
              >
                {wishlistLoading ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    />
                    Updating Wishlist...
                  </>
                ) : (
                  <>
                    <i
                      className={`bi ${
                        savedInWishlist
                          ? 'bi-heart-fill'
                          : 'bi-heart'
                      } me-2`}
                    />
                    {savedInWishlist
                      ? 'Remove from Wishlist'
                      : 'Add to Wishlist'}
                  </>
                )}
              </button>

              {/* Wishlist Feedback */}
              {wishlistMessage && (
                <div
                  className="alert alert-success mt-2"
                  role="status"
                >
                  <i className="bi bi-check-circle me-2" />
                  {wishlistMessage}
                </div>
              )}

              {wishlistError && (
                <div
                  className="alert alert-danger mt-2"
                  role="alert"
                >
                  {wishlistError}
                </div>
              )}

              {/* Add to Cart Button */}
              <button
                type="button"
                className="btn btn-dark product-add-to-cart"
                onClick={handleAddToCart}
                disabled={
                  addingToCart ||
                  !selectedVariant ||
                  !isVariantAvailable
                }
              >
                {addingToCart ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    />
                    Adding...
                  </>
                ) : (
                  <>
                    <i className="bi bi-bag-plus me-2" />
                    Add to Cart
                  </>
                )}
              </button>

              {/* Cart Feedback */}
              {cartMessage && (
                <div
                  className="alert alert-success mt-3"
                  role="status"
                >
                  <i className="bi bi-check-circle me-2" />
                  {cartMessage}
                </div>
              )}

              {cartError && (
                <div
                  className="alert alert-danger mt-3"
                  role="alert"
                >
                  {cartError}
                </div>
              )}

            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default ProductDetail