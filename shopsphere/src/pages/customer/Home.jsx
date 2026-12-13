import { Link } from 'react-router-dom'
import { ArrowRight, Truck, Shield, RotateCcw, Headphones, Star, TrendingUp, Sparkles } from 'lucide-react'
import ProductCard from '../../components/products/ProductCard'
import CategoryCard from '../../components/products/CategoryCard'
import Button from '../../components/common/Button'
import { categories, getEnrichedProducts } from '../../data/mockData'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../../components/common/Toast'

export default function Home() {
  const { addToast } = useToast()
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const enriched = getEnrichedProducts()
  const featured = enriched.filter(p => p.is_featured).slice(0, 8)
  const bestSellers = [...enriched].sort((a,b) => b.rating - a.rating).slice(0, 4)
  const newArrivals = [...enriched].sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 4)

  const handleAddToCart = (product) => {
    addToCart(product)
    addToast(`${product.name} added to cart`, 'success')
  }
  const handleWishlist = (product) => {
    const was = isWishlisted(product.product_id)
    toggleWishlist(product)
    addToast(was ? 'Removed from wishlist' : 'Added to wishlist', was ? 'info' : 'success')
  }

  return (
    <div className="bg-gray-50">
      {/* Hero */}
      <section className="bg-white">
        <div className="max-w-[1280px] mx-auto px-4 py-6 lg:py-8">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-center bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-700 rounded-[24px] overflow-hidden p-6 lg:p-10 text-white relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
            <div className="relative z-10 space-y-5">
              <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-full text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> New Collection 2024 • Up to 50% OFF
              </span>
              <h1 className="text-4xl lg:text-5xl font-extrabold leading-[1.05] tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>
                Discover Products <br /> You'll Love
              </h1>
              <p className="text-white/80 text-base lg:text-lg max-w-lg leading-relaxed">
                Curated collection of electronics, fashion, home and lifestyle essentials. Quality meets style at ShopSphere.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/products">
                  <Button size="lg" className="!bg-white !text-indigo-700 hover:!bg-gray-100 !rounded-xl !px-7 !shadow-lg">
                    Shop Now <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link to="/products?sort=newest" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md font-semibold hover:bg-white/20 transition text-sm">
                  New Arrivals
                </Link>
              </div>
              <div className="flex items-center gap-6 pt-4 text-sm">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} alt="" className="w-8 h-8 rounded-full border-2 border-white/30" />)}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />)}
                    <span className="font-semibold ml-1">4.8/5</span>
                  </div>
                  <p className="text-xs text-white/70">from 12k+ happy customers</p>
                </div>
              </div>
            </div>
            <div className="relative z-10 hidden lg:block">
              <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700&q=80" alt="Hero" className="rounded-2xl object-cover h-[380px] w-full shadow-2xl" />
              <div className="absolute -bottom-4 -left-4 bg-white text-gray-900 rounded-2xl p-4 shadow-xl flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Truck className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-sm">Fast Delivery</p>
                  <p className="text-xs text-gray-500">Free shipping above ₹999</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Truck, title: 'Free Shipping', desc: 'On orders over ₹999' },
            { icon: Shield, title: 'Secure Payment', desc: '100% safe checkout' },
            { icon: RotateCcw, title: 'Easy Returns', desc: '7-day return policy' },
            { icon: Headphones, title: '24/7 Support', desc: 'Dedicated support' },
          ].map(item => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-gray-700" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-[1280px] mx-auto px-4 py-10">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Shop by Category</h2>
            <p className="text-sm text-gray-500 mt-1">Browse our most popular collections</p>
          </div>
          <Link to="/products" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map(cat => (
            <CategoryCard key={cat.category_id} category={cat} />
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="max-w-[1280px] mx-auto px-4 pb-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif'}}>Featured Products</h2>
            <p className="text-sm text-gray-500">Handpicked just for you</p>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {featured.map(p => (
            <ProductCard key={p.product_id} product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleWishlist} isWishlisted={isWishlisted(p.product_id)} />
          ))}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="max-w-[1280px] mx-auto px-4 pb-10">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <span className="bg-white text-orange-600 text-xs font-bold px-3 py-1 rounded-full">LIMITED TIME</span>
              <h3 className="text-2xl font-extrabold mt-3 leading-tight">Big Sale — Up to 60% OFF</h3>
              <p className="text-white/90 text-sm mt-2 max-w-xs">On electronics & fashion. Use code BIGSALE50 at checkout.</p>
              <Link to="/products" className="inline-flex items-center gap-2 mt-5 bg-white text-orange-600 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-100 transition">
                Shop Sale <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80" alt="" className="absolute right-0 bottom-0 w-40 h-40 object-cover rounded-tl-[40px] opacity-30 hidden sm:block" />
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden">
            <div className="relative z-10">
              <span className="bg-white/15 border border-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">NEW ARRIVAL</span>
              <h3 className="text-2xl font-extrabold mt-3 leading-tight">Summer Collection<br />is Live</h3>
              <p className="text-white/70 text-sm mt-2 max-w-xs">Fresh styles for the season. Free delivery on first order.</p>
              <Link to="/products?sort=newest" className="inline-flex items-center gap-2 mt-5 bg-white text-gray-900 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-100 transition">
                Explore <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="absolute right-6 bottom-6 w-24 h-24 bg-gradient-to-br from-violet-500 to-indigo-500 rounded-2xl opacity-20 rotate-12" />
          </div>
        </div>
      </section>

      {/* Best Sellers & New Arrivals */}
      <section className="max-w-[1280px] mx-auto px-4 pb-10 grid lg:grid-cols-2 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-red-500" />
            <h3 className="font-bold text-gray-900">Best Sellers</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {bestSellers.map(p => (
              <ProductCard key={p.product_id} product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleWishlist} isWishlisted={isWishlisted(p.product_id)} />
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-gray-900">New Arrivals</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {newArrivals.map(p => (
              <ProductCard key={p.product_id} product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleWishlist} isWishlisted={isWishlisted(p.product_id)} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-white border-t border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 py-10">
          <div className="bg-gray-900 rounded-[24px] p-6 lg:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Get 20% off your first order</h3>
              <p className="text-gray-400 text-sm mt-1">Join our mailing list and get exclusive deals & early access.</p>
            </div>
            <form className="flex w-full lg:w-auto gap-2" onSubmit={e => { e.preventDefault(); addToast('Thanks for subscribing! Check your email for 20% OFF code: WELCOME20', 'success')}}>
              <input placeholder="Enter your email" className="flex-1 lg:w-80 px-4 py-3 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <button type="submit" className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition text-sm whitespace-nowrap">Subscribe</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
