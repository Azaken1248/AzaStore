import { useEffect, useState } from 'react'
import { CartContext } from './cart-context.js'

const STORAGE_KEY = 'eshoppingapp-cart-v1'

function getDiscountedPrice(price, discountPercentage) {
  const numericPrice = Number(price ?? 0)
  const numericDiscount = Number(discountPercentage ?? 0)
  if (!Number.isFinite(numericPrice)) return 0
  if (!Number.isFinite(numericDiscount) || numericDiscount <= 0) return numericPrice
  return numericPrice * (1 - numericDiscount / 100)
}

function getInitialCartItems() {
  if (typeof window === 'undefined') return []

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(getInitialCartItems)

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addToCart = (product, quantity = 1) => {
    if (!product?.id) return

    setItems((previousItems) => {
      const requestedQuantity = Math.max(1, Number(quantity) || 1)
      const maxStock = Number.isFinite(Number(product.stock))
        ? Math.max(0, Number(product.stock))
        : Number.POSITIVE_INFINITY

      if (maxStock === 0) return previousItems

      const existingIndex = previousItems.findIndex((item) => item.id === product.id)

      if (existingIndex === -1) {
        const nextItem = {
          id: product.id,
          title: product.title,
          brand: product.brand,
          category: product.category,
          price: Number(product.price ?? 0),
          discountPercentage: Number(product.discountPercentage ?? 0),
          thumbnail: product.thumbnail || product.images?.[0] || '/favicon.svg',
          stock: Number(product.stock ?? 0),
          quantity: Math.min(requestedQuantity, maxStock),
        }

        return [...previousItems, nextItem]
      }

      return previousItems.map((item) => {
        if (item.id !== product.id) return item

        const mergedStock = Number.isFinite(Number(product.stock))
          ? Math.max(0, Number(product.stock))
          : item.stock
        const cap = mergedStock > 0 ? mergedStock : Number.POSITIVE_INFINITY

        return {
          ...item,
          stock: mergedStock,
          quantity: Math.min(item.quantity + requestedQuantity, cap),
        }
      })
    })
  }

  const removeFromCart = (productId) => {
    setItems((previousItems) => previousItems.filter((item) => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    const nextQuantity = Number(quantity)

    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
      removeFromCart(productId)
      return
    }

    setItems((previousItems) => previousItems.map((item) => {
      if (item.id !== productId) return item
      const cap = Number.isFinite(Number(item.stock)) && Number(item.stock) > 0
        ? Number(item.stock)
        : Number.POSITIVE_INFINITY

      return {
        ...item,
        quantity: Math.min(Math.max(1, Math.floor(nextQuantity)), cap),
      }
    }))
  }

  const clearCart = () => {
    setItems([])
  }

  const cartItemCount = items.reduce((total, item) => total + item.quantity, 0)
  const cartSubtotal = items.reduce((total, item) => {
    const linePrice = getDiscountedPrice(item.price, item.discountPercentage)
    return total + linePrice * item.quantity
  }, 0)

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartItemCount,
    cartSubtotal,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
