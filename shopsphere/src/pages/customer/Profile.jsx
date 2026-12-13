import { useState } from 'react'
import { User, MapPin, Package, Heart, Settings, LogOut, Edit, Save } from 'lucide-react'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import ProductCard from '../../components/products/ProductCard'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../components/common/Toast'
import { addresses, orders, getEnrichedProducts } from '../../data/mockData'
import { useWishlist } from '../../context/WishlistContext'
import { useCart } from '../../context/CartContext'
import { Link } from 'react-router-dom'

export default function Profile() {
  const { user, logout } = useAuth()
  const { addToast } = useToast()
  const [tab, setTab] = useState('personal')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    full_name: user?.full_name || 'Rahul Sharma',
    email: user?.email || 'rahul.sharma@gmail.com',
    phone: '9876501234',
  })

  const wishlistCtx = useWishlist()
  const { addToCart } = useCart()
  const enriched = getEnrichedProducts()
  const wishlistProducts = enriched.filter(p => wishlistCtx.ids.includes(p.product_id))
  const userOrders = orders.filter(o => o.user_id === 2)
  const userAddresses = addresses.filter(a => a.user_id === 2)

  const tabs = [
    { id: 'personal', label: 'Personal Info', icon: User },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'orders', label: 'Order History', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
            <img src={`https://i.pravatar.cc/150?u=${user?.email || 'rahul'}`} alt={user?.full_name} className="w-20 h-20 rounded-2xl object-cover mx-auto" />
            <h3 className="font-bold text-gray-900 mt-3">{form.full_name}</h3>
            <p className="text-sm text-gray-500">{form.email}</p>
            <Badge variant="success" className="mt-2">Verified Customer</Badge>
            <div className="grid grid-cols-3 gap-3 mt-4 text-center">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="font-bold text-gray-900">{userOrders.length}</p>
                <p className="text-xs text-gray-500">Orders</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="font-bold text-gray-900">{wishlistCtx.count}</p>
                <p className="text-xs text-gray-500">Wishlist</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="font-bold text-gray-900">{userAddresses.length}</p>
                <p className="text-xs text-gray-500">Addresses</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-2">
            {tabs.map(t => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition ${active ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              )
            })}
            <button onClick={() => { logout(); addToast('Logged out','info')}} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 mt-2">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          {tab === 'personal' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Personal Information</h2>
                <Button variant={editing ? 'primary' : 'secondary'} size="sm" onClick={() => {
                  if (editing) addToast('Profile updated (mock)','success')
                  setEditing(!editing)
                }}>
                  {editing ? <><Save className="w-4 h-4 mr-1.5" /> Save</> : <><Edit className="w-4 h-4 mr-1.5" /> Edit</>}
                </Button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Full Name" value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} disabled={!editing} />
                <Input label="Email" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} disabled={!editing} />
                <Input label="Phone" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} disabled={!editing} />
                <Input label="Member Since" value="15 Feb 2024" disabled />
              </div>

              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                <h4 className="font-semibold text-indigo-900 text-sm">Account Status</h4>
                <div className="mt-2 space-y-1 text-sm text-indigo-700">
                  <p>✓ Email verified</p>
                  <p>✓ Phone verified</p>
                  <p>Role: Customer • Active</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Saved Addresses</h2>
                <Button size="sm" onClick={() => addToast('Add address — UI only','info')}>+ Add Address</Button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {userAddresses.map(addr => (
                  <div key={addr.address_id} className="border border-gray-200 rounded-2xl p-4 relative">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <span className="font-semibold text-sm text-gray-900">{addr.full_name}</span>
                      {addr.is_default && <Badge variant="success">Default</Badge>}
                      <span className="text-xs px-2 py-1 bg-gray-50 border border-gray-200 rounded-full capitalize ml-auto">{addr.type}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">{addr.address_line1}, {addr.address_line2 && addr.address_line2 + ', '}{addr.city}, {addr.state} - {addr.postal_code}</p>
                    <p className="text-sm text-gray-500 mt-1">{addr.phone}</p>
                    <div className="flex gap-2 mt-3">
                      <Button variant="secondary" size="sm" onClick={() => addToast('Edit address — UI only','info')}>Edit</Button>
                      <Button variant="ghost" size="sm" className="text-red-600" onClick={() => addToast('Remove address — UI only','info')}>Remove</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Order History</h2>
              {userOrders.length === 0 ? (
                <EmptyState icon={Package} title="No orders yet" description="Your order history will appear here." />
              ) : (
                <div className="space-y-3">
                  {userOrders.map(o => (
                    <Link key={o.order_id} to={`/orders/${o.order_id}`} className="block border border-gray-200 rounded-2xl p-4 hover:border-gray-300 hover:shadow-sm transition">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-bold text-gray-900">{o.order_number}</p>
                          <p className="text-xs text-gray-500">{new Date(o.created_at).toLocaleDateString()} • {(o.total_amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</p>
                        </div>
                        <Badge variant={o.status==='delivered'?'success':o.status==='cancelled'?'danger':o.status==='shipped'?'info':'warning'}>{o.status}</Badge>
                      </div>
                      <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                        <span>Payment: {o.payment_status}</span>
                        <span className="font-medium text-indigo-600">View details →</span>
                      </div>
                    </Link>
                  ))}
                  <Link to="/orders" className="block text-center text-sm font-medium text-indigo-600 hover:text-indigo-700 py-2">View all orders</Link>
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Wishlist ({wishlistProducts.length})</h2>
              {wishlistProducts.length === 0 ? (
                <EmptyState icon={Heart} title="Your wishlist is empty" description="Save items you love to your wishlist." actionLabel="Browse Products" onAction={() => window.location.href='/products'} />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {wishlistProducts.map(p => (
                    <ProductCard key={p.product_id} product={p} onAddToCart={(prod) => { addToCart(prod); addToast('Added to cart','success')}} onToggleWishlist={(prod) => wishlistCtx.toggleWishlist(prod)} isWishlisted={true} />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-gray-900">Account Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                  <div>
                    <p className="font-medium text-sm text-gray-900">Email Notifications</p>
                    <p className="text-xs text-gray-500">Receive order updates via email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" defaultChecked className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-indigo-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                  <div>
                    <p className="font-medium text-sm text-gray-900">SMS Notifications</p>
                    <p className="text-xs text-gray-500">Get shipping updates via SMS</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:ring-4 peer-focus:ring-indigo-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                <div className="p-4 border border-red-200 bg-red-50 rounded-xl">
                  <p className="font-medium text-sm text-red-800">Danger Zone</p>
                  <p className="text-xs text-red-600 mt-1">Permanently delete your account and all data.</p>
                  <Button variant="danger" size="sm" className="mt-3" onClick={() => addToast('Account deletion is disabled in demo','error')}>Delete Account</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
