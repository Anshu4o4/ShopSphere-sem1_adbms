import React, { createContext, useContext, useState } from 'react'
import { wishlists } from '../data/mockData'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  // Store wishlist as array of product_ids for current user (user_id 2)
  const [ids, setIds] = useState(wishlists.filter(w => w.user_id === 2).map(w => w.product_id))

  const isWishlisted = (productId) => ids.includes(productId)

  const toggleWishlist = (product) => {
    const pid = product.product_id ?? product
    setIds(prev => prev.includes(pid) ? prev.filter(id => id !== pid) : [...prev, pid])
  }

  const removeFromWishlist = (productId) => setIds(prev => prev.filter(id => id !== productId))

  return (
    <WishlistContext.Provider value={{ ids, isWishlisted, toggleWishlist, removeFromWishlist, count: ids.length }}>
      {children}
    </WishlistContext.Provider>
  )
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be inside WishlistProvider')
  return ctx
}
