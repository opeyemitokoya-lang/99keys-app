import React, { useState, useMemo } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function BookingModal({ property, onClose, onBook }) {
  const { isSubflexMember } = useAuth()
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [useWallet, setUseWallet] = useState(0)
  const [useFreeNight, setUseFreeNight] = useState(false)
  const [loading, setLoading] = useState(false)

  const calculatePrice = useMemo(() => {
    if (!checkIn || !checkOut) return null

    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24))

    if (nights <= 0) return null

    const pricePerNight = isSubflexMember ? property.memberPrice : property.pricePerNight
    const subtotal = nights * pricePerNight
    const serviceCharge = Math.round(subtotal * 0.1) // 10% service charge
    const subflexDiscount = isSubflexMember ? Math.round(subtotal * 0.05) : 0 // 5% subflex discount
    const freeNightDiscount = useFreeNight ? pricePerNight : 0
    const walletCredit = Math.min(useWallet, subtotal + serviceCharge - subflexDiscount - freeNightDiscount)
    const total = subtotal + serviceCharge - subflexDiscount - freeNightDiscount - walletCredit

    return {
      nights,
      pricePerNight,
      subtotal,
      serviceCharge,
      subflexDiscount,
      freeNightDiscount,
      walletCredit,
      total: Math.max(0, total),
    }
  }, [checkIn, checkOut, isSubflexMember, useFreeNight, useWallet, property])

  const handleBook = async () => {
    try {
      setLoading(true)
      await onBook({
        propertyId: property.id,
        checkIn,
        checkOut,
        useFreeNight,
        walletCredit: useWallet,
        ...calculatePrice,
      })
      onClose()
    } catch (err) {
      console.error('Booking failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end z-50 safe-area-inset">
      <div className="bg-white w-full rounded-t-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-light-gray flex items-center justify-between p-4">
          <h2 className="font-bold text-lg text-text-dark">{property.name}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-light-gray rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Date Inputs */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-2">Check-in</label>
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full px-3 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-dark mb-2">Check-out</label>
              <input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-3 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* Price Breakdown */}
          {calculatePrice && (
            <div className="bg-light-gray rounded-lg p-4 space-y-2">
              <div className="text-sm text-text-dark">
                <div className="flex justify-between">
                  <span>{calculatePrice.nights} nights × {formatPrice(calculatePrice.pricePerNight)}</span>
                  <span>{formatPrice(calculatePrice.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service charge (10%)</span>
                  <span>{formatPrice(calculatePrice.serviceCharge)}</span>
                </div>
                {calculatePrice.subflexDiscount > 0 && (
                  <div className="flex justify-between text-success-green">
                    <span>Subflex discount (5%)</span>
                    <span>-{formatPrice(calculatePrice.subflexDiscount)}</span>
                  </div>
                )}
                {calculatePrice.freeNightDiscount > 0 && (
                  <div className="flex justify-between text-success-green">
                    <span>Free night used</span>
                    <span>-{formatPrice(calculatePrice.freeNightDiscount)}</span>
                  </div>
                )}
                {calculatePrice.walletCredit > 0 && (
                  <div className="flex justify-between text-success-green">
                    <span>Wallet credit</span>
                    <span>-{formatPrice(calculatePrice.walletCredit)}</span>
                  </div>
                )}
              </div>
              <div className="border-t border-white pt-2 flex justify-between font-bold">
                <span>Total</span>
                <span>{formatPrice(calculatePrice.total)}</span>
              </div>
            </div>
          )}

          {/* Subflex Options */}
          {isSubflexMember && (
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useFreeNight}
                  onChange={(e) => setUseFreeNight(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
                <span className="text-sm text-text-dark">Use free night (if available)</span>
              </label>

              <div>
                <label className="block text-sm font-medium text-text-dark mb-2">
                  Use wallet credit (₦{Math.floor(Math.random() * 50000)})
                </label>
                <input
                  type="number"
                  value={useWallet}
                  onChange={(e) => setUseWallet(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold"
                  placeholder="0"
                />
              </div>
            </div>
          )}

          {/* Book Button */}
          <button
            onClick={handleBook}
            disabled={!checkIn || !checkOut || loading}
            className="w-full py-3 bg-gold text-navy font-bold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {loading ? 'Booking...' : 'Book Now'}
          </button>
        </div>
      </div>
    </div>
  )
}
