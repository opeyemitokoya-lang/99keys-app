import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Bed, Bath, Users, Wifi, Car, Zap, Shield } from 'lucide-react'
import { api } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import BookingModal from '../components/BookingModal'
import StarRating from '../components/StarRating'
import LoadingSpinner from '../components/LoadingSpinner'

export default function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showBooking, setShowBooking] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const loadProperty = async () => {
      try {
        const response = await api.get(`/properties/${id}`)
        setProperty(response.property)
      } catch (err) {
        console.error('Failed to load property:', err)
      } finally {
        setLoading(false)
      }
    }
    loadProperty()
  }, [id])

  if (loading) return <LoadingSpinner />
  if (!property) return <div className="text-center py-12 pb-32">Property not found</div>

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const images = property.images || ['https://via.placeholder.com/400x300']
  const amenityIcons = {
    'WiFi': Wifi,
    'Parking': Car,
    'AC': Zap,
    'Security': Shield,
  }

  const handleBook = async (bookingData) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      await api.post('/bookings', bookingData)
      alert('Booking successful!')
    } catch (err) {
      console.error('Booking failed:', err)
    }
  }

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-light-gray p-4 flex items-center justify-between z-30">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-light-gray rounded-lg">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-lg font-bold flex-1 text-center">{property.name}</h1>
        <div className="w-10"></div>
      </div>

      {/* Image Gallery */}
      <div className="relative h-80 bg-light-gray">
        <img
          src={images[currentImageIndex]}
          alt="Property"
          className="w-full h-full object-cover"
        />

        {/* Navigation buttons */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImageIndex((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setCurrentImageIndex((i) => (i + 1) % images.length)}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentImageIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === currentImageIndex ? 'bg-white w-6' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Title & Rating */}
        <div>
          <div className="flex items-start justify-between mb-2">
            <div>
              <h1 className="text-2xl font-bold text-text-dark">{property.name}</h1>
              <p className="text-sm text-text-dark/70">
                {property.address}, {property.city}
              </p>
            </div>
          </div>
          <StarRating rating={property.rating || 4.5} count={property.reviewCount || 0} />
        </div>

        {/* Host Info */}
        <div className="flex items-center gap-3 p-3 bg-light-gray rounded-lg">
          <div className="w-12 h-12 bg-gold rounded-full"></div>
          <div className="flex-1">
            <p className="font-medium text-text-dark">{property.hostName}</p>
            <p className="text-xs text-text-dark/70">Superhosts on 99Keys</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-light-gray p-3 rounded-lg text-center">
            <Bed size={20} className="mx-auto mb-1 text-gold" />
            <p className="text-sm font-bold text-text-dark">{property.bedrooms}</p>
            <p className="text-xs text-text-dark/70">Beds</p>
          </div>
          <div className="bg-light-gray p-3 rounded-lg text-center">
            <Bath size={20} className="mx-auto mb-1 text-gold" />
            <p className="text-sm font-bold text-text-dark">{property.bathrooms}</p>
            <p className="text-xs text-text-dark/70">Baths</p>
          </div>
          <div className="bg-light-gray p-3 rounded-lg text-center">
            <Users size={20} className="mx-auto mb-1 text-gold" />
            <p className="text-sm font-bold text-text-dark">{property.maxGuests}</p>
            <p className="text-xs text-text-dark/70">Guests</p>
          </div>
          <div className="bg-light-gray p-3 rounded-lg text-center">
            <Wifi size={20} className="mx-auto mb-1 text-gold" />
            <p className="text-sm font-bold text-text-dark">WiFi</p>
            <p className="text-xs text-text-dark/70">Free</p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h2 className="font-bold text-text-dark mb-2">About</h2>
          <p
            className={`text-sm text-text-dark/80 leading-relaxed ${
              !expanded ? 'line-clamp-3' : ''
            }`}
          >
            {property.description}
          </p>
          {property.description?.length > 150 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-gold text-sm font-medium mt-2"
            >
              {expanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>

        {/* Amenities */}
        <div>
          <h2 className="font-bold text-text-dark mb-3">Amenities</h2>
          <div className="grid grid-cols-2 gap-3">
            {property.amenities?.slice(0, 8).map((amenity, i) => {
              const IconComponent = amenityIcons[amenity] || Wifi
              return (
                <div key={i} className="flex items-center gap-2 p-3 bg-light-gray rounded-lg">
                  <IconComponent size={18} className="text-gold" />
                  <span className="text-sm text-text-dark">{amenity}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-navy text-white p-4 rounded-lg space-y-3">
          <div>
            <p className="text-white/80 text-sm">Price per night</p>
            <p className="text-3xl font-bold">{formatPrice(property.pricePerNight)}</p>
          </div>
          {property.memberPrice && (
            <div className="pt-3 border-t border-white/20">
              <p className="text-success-green text-sm font-bold">
                Subflex Member: {formatPrice(property.memberPrice)}/night
              </p>
            </div>
          )}
          <button
            onClick={() => (isAuthenticated ? setShowBooking(true) : navigate('/login'))}
            className="w-full bg-gold text-navy font-bold py-3 rounded-lg hover:opacity-90 transition-opacity mt-4"
          >
            Book This Property
          </button>
        </div>

        {/* Reviews Section */}
        <div>
          <h2 className="font-bold text-text-dark mb-3">Recent Reviews</h2>
          <div className="space-y-3">
            {(property.reviews || []).slice(0, 3).map((review, i) => (
              <div key={i} className="p-3 bg-light-gray rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-text-dark">{review.guestName}</p>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                <p className="text-sm text-text-dark/70">{review.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <BookingModal
          property={property}
          onClose={() => setShowBooking(false)}
          onBook={handleBook}
        />
      )}
    </div>
  )
}
