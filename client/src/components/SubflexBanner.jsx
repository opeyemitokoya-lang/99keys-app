import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function SubflexBanner({ isDismissed = false, onDismiss = () => {} }) {
  if (isDismissed) return null

  return (
    <div className="relative mx-4 my-4 bg-gradient-to-r from-navy to-navy/80 text-white rounded-lg p-4 overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-2 right-2 w-20 h-20 bg-gold rounded-full blur-2xl"></div>
      </div>

      <div className="relative z-10">
        <h3 className="font-bold text-lg mb-1">Save N300K+/year</h3>
        <p className="text-sm text-white/90 mb-3">
          Join Subflex and get discounted rates, free nights, and exclusive perks.
        </p>

        <Link
          to="/subflex"
          className="inline-flex items-center gap-2 bg-gold text-navy px-4 py-2 rounded-lg font-medium hover:opacity-90 transition-opacity"
        >
          Learn More
          <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  )
}
