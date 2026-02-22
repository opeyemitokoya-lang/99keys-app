import React, { useState, useEffect } from 'react'
import { Calendar, MapPin, DollarSign, ChevronRight } from 'lucide-react'
import { api } from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function MyBookings() {
  const [activeTab, setActiveTab] = useState('upcoming')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const response = await api.get(`/bookings?status=${activeTab}`)
        setBookings(response.bookings || [])
      } catch (err) {
        console.error('Failed to load bookings:', err)
      } finally {
        setLoading(false)
      }
    }
    loadBookings()
  }, [activeTab])

  if (loading) return <LoadingSpinner />

  const tabs = [
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'past', label: 'Past' },
    { id: 'cancelled', label: 'Cancelled' },
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-success-green/20 text-success-green'
      case 'pending':
        return 'bg-gold/20 text-gold'
      case 'completed':
        return 'bg-navy/20 text-navy'
      default:
        return 'bg-gray-200 text-gray-700'
    }
  }

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8">
        <h1 className="text-3xl font-bold">My Bookings</h1>
        <p className="text-white/70 mt-1">Manage your short-let stays</p>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-light-gray flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-4 text-center font-medium transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-gold text-gold'
                : 'border-transparent text-text-dark hover:text-gold'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-4 py-6">
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="flex gap-4 p-4">
                  {/* Image */}
                  <div className="w-24 h-24 bg-light-gray rounded-lg flex-shrink-0 overflow-hidden">
                    <img
                      src={booking.propertyImage || 'https://via.placeholder.com/96x96'}
                      alt={booking.propertyName}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Details */}
                  <div className="flex-1">
                    <h3 className="font-bold text-text-dark">{booking.propertyName}</h3>
                    <p className="text-xs text-text-dark/70 flex items-center gap-1 mt-1">
                      <MapPin size={12} />
                      {booking.city}
                    </p>

                    <div className="flex items-center gap-2 mt-3">
                      <div className="flex items-center gap-1 text-xs text-text-dark/70">
                        <Calendar size={12} />
                        {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <p className="font-bold text-gold">
                        ₦{booking.totalPrice?.toLocaleString()}
                      </p>
                      <span className={`px-2 py-1 rounded text-xs font-bold ${getStatusColor(booking.status)}`}>
                        {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="border-t border-light-gray px-4 py-3 flex items-center justify-between">
                  <button className="text-gold text-sm font-medium hover:opacity-70 transition-opacity">
                    View Details
                  </button>
                  <ChevronRight size={16} className="text-text-dark/30" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-light-gray rounded-lg">
            <Calendar size={48} className="mx-auto text-text-dark/20 mb-4" />
            <h3 className="font-bold text-text-dark mb-1">
              {activeTab === 'upcoming' ? 'No Upcoming Bookings' : 'No Bookings'}
            </h3>
            <p className="text-sm text-text-dark/70 mb-6">
              {activeTab === 'upcoming'
                ? 'Your next adventure awaits. Book now!'
                : 'You have no bookings in this category.'}
            </p>
            {activeTab === 'upcoming' && (
              <a href="/search" className="inline-block bg-gold text-navy px-6 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity">
                Search Properties
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
