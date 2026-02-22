import React from 'react'
import { Star } from 'lucide-react'

export default function StarRating({ rating = 0, count = null, size = 'md' }) {
  const sizeMap = {
    sm: 14,
    md: 16,
    lg: 20,
  }
  const iconSize = sizeMap[size] || 16

  return (
    <div className="flex items-center gap-1">
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={iconSize}
            className={i < Math.round(rating) ? 'fill-gold text-gold' : 'text-light-gray'}
          />
        ))}
      </div>
      {count !== null && <span className="text-sm text-text-dark ml-1">({count})</span>}
      <span className="text-sm text-text-dark ml-1">{rating.toFixed(1)}</span>
    </div>
  )
}
