import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export default function CategoryCard({ category, productCount }) {
  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="group relative overflow-hidden rounded-2xl bg-white border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300"
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-50">
        <img src={category.image_url} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
        <h3 className="font-semibold text-base leading-tight">{category.name}</h3>
        <p className="text-xs text-white/80 mt-1 line-clamp-1">{category.description}</p>
        <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-white/90 group-hover:gap-2 transition-all">
          Explore <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  )
}
