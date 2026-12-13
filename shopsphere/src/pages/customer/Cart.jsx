import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { useCart } from '../../context/CartContext'
import { getEnrichedProducts } from '../../data/mockData'
import { useToast } from '../../components/common/Toast'
import { formatPrice } from '../../utils/format'

export default function Cart() {
  const navigate = useNavigate()
  const { items, updateQuantity, removeFromCart, subtotal } = useCart()
  const { addToast } = useToast()

  const enriched = getEnrichedProducts()
  const cartWithDetails = items.map(ci => {
    const p = enriched.find(prod => prod.product_id === ci.product_id)
    return { ...ci, product: p }
  }).filter(ci => ci.product)

  const discount = subtotal > 1999 ? 300 : 0
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 50
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + tax + shipping - discount

  if (cartWithDetails.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-10">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added anything to your cart yet. Explore our products and find something you love."
          actionLabel="Start Shopping"
          onAction={() => navigate('/products')}
        />
      </div>
    )
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-1" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Shopping Cart</h1>
      <p className="text-sm text-gray-500 mb-6">{cartWithDetails.length} {cartWithDetails.length===1 ? 'item' : 'items'} in your cart</p>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {cartWithDetails.map(ci => (
            <div key={ci.product_id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4">
              <Link to={`/products/${ci.product.product_id}`} className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                <img src={ci.product.primary_image} alt={ci.product.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${ci.product.product_id}`} className="font-semibold text-gray-900 text-sm leading-tight hover:text-indigo-600 line-clamp-2">{ci.product.name}</Link>
                <p className="text-xs text-gray-500 mt-1">{ci.product.category_name} • SKU: {ci.product.sku}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="font-bold text-gray-900 text-sm">{formatPrice(ci.unit_price)}</span>
                  {ci.product.base_price > ci.unit_price && <span className="text-xs text-gray-400 line-through">{formatPrice(ci.product.base_price)}</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ci.product.available_quantity > 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{ci.product.available_quantity > 10 ? 'In Stock' : 'Low Stock'}</span>
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-xl p-1">
                    <button onClick={() => updateQuantity(ci.product_id, ci.quantity - 1)} className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-lg transition border border-transparent hover:border-gray-200">
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{ci.quantity}</span>
                    <button onClick={() => updateQuantity(ci.product_id, ci.quantity + 1)} className="w-7 h-7 flex items-center justify-center hover:bg-white rounded-lg transition border border-transparent hover:border-gray-200">
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 ml-auto">{formatPrice(ci.quantity * ci.unit_price)}</span>
                </div>
              </div>
              <button onClick={() => { removeFromCart(ci.product_id); addToast('Removed from cart','info')}} className="self-start p-2 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-xl transition">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="flex gap-3">
            <Link to="/products" className="flex-1">
              <Button variant="secondary" className="w-full">Continue Shopping</Button>
            </Link>
            <Button variant="ghost" onClick={() => { if (confirm('Clear cart?')) { cartWithDetails.forEach(ci => removeFromCart(ci.product_id)); addToast('Cart cleared','info')}}} className="text-red-600 hover:bg-red-50">
              Clear Cart
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-[140px] space-y-4">
            <h3 className="font-bold text-gray-900">Order Summary</h3>

            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input placeholder="Coupon code" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50" />
              </div>
              <Button size="sm" variant="secondary" onClick={() => addToast('Coupon feature is UI-only in Phase 1','info')}>Apply</Button>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-amber-800">Try: WELCOME20, FLAT300, BIGSALE50</p>
            </div>

            <div className="space-y-3 text-sm pt-2">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium text-gray-900">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Discount</span><span className="font-medium text-emerald-600">-{formatPrice(discount)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className={`font-medium ${shipping===0 ? 'text-emerald-600' : 'text-gray-900'}`}>{shipping===0 ? 'Free' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Tax (18% GST)</span><span className="font-medium text-gray-900">{formatPrice(tax)}</span></div>
              <div className="h-px bg-gray-100" />
              <div className="flex justify-between text-base"><span className="font-bold text-gray-900">Total</span><span className="font-extrabold text-gray-900">{formatPrice(total)}</span></div>
              <p className="text-xs text-gray-400">Shipping & taxes calculated at checkout</p>
            </div>

            <Button onClick={() => navigate('/checkout')} className="w-full !py-3 text-base">
              Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <p className="text-xs text-center text-gray-400">Secure checkout • 100% safe payment</p>

            <div className="flex items-center justify-center gap-2 pt-2 opacity-60">
              <span className="text-xs font-medium text-gray-500">We accept</span>
              <div className="flex gap-1">
                {['VISA','MC','UPI','COD'].map(m => <span key={m} className="px-2 py-1 bg-gray-50 border border-gray-200 rounded text-[10px] font-bold text-gray-600">{m}</span>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
