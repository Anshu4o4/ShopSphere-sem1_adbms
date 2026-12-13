import { Heart, ShoppingCart, Star, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../common/Badge'

export default function ProductCard({ product, onAddToCart, onToggleWishlist, isWishlisted }) {
  const hasDiscount = product.sale_price && product.sale_price < product.base_price
  const discount = hasDiscount ? Math.round(((product.base_price - product.sale_price)/product.base_price)*100) : 0
  const price = product.sale_price ?? product.base_price
  const available = product.available_quantity ?? product.quantity ?? 999
  const inStock = available > 0

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-gray-100/50 hover:border-gray-200 transition-all duration-300 flex flex-col">
      <Link to={`/products/${product.product_id}`} className="relative overflow-hidden bg-gray-50 block">
        <img
          src={product.primary_image || product.image_url}
          alt={product.name}
          className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">-{discount}% OFF</span>}
          {product.is_featured && <span className="bg-indigo-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">Featured</span>}
        </div>
        {/* Wishlist & Quick view */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            onClick={(e) => { e.preventDefault(); onToggleWishlist?.(product)}}
            className={`w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-md shadow-sm border transition ${isWishlisted ? 'bg-red-500 border-red-500 text-white' : 'bg-white/90 border-white text-gray-500 hover:text-red-500'}`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
          </button>
          <Link to={`/products/${product.product_id}`} className="w-9 h-9 rounded-xl bg-white/90 backdrop-blur-md border border-white shadow-sm flex items-center justify-center text-gray-500 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition">
            <Eye className="w-4 h-4" />
          </Link>
        </div>
        {!inStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-gray-900 text-white text-xs font-semibold px-4 py-2 rounded-full">Out of Stock</span>
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1 gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">{product.category_name || product.category}</span>
          {!inStock ? <Badge variant="danger">Out of Stock</Badge> : product.available_quantity <= (product.low_stock_threshold || 5) ? <Badge variant="warning">Low Stock</Badge> : null}
        </div>
        <Link to={`/products/${product.product_id}`} className="block">
          <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight hover:text-indigo-600 transition text-sm">{product.name}</h3>
        </Link>
        <div className="flex items-center gap-1">
          <div className="flex">
            {[1,2,3,4,5].map(i => (
              <Star key={i} className={`w-3.5 h-3.5 ${i <= Math.round(product.rating||4.5) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`} />
            ))}
          </div>
          <span className="text-xs text-gray-500 ml-1">({product.review_count ?? Math.floor(Math.random()*500+50)})</span>
        </div>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-lg font-bold text-gray-900">₹{Number(price).toLocaleString('en-IN')}</span>
          {hasDiscount && <span className="text-xs text-gray-400 line-through">₹{Number(product.base_price).toLocaleString('en-IN')}</span>}
        </div>
        <button
          onClick={() => onAddToCart?.(product)}
          disabled={!inStock}
          className={`mt-auto w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${inStock ? 'bg-gray-900 text-white hover:bg-black active:scale-[0.98]' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
        >
          <ShoppingCart className="w-4 h-4" />
          {inStock ? 'Add to Cart' : 'Out of Stock'}
        </button>
      </div>
    </div>
  )
}
