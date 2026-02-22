import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setError('')
      setLoading(true)
      await login(email, password)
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
        <p className="text-white/70 mt-2">Book Your Perfect Stay</p>
      </div>

      {/* Form Card */}
      <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-text-dark mb-6">Welcome Back</h2>

        {error && (
          <div className="mb-4 p-3 bg-error-red/10 text-error-red rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-dark mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-light-gray rounded-lg focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold text-navy font-bold py-3 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity mt-6"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-text-dark/70 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-gold font-medium hover:text-gold/80">
              Create one
            </Link>
          </p>
        </div>

        <button className="w-full mt-4 py-3 border-2 border-light-gray text-text-dark font-medium rounded-lg hover:bg-light-gray transition-colors">
          Continue with Google
        </button>
      </div>

      {/* Footer */}
      <p className="text-white/50 text-xs mt-8 text-center">
        By logging in, you agree to our Terms of Service and Privacy Policy
      </p>
    </div>
  )
}
