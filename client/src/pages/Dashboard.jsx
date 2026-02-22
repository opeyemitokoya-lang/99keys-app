import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Gift, Calendar, Share2, Copy, Check } from 'lucide-react'
import { api } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Dashboard() {
  const { user, subflexTier } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statusRes, bookingsRes, savingsRes] = await Promise.all([
          api.get('/subflex/status'),
          api.get('/bookings?limit=3'),
          api.get('/subflex/savings'),
        ])
        setData({
          status: statusRes,
          bookings: bookingsRes.bookings,
          savings: savingsRes,
        })
      } catch (err) {
        console.error('Failed to load data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  if (loading) return <LoadingSpinner />

  const handleCopy = () => {
    navigator.clipboard.writeText(data?.status?.referralCode || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-white/70 text-sm">Welcome back,</p>
            <h1 className="text-3xl font-bold">{user?.name}</h1>
          </div>
          {subflexTier && (
            <span className="bg-gold text-navy px-3 py-1 rounded-full text-sm font-bold capitalize">
              {subflexTier}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Savings Tracker */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp size={24} className="text-gold" />
            <h2 className="font-bold text-text-dark text-lg">Savings This Year</h2>
          </div>
          <p className="text-4xl font-bold text-gold mb-4">
            ₦{data?.savings?.totalSavings?.toLocaleString() || '0'}
          </p>
          <div className="w-full h-2 bg-light-gray rounded-full overflow-hidden">
            <div
              className="h-full bg-success-green transition-all"
              style={{ width: `${(data?.savings?.savingsPercentage || 0) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs text-text-dark/50 mt-2">
            {Math.round((data?.savings?.savingsPercentage || 0) * 100)}% of annual goal
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-light-gray rounded-lg p-4 text-center">
            <p className="text-xs text-text-dark/70 mb-1">Free Nights</p>
            <p className="text-2xl font-bold text-navy">
              {data?.status?.freeNightsRemaining || 0}/{data?.status?.freeNightsTotal || 4}
            </p>
          </div>
          <div className="bg-light-gray rounded-lg p-4 text-center">
            <p className="text-xs text-text-dark/70 mb-1">Wallet</p>
            <p className="text-2xl font-bold text-gold">
              ₦{data?.status?.walletBalance?.toLocaleString() || '0'}
            </p>
          </div>
          <div className="bg-light-gray rounded-lg p-4 text-center">
            <p className="text-xs text-text-dark/70 mb-1">Bookings</p>
            <p className="text-2xl font-bold text-navy">
              {data?.bookings?.length || 0}
            </p>
          </div>
        </div>

        {/* CTA Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/search"
            className="bg-gold text-navy px-4 py-4 rounded-lg font-bold text-center hover:opacity-90 transition-opacity"
          >
            <Gift size={24} className="mx-auto mb-2" />
            <span className="text-sm block">Book Free Night</span>
          </Link>
          <Link
            to="/wallet"
            className="border-2 border-gold text-gold px-4 py-4 rounded-lg font-bold text-center hover:bg-gold/5 transition-colors"
          >
            <TrendingUp size={24} className="mx-auto mb-2" />
            <span className="text-sm block">Add Funds</span>
          </Link>
        </div>

        {/* Upcoming Bookings */}
        <div>
          <h2 className="font-bold text-text-dark mb-3">Upcoming Bookings</h2>
          {data?.bookings && data.bookings.length > 0 ? (
            <div className="space-y-3">
              {data.bookings.map((booking) => (
                <div key={booking.id} className="bg-light-gray rounded-lg p-4">
                  <div className="flex gap-3">
                    <div className="w-16 h-16 bg-navy rounded-lg flex-shrink-0"></div>
                    <div className="flex-1">
                      <p className="font-bold text-text-dark">{booking.propertyName}</p>
                      <p className="text-xs text-text-dark/70">
                        {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gold font-bold mt-1">₦{booking.totalPrice?.toLocaleString()}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-bold self-start ${
                      booking.status === 'confirmed'
                        ? 'bg-success-green/20 text-success-green'
                        : booking.status === 'pending'
                        ? 'bg-gold/20 text-gold'
                        : 'bg-gray-200 text-gray-700'
                    }`}>
                      {booking.status?.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-light-gray rounded-lg">
              <Calendar size={32} className="mx-auto text-text-dark/30 mb-2" />
              <p className="text-text-dark/70">No upcoming bookings</p>
            </div>
          )}
        </div>

        {/* Referral Section */}
        <div className="bg-gradient-to-br from-navy/5 to-gold/5 rounded-lg p-6 border border-gold/20">
          <h2 className="font-bold text-text-dark mb-4">Invite & Earn</h2>
          <p className="text-sm text-text-dark/70 mb-4">
            Share your code and earn ₦5,000 per successful referral
          </p>

          <div className="bg-white rounded-lg p-3 flex items-center gap-2 mb-4">
            <input
              type="text"
              value={data?.status?.referralCode || ''}
              readOnly
              className="flex-1 bg-transparent text-text-dark font-mono font-bold outline-none"
            />
            <button
              onClick={handleCopy}
              className="p-2 hover:bg-light-gray rounded transition-colors"
            >
              {copied ? <Check size={20} className="text-success-green" /> : <Copy size={20} className="text-gold" />}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 py-2 border border-gold text-gold rounded-lg hover:bg-gold/5 transition-colors font-medium text-sm">
              <Share2 size={16} />
              Share
            </button>
            <div className="bg-light-gray rounded-lg p-2 text-center">
              <p className="text-xs text-text-dark/70">Total Referrals</p>
              <p className="text-xl font-bold text-navy">{data?.status?.referralCount || 0}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
