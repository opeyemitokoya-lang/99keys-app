import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MapPin, Bed, Bath, Wifi } from 'lucide-react'
import StarRating from './StarRating'

export default function PropertyCard({ property }) {
  const [isSaved, setIsSaved] = useState(false)

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Link to={`/property/${property.id}`} className="block transition-transform duration-200 hover:scale-105">
      <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
        {/* Image */}
        <div className="relative h-48 bg-light-gray overflow-hidden">
          <img
            src={property.images?.[0] || 'https://via.placeholder.com/300x200'}
            alt={property.name}
            className="w-full h-full object-cover"
          />
          {/* Gradient overlay with price */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end justify-between p-3">
            <div className="text-white">
              <p className="text-2xl font-bold">{formatPrice(property.pricePerNight)}</p>
              <p className="text-sm">per night</p>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault()
                setIsSaved(!isSaved)
              }}
              className="p-2 bg-white/20 hover:bg-white/40 rounded-full transition-colors backdrop-blur-sm"
            >
              <Heart
                size={20}
                className={isSaved ? 'fill-red-500 text-red-500' : 'text-white'}
              />
            </button>
          </div>

          {/* Subflex badge */}
          {property.isSubflexPartner && (
            <div className="absolute top-3 left-3 bg-gold text-navy px-2 py-1 rounded-full text-xs font-bold">
              Subflex Partner
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <h3 className="font-bold text-text-dark mb-1 line-clamp-1">{property.name}</h3>

          <div className="flex items-center gap-1 text-sm text-text-dark mb-2">
            <MapPin size={14} className="text-gold" />
            <span className="line-clamp-1">{property.city}</span>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <StarRating rating={property.rating || 4.5} size="sm" />
          </div>

          {/* Quick stats */}
          <div className="flex gap-3 text-xs text-text-dark">
            <div className="flex items-center gap-1">
              <Bed size={14} />
              <span>{property.bedrooms}</span>
            </div>
            <div className="flex items-center gap-1">
              <Bath size={14} />
              <span>{property.bathrooms}</span>
            </div>
            {property.amenities?.includes('WiFi') && (
              <div className="flex items-center gap-1">
                <Wifi size={14} />
                <span>WiFi</span>
              </div>
            )}
          </div>

          {/* Member price */}
          {property.memberPrice && property.memberPrice < property.pricePerNight && (
            <div className="mt-2 pt-2 border-t border-light-gray text-xs">
              <p className="text-success-green font-bold">
                Member: {formatPrice(property.memberPrice)}/night
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
