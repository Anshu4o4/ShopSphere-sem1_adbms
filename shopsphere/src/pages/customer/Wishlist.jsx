import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import ProductCard from '../../components/products/ProductCard'
import EmptyState from '../../components/common/EmptyState'
import { getEnrichedProducts } from '../../data/mockData'
import { useWishlist } from '../../context/WishlistContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../components/common/Toast'

export default function Wishlist() {
  const { ids, toggleWishlist, isWishlisted } = useWishlist()
  const { addToCart } = useCart()
  const { addToast } = useToast()
  const enriched = getEnrichedProducts()
  const items = enriched.filter(p => ids.includes(p.product_id))

  const handleAddToCart = (product) => {
    addToCart(product)
    addToast(`${product.name} added to cart`, 'success')
  }

  const handleToggle = (product) => {
    toggleWishlist(product)
    addToast('Removed from wishlist', 'info')
  }

  if (items.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Wishlist</h1>
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save products you love to your wishlist and they'll appear here. Tap the heart icon on any product."
          actionLabel="Browse Products"
          onAction={() => window.location.href='/products'}
        />
      </div>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Wishlist</h1>
          <p className="text-sm text-gray-500 mt-1">{items.length} {items.length===1?'item':'items'} saved</p>
        </div>
        <Link to="/products" className="hidden sm:inline-flex px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50">Continue Shopping</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map(p => (
          <ProductCard key={p.product_id} product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleToggle} isWishlisted={true} />
        ))}
      </div>
    </div>
  )
}
