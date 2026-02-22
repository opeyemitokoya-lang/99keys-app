import React from 'react'
import { X } from 'lucide-react'

export default function SearchFilters({ filters, onFilterChange, onFilterRemove }) {
  const filterChips = [
    {
      id: 'city',
      label: `City: ${filters.city || 'All'}`,
      active: !!filters.city,
    },
    {
      id: 'priceRange',
      label: filters.priceRange
        ? `₦${filters.priceRange[0]}-${filters.priceRange[1]}`
        : 'Price',
      active: !!filters.priceRange,
    },
    {
      id: 'bedrooms',
      label: filters.bedrooms ? `${filters.bedrooms} Bed${filters.bedrooms > 1 ? 's' : ''}` : 'Bedrooms',
      active: !!filters.bedrooms,
    },
    {
      id: 'subflexOnly',
      label: 'Subflex Only',
      active: filters.subflexOnly,
    },
    {
      id: 'sort',
      label: `Sort: ${filters.sort || 'Recommended'}`,
      active: !!filters.sort,
    },
  ]

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 px-4 -mx-4 scrollbar-hide">
      {filterChips.map((chip) => (
        <button
          key={chip.id}
          onClick={() => onFilterChange(chip.id)}
          className={`flex items-center gap-1 px-3 py-2 rounded-full whitespace-nowrap transition-all flex-shrink-0 ${
            chip.active
              ? 'bg-gold text-navy font-medium'
              : 'bg-light-gray text-text-dark hover:bg-light-gray/80'
          }`}
        >
          {chip.label}
          {chip.active && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onFilterRemove(chip.id)
              }}
              className="ml-1 hover:opacity-70"
            >
              <X size={14} />
            </button>
          )}
        </button>
      ))}
    </div>
  )
}
