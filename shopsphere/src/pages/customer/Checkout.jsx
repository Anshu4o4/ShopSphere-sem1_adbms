import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MapPin, CreditCard, Smartphone, Banknote, Tag, Lock, ChevronLeft, Check } from 'lucide-react'
import Button from '../../components/common/Button'
import Input, { Select } from '../../components/common/Input'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../components/common/Toast'
import { addresses, getEnrichedProducts } from '../../data/mockData'
import { formatPrice } from '../../utils/format'

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, clearCart } = useCart()
  const { addToast } = useToast()
  const [selectedAddress, setSelectedAddress] = useState(addresses[0].address_id)
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [coupon, setCoupon] = useState('')
  const [discount, setDiscount] = useState(0)
  const [placing, setPlacing] = useState(false)

  const enriched = getEnrichedProducts()
  const cartItems = items.map(ci => ({ ...ci, product: enriched.find(p => p.product_id === ci.product_id) })).filter(i => i.product)

  if (cartItems.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 py-16 text-center">
        <h2 className="text-xl font-bold">Your cart is empty</h2>
        <p className="text-gray-500 mt-2">Add items to proceed to checkout.</p>
        <Link to="/products" className="inline-flex mt-6 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold">Browse Products</Link>
      </div>
    )
  }

  const shipping = subtotal > 999 ? 0 : 50
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + tax + shipping - discount

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase()
    if (code === 'WELCOME20') { setDiscount(Math.min(Math.round(subtotal*0.2),500)); addToast('Coupon applied: 20% off (max ₹500)','success')}
    else if (code === 'FLAT300' && subtotal >= 1999) { setDiscount(300); addToast('Coupon applied: Flat ₹300 off','success')}
    else if (code === 'BIGSALE50' && subtotal >= 2999) { setDiscount(Math.min(Math.round(subtotal*0.5),1000)); addToast('Coupon applied: 50% off (max ₹1000)','success')}
    else { addToast('Invalid coupon or minimum order not met','error')}
  }

  const handlePlaceOrder = () => {
    setPlacing(true)
    setTimeout(() => {
      addToast('Order placed successfully! Order ID: ORD-' + Date.now().toString().slice(-6), 'success')
      clearCart()
      navigate('/orders')
    }, 1500)
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to Cart
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-6" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">1</span>
              Delivery Address
              <span className="ml-auto text-xs font-normal text-gray-500">{addresses.length} saved addresses</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {addresses.slice(0,2).map(addr => (
                <label key={addr.address_id} className={`relative p-4 rounded-xl border-2 cursor-pointer transition text-sm ${selectedAddress===addr.address_id ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}>
                  <input type="radio" name="address" checked={selectedAddress===addr.address_id} onChange={() => setSelectedAddress(addr.address_id)} className="absolute top-4 right-4" />
                  <div className="flex items-center gap-2 mb-2 pr-6">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="font-semibold text-gray-900">{addr.full_name}</span>
                    {addr.is_default && <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-medium">Default</span>}
                  </div>
                  <p className="text-gray-600 leading-relaxed">{addr.address_line1}, {addr.address_line2 ? addr.address_line2 + ', ' : ''}{addr.city}, {addr.state} - {addr.postal_code}</p>
                  <p className="text-gray-500 mt-1">{addr.phone}</p>
                  <span className="inline-block mt-2 text-xs font-medium px-2 py-1 bg-white border border-gray-200 rounded-full capitalize">{addr.type}</span>
                </label>
              ))}
            </div>
            <button onClick={() => addToast('Add new address — UI only in Phase 1','info')} className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700">+ Add new address</button>
          </div>

          {/* Order Summary Items */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">2</span>
              Order Items ({cartItems.length})
            </h3>
            <div className="space-y-3">
              {cartItems.map(ci => (
                <div key={ci.product_id} className="flex gap-3 py-3 border-b border-gray-50 last:border-0">
                  <img src={ci.product.primary_image} alt={ci.product.name} className="w-16 h-16 rounded-xl object-cover bg-gray-50 border border-gray-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">{ci.product.name}</p>
                    <p className="text-xs text-gray-500">Qty: {ci.quantity} × {formatPrice(ci.unit_price)}</p>
                  </div>
                  <span className="font-semibold text-sm text-gray-900">{formatPrice(ci.quantity * ci.unit_price)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">3</span>
              Payment Method
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { id: 'card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, Rupay' },
                { id: 'upi', label: 'UPI', icon: Smartphone, desc: 'GPay, PhonePe, Paytm' },
                { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay on delivery' },
              ].map(m => {
                const Icon = m.icon
                const active = paymentMethod === m.id
                return (
                  <label key={m.id} className={`p-4 rounded-xl border-2 cursor-pointer transition ${active ? 'border-indigo-600 bg-indigo-50/50' : 'border-gray-200 hover:border-gray-300'}`}>
                    <input type="radio" name="payment" checked={active} onChange={() => setPaymentMethod(m.id)} className="sr-only" />
                    <Icon className={`w-6 h-6 mb-2 ${active ? 'text-indigo-600' : 'text-gray-500'}`} />
                    <p className="font-medium text-sm text-gray-900">{m.label}</p>
                    <p className="text-xs text-gray-500">{m.desc}</p>
                    {active && <span className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-indigo-600"><Check className="w-3 h-3" /> Selected</span>}
                  </label>
                )
              })}
            </div>

            {paymentMethod === 'card' && (
              <div className="mt-6 grid sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <div className="sm:col-span-2"><Input label="Card Number" placeholder="1234 5678 9012 3456" /></div>
                <Input label="Expiry (MM/YY)" placeholder="MM / YY" />
                <Input label="CVV" placeholder="123" />
                <div className="sm:col-span-2"><Input label="Name on Card" placeholder="Rahul Sharma" /></div>
                <p className="sm:col-span-2 text-xs text-gray-500 flex items-center gap-1"><Lock className="w-3 h-3" /> Your payment is secure and encrypted. UI-only in Phase 1.</p>
              </div>
            )}
            {paymentMethod === 'upi' && (
              <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <Input label="UPI ID" placeholder="yourname@upi" icon={Smartphone} />
                <p className="text-xs text-gray-500 mt-2">You will receive a payment request on your UPI app.</p>
              </div>
            )}
            {paymentMethod === 'cod' && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm font-medium text-amber-800">Cash on Delivery available</p>
                <p className="text-xs text-amber-700 mt-1">Please keep exact change ready. An extra ₹30 COD fee may apply.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-[90px] space-y-4">
            <h3 className="font-bold text-gray-900">Price Details</h3>

            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input value={coupon} onChange={e => setCoupon(e.target.value)} placeholder="Coupon code" className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-300" />
              </div>
              <Button size="sm" variant="secondary" onClick={applyCoupon}>Apply</Button>
            </div>
            {discount > 0 && <p className="text-xs font-medium text-emerald-600">✓ Coupon discount of {formatPrice(discount)} applied!</p>}

            <div className="space-y-3 text-sm pt-2">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal ({cartItems.reduce((s,i)=>s+i.quantity,0)} items)</span><span className="font-medium">{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Discount</span><span className="font-medium text-emerald-600">-{formatPrice(discount)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Delivery</span><span className={shipping===0?'text-emerald-600 font-medium':'font-medium'}>{shipping===0?'Free':formatPrice(shipping)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">GST (18%)</span><span className="font-medium">{formatPrice(tax)}</span></div>
              <div className="h-px bg-gray-100" />
              <div className="flex justify-between text-base"><span className="font-bold">Total Payable</span><span className="font-extrabold">{formatPrice(total)}</span></div>
            </div>

            <Button onClick={handlePlaceOrder} loading={placing} className="w-full !py-3 text-base">
              <Lock className="w-4 h-4 mr-2" /> Place Order • {formatPrice(total)}
            </Button>
            <p className="text-xs text-center text-gray-400">By placing order, you agree to our Terms & Privacy Policy</p>

            <div className="bg-gray-50 rounded-xl p-3 flex items-start gap-2 border border-gray-100">
              <Lock className="w-4 h-4 text-gray-500 mt-0.5" />
              <p className="text-xs text-gray-600 leading-relaxed"><span className="font-semibold">100% Secure Payments</span> — All transactions are encrypted. This is a Phase 1 UI demo; no real payment will be processed.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
