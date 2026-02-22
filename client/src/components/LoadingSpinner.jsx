import React from 'react'

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-off-white">
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-light-gray border-t-gold rounded-full animate-spin"></div>
          </div>
        </div>
        <p className="text-text-dark font-medium">Loading...</p>
      </div>
    </div>
  )
}
