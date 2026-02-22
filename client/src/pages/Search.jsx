import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../utils/api'
import PropertyCard from '../components/PropertyCard'
import SearchFilters from '../components/SearchFilters'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Search() {
  const [searchParams] = useSearchParams()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || '',
    priceRange: null,
    bedrooms: null,
    subflexOnly: false,
    sort: 'recommended',
  })
  const [hasMore, setHasMore] = useState(true)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const loadProperties = async () => {
      try {
        setLoading(true)
        const queryParams = new URLSearchParams()

        if (filters.city) queryParams.append('city', filters.city)
        if (filters.bedrooms) queryParams.append('bedrooms', filters.bedrooms)
        if (filters.priceRange) {
          queryParams.append('minPrice', filters.priceRange[0])
          queryParams.append('maxPrice', filters.priceRange[1])
        }
        if (filters.subflexOnly) queryParams.append('subflexOnly', 'true')
        if (filters.sort) queryParams.append('sort', filters.sort)
        queryParams.append('page', page)
        queryParams.append('limit', 10)

        const response = await api.get(`/properties?${queryParams.toString()}`)
        setProperties(page === 1 ? response.properties : [...properties, ...response.properties])
        setHasMore(response.hasMore)
      } catch (err) {
        console.error('Failed to load properties:', err)
      } finally {
        setLoading(false)
      }
    }

    setPage(1)
    loadProperties()
  }, [filters])

  const handleFilterChange = (filterId) => {
    // Simple toggle for demo - in real app would open a filter modal
    if (filterId === 'subflexOnly') {
      setFilters({ ...filters, subflexOnly: !filters.subflexOnly })
    } else if (filterId === 'city') {
      setFilters({ ...filters, city: filters.city ? '' : 'Lagos' })
    }
  }

  const handleFilterRemove = (filterId) => {
    const newFilters = { ...filters }
    if (filterId === 'city') newFilters.city = ''
    else if (filterId === 'subflexOnly') newFilters.subflexOnly = false
    else if (filterId === 'bedrooms') newFilters.bedrooms = null
    else if (filterId === 'priceRange') newFilters.priceRange = null
    else if (filterId === 'sort') newFilters.sort = 'recommended'
    setFilters(newFilters)
  }

  const loadMore = async () => {
    setPage(page + 1)
  }

  if (loading && properties.length === 0) return <LoadingSpinner />

  return (
    <div className="pb-32">
      {/* Filters */}
      <div className="bg-white border-b border-light-gray sticky top-16 z-30">
        <SearchFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onFilterRemove={handleFilterRemove}
        />
      </div>

      {/* Results */}
      <div className="px-4 py-4">
        <p className="text-sm text-text-dark/70 mb-4">
          {properties.length} properties {filters.city ? `in ${filters.city}` : 'found'}
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {properties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>

        {/* Load More */}
        {hasMore && (
          <button
            onClick={loadMore}
            disabled={loading}
            className="w-full mt-6 py-3 border-2 border-gold text-gold font-bold rounded-lg hover:bg-gold/5 disabled:opacity-50 transition-all"
          >
            {loading ? 'Loading...' : 'Load More'}
          </button>
        )}

        {!hasMore && properties.length > 0 && (
          <p className="text-center text-text-dark/50 py-4 text-sm">No more properties</p>
        )}

        {properties.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-text-dark/70">No properties found</p>
            <p className="text-sm text-text-dark/50 mt-2">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </div>
  )
}
