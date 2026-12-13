import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingCart, Heart, User, Menu, X, LogOut, Package, LayoutDashboard } from 'lucide-react'
import { useState } from 'react'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()
  const { count: cartCount } = useCart()
  const { count: wishlistCount } = useWishlist()
  const { user, logout, isAdmin } = useAuth()

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
  }

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
      {/* Top strip */}
      <div className="bg-gray-900 text-white text-xs">
        <div className="max-w-[1280px] mx-auto px-4 py-2 flex items-center justify-between">
          <p className="hidden sm:block">Free shipping on orders above ₹999 • Easy 7-day returns</p>
          <p className="sm:hidden">Free shipping above ₹999</p>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline opacity-80">Help • Track Order</span>
            {isAdmin && (
              <Link to="/admin" className="flex items-center gap-1 bg-white text-gray-900 px-3 py-1 rounded-full font-semibold hover:bg-gray-100 transition">
                <LayoutDashboard className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4">
        <div className="flex items-center gap-4 h-[64px]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Shop<span className="text-indigo-600">Sphere</span>
            </span>
          </Link>

          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search for products, brands and more..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 transition"
            />
            <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-black transition">Search</button>
          </form>

          {/* Nav icons */}
          <div className="flex items-center gap-1 ml-auto">
            <Link to="/wishlist" className="relative p-2.5 hover:bg-gray-50 rounded-xl transition hidden sm:flex">
              <Heart className="w-5 h-5 text-gray-700" />
              {wishlistCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{wishlistCount}</span>}
            </Link>
            <Link to="/cart" className="relative p-2.5 hover:bg-gray-50 rounded-xl transition">
              <ShoppingCart className="w-5 h-5 text-gray-700" />
              {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">{cartCount}</span>}
            </Link>
            <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block" />
            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/profile" className="flex items-center gap-2 pl-2 pr-3 py-1.5 hover:bg-gray-50 rounded-xl transition">
                  <img src={`https://i.pravatar.cc/100?u=${user.email}`} alt={user.full_name} className="w-7 h-7 rounded-full object-cover" />
                  <span className="text-sm font-medium text-gray-700 hidden lg:block">{user.full_name?.split(' ')[0]}</span>
                </Link>
                <button onClick={logout} className="p-2 hover:bg-gray-50 rounded-xl text-gray-500">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden sm:inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition">
                <User className="w-4 h-4" /> Login
              </Link>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="sm:hidden p-2 hover:bg-gray-50 rounded-xl">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        <form onSubmit={handleSearch} className="md:hidden pb-3 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300 transition"
          />
        </form>
      </div>

      {/* Category nav */}
      <div className="border-t border-gray-100 bg-white hidden lg:block">
        <div className="max-w-[1280px] mx-auto px-4">
          <nav className="flex items-center gap-6 h-10 text-sm">
            <Link to="/products" className="font-semibold text-gray-900 hover:text-indigo-600">All Products</Link>
            <Link to="/products?category=electronics" className="text-gray-600 hover:text-gray-900">Electronics</Link>
            <Link to="/products?category=fashion" className="text-gray-600 hover:text-gray-900">Fashion</Link>
            <Link to="/products?category=home-living" className="text-gray-600 hover:text-gray-900">Home & Living</Link>
            <Link to="/products?category=beauty" className="text-gray-600 hover:text-gray-900">Beauty</Link>
            <Link to="/products?category=sports" className="text-gray-600 hover:text-gray-900">Sports</Link>
            <Link to="/products?category=books" className="text-gray-600 hover:text-gray-900">Books</Link>
            <div className="ml-auto flex items-center gap-4">
              <Link to="/orders" className="text-gray-600 hover:text-gray-900 flex items-center gap-1.5"><Package className="w-4 h-4" /> Orders</Link>
              <Link to="/profile" className="text-gray-600 hover:text-gray-900 hidden sm:flex items-center gap-1.5"><User className="w-4 h-4" /> Profile</Link>
            </div>
          </nav>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
          <Link to="/products" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">All Products</Link>
          <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">Wishlist ({wishlistCount})</Link>
          <Link to="/orders" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">Orders</Link>
          <Link to="/profile" onClick={() => setMobileOpen(false)} className="block py-2 font-medium">Profile</Link>
          {user ? (
            <button onClick={() => { logout(); setMobileOpen(false)}} className="w-full text-left py-2 font-medium text-red-600">Logout</button>
          ) : (
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block bg-indigo-600 text-white text-center py-2.5 rounded-xl font-semibold">Login</Link>
          )}
        </div>
      )}
    </header>
  )
}
