import React, { createContext, useContext, useState, useMemo } from 'react'
import { initialCartItems } from '../data/mockData'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(initialCartItems)

  const addToCart = (product, qty = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.product_id === product.product_id)
      if (existing) {
        return prev.map(i => i.product_id === product.product_id ? { ...i, quantity: i.quantity + qty } : i)
      }
      return [...prev, { cart_id: 1, product_id: product.product_id, quantity: qty, unit_price: product.sale_price ?? product.base_price, added_at: new Date().toISOString(), updated_at: new Date().toISOString() }]
    })
  }

  const updateQuantity = (productId, qty) => {
    if (qty <= 0) { removeFromCart(productId); return }
    setItems(prev => prev.map(i => i.product_id === productId ? { ...i, quantity: qty } : i))
  }

  const removeFromCart = (productId) => {
    setItems(prev => prev.filter(i => i.product_id !== productId))
  }

  const clearCart = () => setItems([])

  const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items])
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0), [items])

  return (
    <CartContext.Provider value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, count, subtotal }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
