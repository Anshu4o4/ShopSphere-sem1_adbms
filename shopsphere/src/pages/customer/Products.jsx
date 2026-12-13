import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../../components/products/ProductCard'
import Button from '../../components/common/Button'
import EmptyState from '../../components/common/EmptyState'
import { categories, getEnrichedProducts } from '../../data/mockData'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'
import { useToast } from '../../components/common/Toast'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addToCart } = useCart()
  const { isWishlisted, toggleWishlist } = useWishlist()
  const { addToast } = useToast()

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || 'all')
  const [priceRange, setPriceRange] = useState([0, 100000])
  const [ratingFilter, setRatingFilter] = useState(0)
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured')
  const [showFilters, setShowFilters] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const perPage = 8

  useEffect(() => {
    setSearch(searchParams.get('search') || '')
    if (searchParams.get('category')) setCategory(searchParams.get('category'))
    if (searchParams.get('sort')) setSortBy(searchParams.get('sort'))
  }, [searchParams])

  const enriched = getEnrichedProducts()

  const filtered = useMemo(() => {
    let result = [...enriched]
    if (search) {
      const q = search.toLowerCase()
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.short_description.toLowerCase().includes(q) || p.category_name.toLowerCase().includes(q))
    }
    if (category !== 'all') {
      result = result.filter(p => p.category_slug === category)
    }
    result = result.filter(p => {
      const price = p.sale_price ?? p.base_price
      return price >= priceRange[0] && price <= priceRange[1]
    })
    if (ratingFilter > 0) {
      result = result.filter(p => (p.rating || 0) >= ratingFilter)
    }
    // sort
    if (sortBy === 'price_asc') result.sort((a,b) => (a.sale_price ?? a.base_price) - (b.sale_price ?? b.base_price))
    else if (sortBy === 'price_desc') result.sort((a,b) => (b.sale_price ?? b.base_price) - (a.sale_price ?? a.base_price))
    else if (sortBy === 'rating') result.sort((a,b) => b.rating - a.rating)
    else if (sortBy === 'newest') result.sort((a,b) => new Date(b.created_at) - new Date(a.created_at))
    else if (sortBy === 'featured') result.sort((a,b) => Number(b.is_featured) - Number(a.is_featured))
    return result
  }, [enriched, search, category, priceRange, ratingFilter, sortBy])

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((currentPage-1)*perPage, currentPage*perPage)

  useEffect(() => { setCurrentPage(1) }, [search, category, priceRange, ratingFilter, sortBy])

  const handleAddToCart = (product) => {
    addToCart(product)
    addToast(`${product.name} added to cart`, 'success')
  }
  const handleWishlist = (product) => {
    const was = isWishlisted(product.product_id)
    toggleWishlist(product)
    addToast(was ? 'Removed from wishlist' : 'Added to wishlist', was ? 'info' : 'success')
  }

  const clearFilters = () => {
    setSearch(''); setCategory('all'); setPriceRange([0,100000]); setRatingFilter(0); setSortBy('featured'); setSearchParams({})
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link to="/" className="hover:text-gray-900">Home</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Products</span>
        {category !== 'all' && <><span>/</span><span className="text-gray-900 font-medium capitalize">{category}</span></>}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters desktop */}
        <aside className={`lg:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-[140px] space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2"><SlidersHorizontal className="w-4 h-4" /> Filters</h3>
              <button onClick={clearFilters} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">Clear all</button>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900 mb-2">Category</p>
              <div className="space-y-1">
                <label className="flex items-center gap-2 py-1 cursor-pointer">
                  <input type="radio" name="cat" checked={category==='all'} onChange={() => setCategory('all')} className="text-indigo-600" />
                  <span className="text-sm text-gray-700">All Categories</span>
                </label>
                {categories.map(cat => (
                  <label key={cat.category_id} className="flex items-center gap-2 py-1 cursor-pointer">
                    <input type="radio" name="cat" checked={category===cat.slug} onChange={() => setCategory(cat.slug)} className="text-indigo-600" />
                    <span className="text-sm text-gray-700">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900 mb-2">Price Range</p>
              <div className="flex items-center gap-2">
                <input type="number" value={priceRange[0]} onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])} placeholder="Min" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
                <span className="text-gray-400">—</span>
                <input type="number" value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])} placeholder="Max" className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm" />
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {[[0,2000],[2000,10000],[10000,30000],[30000,100000]].map(([min,max]) => (
                  <button key={min} onClick={() => setPriceRange([min,max])} className={`px-3 py-1 rounded-full text-xs border ${priceRange[0]===min && priceRange[1]===max ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
                    ₹{min/1000}k - ₹{max/1000}k
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-900 mb-2">Rating</p>
              <div className="space-y-1">
                {[4,3,2,1].map(r => (
                  <label key={r} className="flex items-center gap-2 py-1 cursor-pointer">
                    <input type="radio" name="rating" checked={ratingFilter===r} onChange={() => setRatingFilter(r)} className="text-indigo-600" />
                    <span className="text-sm text-gray-700">{r}★ & above</span>
                  </label>
                ))}
                <label className="flex items-center gap-2 py-1 cursor-pointer">
                  <input type="radio" name="rating" checked={ratingFilter===0} onChange={() => setRatingFilter(0)} className="text-indigo-600" />
                  <span className="text-sm text-gray-700">All ratings</span>
                </label>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 transition"
              />
              {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium">
                <SlidersHorizontal className="w-4 h-4" /> Filters
              </button>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-300">
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Rating</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">{filtered.length} products found {search && <>for "<span className="font-medium text-gray-900">{search}</span>"</>}</p>
            {(search || category!=='all' || ratingFilter!==0 || priceRange[0]!==0 || priceRange[1]!==100000) && (
              <button onClick={clearFilters} className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"><X className="w-3 h-3" /> Clear filters</button>
            )}
          </div>

          {paginated.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No products found"
              description="Try adjusting your filters or search query to find what you're looking for."
              actionLabel="Clear Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {paginated.map(p => (
                  <ProductCard key={p.product_id} product={p} onAddToCart={handleAddToCart} onToggleWishlist={handleWishlist} isWishlisted={isWishlisted(p.product_id)} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button variant="secondary" size="sm" disabled={currentPage===1} onClick={() => setCurrentPage(p => p-1)}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i+1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 rounded-xl text-sm font-medium transition ${currentPage===page ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'}`}
                    >
                      {page}
                    </button>
                  ))}
                  <Button variant="secondary" size="sm" disabled={currentPage===totalPages} onClick={() => setCurrentPage(p => p+1)}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
