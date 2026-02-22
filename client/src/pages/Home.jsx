import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Users, HomeIcon, Star } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../utils/api'
import PropertyCard from '../components/PropertyCard'
import SubflexBanner from '../components/SubflexBanner'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Home() {
  const { isSubflexMember } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [city, setCity] = useState('Lagos')

  useEffect(() => {
    const loadProperties = async () => {
      try {
        const response = await api.get('/properties?limit=12&featured=true')
        setProperties(response.properties || [])
      } catch (err) {
        console.error('Failed to load properties:', err)
      } finally {
        setLoading(false)
      }
    }
    loadProperties()
  }, [])

  if (loading) return <LoadingSpinner />

  const lagosProperties = properties.filter(p => p.city === 'Lagos').slice(0, 4)
  const abujaProperties = properties.filter(p => p.city === 'Abuja').slice(0, 4)

  return (
    <div className="pb-32">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8">
        <h1 className="text-3xl font-bold mb-2">Find Your Perfect</h1>
        <h1 className="text-3xl font-bold mb-6">Short-Let <span className="text-gold">Home</span></h1>

        {/* Search Bar */}
        <div className="bg-white rounded-lg p-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-text-dark">Where to?</label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full mt-1 px-3 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold text-text-dark"
            >
              <option>Lagos</option>
              <option>Abuja</option>
              <option>Ibadan</option>
              <option>Port Harcourt</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-text-dark">Check-in</label>
              <input
                type="date"
                className="w-full mt-1 px-3 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold text-text-dark"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-text-dark">Check-out</label>
              <input
                type="date"
                className="w-full mt-1 px-3 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold text-text-dark"
              />
            </div>
          </div>
          <Link
            to={`/search?city=${city}`}
            className="block w-full bg-gold text-navy py-3 rounded-lg font-bold text-center hover:opacity-90 transition-opacity"
          >
            Search Properties
          </Link>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 px-4 py-6 bg-light-gray">
        <div className="text-center">
          <p className="text-2xl font-bold text-navy">200+</p>
          <p className="text-xs text-text-dark">Properties</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-navy">4</p>
          <p className="text-xs text-text-dark">Cities</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-navy">5K+</p>
          <p className="text-xs text-text-dark">Happy Guests</p>
        </div>
      </div>

      {/* Subflex Banner */}
      {!isSubflexMember && <SubflexBanner />}

      {/* Featured Section */}
      <div className="px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-dark">Featured Properties</h2>
          <Link to="/search" className="text-gold text-sm font-medium">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {properties.slice(0, 6).map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </div>

      {/* Lagos Properties */}
      <div className="px-4 py-6">
        <h2 className="text-xl font-bold text-text-dark mb-4">In Lagos</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {lagosProperties.map((prop) => (
            <div key={prop.id} className="flex-shrink-0 w-56">
              <PropertyCard property={prop} />
            </div>
          ))}
        </div>
      </div>

      {/* Abuja Properties */}
      <div className="px-4 py-6">
        <h2 className="text-xl font-bold text-text-dark mb-4">In Abuja</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
          {abujaProperties.map((prop) => (
            <div key={prop.id} className="flex-shrink-0 w-56">
              <PropertyCard property={prop} />
            </div>
          ))}
        </div>
      </div>

      {/* Trust Section */}
      <div className="px-4 py-8 bg-off-white">
        <h2 className="text-2xl font-bold text-text-dark mb-6 text-center">Why 99Keys?</h2>
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center flex-shrink-0">
                <HomeIcon size={20} className="text-gold" />
              </div>
              <div>
                <h3 className="font-bold text-text-dark">Verified Properties</h3>
                <p className="text-sm text-text-dark/70">Every property is carefully vetted</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center flex-shrink-0">
                <Star size={20} className="text-gold" />
              </div>
              <div>
                <h3 className="font-bold text-text-dark">Instant Booking</h3>
                <p className="text-sm text-text-dark/70">Book in seconds, confirmation in minutes</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center flex-shrink-0">
                <Users size={20} className="text-gold" />
              </div>
              <div>
                <h3 className="font-bold text-text-dark">24/7 Support</h3>
                <p className="text-sm text-text-dark/70">We're here whenever you need us</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
