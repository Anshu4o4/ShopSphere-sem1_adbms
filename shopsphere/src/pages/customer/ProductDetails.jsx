import { useParams, Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Heart, ShoppingCart, Star, Minus, Plus, Truck, Shield, RotateCcw, Share2, ChevronLeft } from 'lucide-react'
import Button from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import StarRating from '../../components/common/StarRating'
import ProductCard from '../../components/products/ProductCard'
import { getEnrichedProducts, reviews, getProductImages } from '../../data/mockData'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../../components/common/Toast'
import { formatPrice } from '../../utils/format'

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { addToast } = useToast()
  const [qty, setQty] = useState(1)
  const [activeImage, setActiveImage] = useState(0)

  const enriched = getEnrichedProducts()
  const product = enriched.find(p => String(p.product_id) === String(id))

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <p className="text-gray-500 mt-2">The product you're looking for doesn't exist.</p>
        <Link to="/products" className="inline-flex mt-6 px-6 py-3 bg-gray-900 text-white rounded-xl font-semibold">Browse Products</Link>
      </div>
    )
  }

  const images = product.images || getProductImages(product.product_id)
  // Ensure at least 4 images for gallery (reuse)
  const gallery = images.length >= 4 ? images : [...images, ...images, ...images].slice(0, 4)
  const available = product.available_quantity ?? 999
  const inStock = available > 0
  const related = enriched.filter(p => p.category_id === product.category_id && p.product_id !== product.product_id).slice(0, 4)
  const productReviews = reviews.filter(r => r.product_id === product.product_id)

  const handleAddToCart = () => {
    addToCart(product, qty)
    addToast(`${qty} × ${product.name} added to cart`, 'success')
  }
  const handleBuyNow = () => {
    addToCart(product, qty)
    navigate('/cart')
  }
  const handleWishlist = () => {
    const was = isWishlisted(product.product_id)
    toggleWishlist(product)
    addToast(was ? 'Removed from wishlist' : 'Added to wishlist', was ? 'info' : 'success')
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid lg:grid-cols-2 gap-8 bg-white rounded-2xl border border-gray-100 p-6">
        {/* Images */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
            <img src={gallery[activeImage]} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {gallery.map((img, idx) => (
              <button key={idx} onClick={() => setActiveImage(idx)} className={`aspect-square rounded-xl overflow-hidden border-2 ${activeImage===idx ? 'border-indigo-600' : 'border-gray-100 hover:border-gray-200'}`}>
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">{product.category_name}</span>
              {product.is_featured && <Badge variant="purple">Featured</Badge>}
              {!inStock ? <Badge variant="danger">Out of Stock</Badge> : product.is_low_stock ? <Badge variant="warning">Low Stock</Badge> : <Badge variant="success">In Stock</Badge>}
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>{product.name}</h1>
            <p className="text-sm text-gray-500 mt-1">SKU: {product.sku} • {available} units available</p>
          </div>

          <div className="flex items-center gap-3">
            <StarRating rating={product.rating} size={16} showCount count={product.review_count} />
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500">{productReviews.length} reviews</span>
            <button className="ml-auto p-2 hover:bg-gray-50 rounded-xl text-gray-500"><Share2 className="w-4 h-4" /></button>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-gray-900">{formatPrice(product.sale_price ?? product.base_price)}</span>
            {product.sale_price && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.base_price)}</span>
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">-{product.discount_percent}% OFF</span>
              </>
            )}
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>

          {/* Quantity */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Quantity</span>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl p-1">
              <button onClick={() => setQty(q => Math.max(1, q-1))} className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-semibold text-sm">{qty}</span>
              <button onClick={() => setQty(q => Math.min(available, q+1))} disabled={qty >= available} className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg border border-transparent hover:border-gray-200 transition disabled:opacity-50">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs text-gray-500">{available} available</span>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={handleAddToCart} disabled={!inStock} className="flex-1 !py-3">
              <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart
            </Button>
            <Button onClick={handleBuyNow} disabled={!inStock} variant="secondary" className="flex-1 !py-3 !bg-gray-900 !text-white hover:!bg-black !border-gray-900">
              Buy Now
            </Button>
            <button onClick={handleWishlist} className={`w-12 h-12 rounded-xl border flex items-center justify-center transition ${isWishlisted(product.product_id) ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'}`}>
              <Heart className={`w-5 h-5 ${isWishlisted(product.product_id) ? 'fill-red-500' : ''}`} />
            </button>
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100">
            {[
              { icon: Truck, label: 'Free Delivery', sub: 'Above ₹999' },
              { icon: Shield, label: 'Secure Payment', sub: '100% safe' },
              { icon: RotateCcw, label: 'Easy Returns', sub: '7 days' },
            ].map(item => (
              <div key={item.label} className="text-center p-3 bg-gray-50 rounded-xl">
                <item.icon className="w-5 h-5 mx-auto text-gray-700" />
                <p className="text-xs font-semibold text-gray-900 mt-1">{item.label}</p>
                <p className="text-xs text-gray-500">{item.sub}</p>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-3">
            <span className="text-amber-600 font-bold text-sm">Coupon</span>
            <p className="text-xs text-amber-800">Use <span className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border">WELCOME20</span> for 20% OFF on your first order (min ₹999)</p>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-bold text-gray-900 mb-4">Customer Reviews ({productReviews.length})</h3>
          {productReviews.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="space-y-4">
              {productReviews.map(r => (
                <div key={r.review_id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img src={`https://i.pravatar.cc/100?u=${r.user_name}`} alt={r.user_name} className="w-9 h-9 rounded-full" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{r.user_name}</p>
                        <StarRating rating={r.rating} size={12} />
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.title && <p className="font-medium text-sm text-gray-900 mt-3">{r.title}</p>}
                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">{r.comment}</p>
                  <p className="text-xs text-emerald-600 mt-2 font-medium">✓ Verified Purchase • {r.helpful_count} people found helpful</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 h-fit">
          <h3 className="font-bold text-gray-900 mb-3">Product Details</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-50"><span className="text-gray-500">Category</span><span className="font-medium text-gray-900">{product.category_name}</span></div>
            <div className="flex justify-between py-2 border-b border-gray-50"><span className="text-gray-500">SKU</span><span className="font-mono text-xs">{product.sku}</span></div>
            {product.weight_grams && <div className="flex justify-between py-2 border-b border-gray-50"><span className="text-gray-500">Weight</span><span className="font-medium">{product.weight_grams}g</span></div>}
            {product.dimensions && <div className="flex justify-between py-2 border-b border-gray-50"><span className="text-gray-500">Dimensions</span><span className="font-medium">{product.dimensions}</span></div>}
            <div className="flex justify-between py-2"><span className="text-gray-500">Availability</span><span className={`font-medium ${inStock ? 'text-emerald-600' : 'text-red-600'}`}>{inStock ? `${available} in stock` : 'Out of stock'}</span></div>
          </dl>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-8">
          <h3 className="font-bold text-gray-900 text-xl mb-4">Related Products</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map(p => (
              <ProductCard key={p.product_id} product={p} onAddToCart={(prod) => { addToCart(prod); addToast('Added to cart','success')}} onToggleWishlist={(prod) => { toggleWishlist(prod); addToast(isWishlisted(prod.product_id) ? 'Removed' : 'Added to wishlist','info')}} isWishlisted={isWishlisted(p.product_id)} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
