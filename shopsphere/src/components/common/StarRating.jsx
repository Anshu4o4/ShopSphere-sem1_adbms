import { Star } from 'lucide-react'

export default function StarRating({ rating = 0, size = 14, showCount, count, className = '' }) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <div className="flex">
        {[1,2,3,4,5].map(i => (
          <Star
            key={i}
            className={`${i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'} `}
            style={{ width: size, height: size }}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-gray-700 ml-1">{rating.toFixed(1)}</span>
      {showCount && count !== undefined && <span className="text-xs text-gray-400">({count})</span>}
    </div>
  )
}
