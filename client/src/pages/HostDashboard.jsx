import React, { useState, useEffect } from 'react'
import { TrendingUp, Calendar, Home, DollarSign } from 'lucide-react'
import { api } from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function HostDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await api.get('/hosts/dashboard')
        setData(response)
      } catch (err) {
        console.error('Failed to load data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) return <LoadingSpinner />

  const occupancyPercent = data?.occupancyRate || 65

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8">
        <h1 className="text-3xl font-bold">Host Dashboard</h1>
        <p className="text-white/70 mt-1">Manage your properties and earnings</p>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Revenue Overview */}
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-text-dark/70 text-sm mb-2">This Month Revenue</p>
            <h2 className="text-3xl font-bold text-gold mb-1">
              ₦{data?.thisMonthRevenue?.toLocaleString() || '0'}
            </h2>
            <p className="text-xs text-success-green">+12% from last month</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-text-dark/70 text-sm mb-2">Total Revenue</p>
            <h2 className="text-3xl font-bold text-navy">
              ₦{data?.totalRevenue?.toLocaleString() || '0'}
            </h2>
            <p className="text-xs text-text-dark/50">All time</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-text-dark/70 text-sm mb-2">Commission Rate</p>
            <h2 className="text-2xl font-bold text-text-dark">
              {data?.commissionRate || 15}%
            </h2>
            <p className="text-xs text-text-dark/50">Per booking</p>
          </div>
        </div>

        {/* Occupancy Meter */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-text-dark">Occupancy Rate</h3>
            <span className="text-2xl font-bold text-gold">{occupancyPercent}%</span>
          </div>
          <div className="w-full h-3 bg-light-gray rounded-full overflow-hidden">
            <div
              className="h-full bg-gold transition-all"
              style={{ width: `${occupancyPercent}%` }}
            ></div>
          </div>
          <p className="text-xs text-text-dark/50 mt-2">
            Your properties are {occupancyPercent}% booked this month
          </p>
        </div>

        {/* Subflex Info */}
        {data?.subflexTier && (
          <div className="bg-gradient-to-br from-navy/5 to-gold/5 rounded-lg p-4 border border-gold/20">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-text-dark">Subflex Partner Status</h3>
              <span className="bg-gold text-navy px-3 py-1 rounded-full text-xs font-bold capitalize">
                {data.subflexTier}
              </span>
            </div>
            <p className="text-sm text-text-dark/70">
              You're earning extra visibility and commissions as a Subflex partner property
            </p>
          </div>
        )}

        {/* Properties */}
        <div>
          <h3 className="font-bold text-text-dark mb-4 text-lg">Your Properties</h3>
          {data?.properties && data.properties.length > 0 ? (
            <div className="space-y-3">
              {data.properties.map((property) => (
                <div key={property.id} className="bg-white rounded-lg p-4 shadow-sm">
                  <div className="flex gap-3">
                    <div className="w-20 h-20 bg-light-gray rounded-lg flex-shrink-0"></div>
                    <div className="flex-1">
                      <h4 className="font-bold text-text-dark">{property.name}</h4>
                      <p className="text-xs text-text-dark/70 mb-2">{property.city}</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <p className="text-text-dark/50">Bookings</p>
                          <p className="font-bold text-text-dark">{property.bookings}</p>
                        </div>
                        <div>
                          <p className="text-text-dark/50">Revenue</p>
                          <p className="font-bold text-gold">
                            ₦{(property.revenue / 1000).toFixed(0)}K
                          </p>
                        </div>
                        <div>
                          <p className="text-text-dark/50">Rating</p>
                          <p className="font-bold text-text-dark">{property.rating}⭐</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-light-gray rounded-lg">
              <Home size={32} className="mx-auto text-text-dark/30 mb-2" />
              <p className="text-text-dark/70">No properties yet</p>
            </div>
          )}
        </div>

        {/* Recent Bookings */}
        <div>
          <h3 className="font-bold text-text-dark mb-4 text-lg">Recent Bookings</h3>
          {data?.recentBookings && data.recentBookings.length > 0 ? (
            <div className="space-y-3">
              {data.recentBookings.map((booking, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-light-gray rounded-lg">
                  <div>
                    <p className="font-medium text-text-dark">{booking.guestName}</p>
                    <p className="text-xs text-text-dark/70">{booking.propertyName}</p>
                    <p className="text-xs text-text-dark/50 mt-1">
                      {new Date(booking.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gold">₦{booking.amount.toLocaleString()}</p>
                    <p className={`text-xs font-bold mt-1 ${
                      booking.status === 'completed'
                        ? 'text-success-green'
                        : 'text-gold'
                    }`}>
                      {booking.status?.toUpperCase()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-light-gray rounded-lg">
              <Calendar size={32} className="mx-auto text-text-dark/30 mb-2" />
              <p className="text-text-dark/70">No recent bookings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
