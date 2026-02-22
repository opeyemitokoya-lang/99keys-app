import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    referralCode: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setError('')
      setLoading(true)
      await register(
        formData.name,
        formData.email,
        formData.phone,
        formData.password,
        formData.referralCode || null
      )
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy to-navy/80 flex flex-col items-center justify-center p-4 pb-32">
      {/* Logo */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white">
          99<span className="text-gold">Keys</span>
        </h1>
        <p className="text-white/70 mt-2">Join Thousands of Happy Travelers</p>
      </div>

      {/* Form Card */}
      <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-text-dark mb-6">Create Account</h2>

        {error && (
          <div className="mb-4 p-3 bg-error-red/10 text-error-red rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your name"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+234 (0) 123 456 7890"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">
              Referral Code <span className="text-text-dark/50">(Optional)</span>
            </label>
            <input
              type="text"
              name="referralCode"
              value={formData.referralCode}
              onChange={handleChange}
              placeholder="Enter referral code"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold text-navy font-bold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity mt-6"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-text-dark/70 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-gold font-medium hover:text-gold/80">
              Log in
            </Link>
          </p>
        </div>

        <button className="w-full mt-4 py-3 border-2 border-light-gray text-text-dark font-medium rounded-lg hover:bg-light-gray transition-colors">
          Sign up with Google
        </button>

        <p className="text-xs text-text-dark/50 mt-4 text-center">
          By signing up, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
