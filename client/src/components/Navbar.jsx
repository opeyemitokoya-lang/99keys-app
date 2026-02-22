import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Search, Star, Calendar, User, Bell, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const location = useLocation()
  const { isAuthenticated, isSubflexMember } = useAuth()
  const [showMenu, setShowMenu] = useState(false)

  const isActive = (path) => location.pathname === path

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/search', icon: Search, label: 'Search' },
    { path: '/subflex', icon: Star, label: 'Subflex' },
    { path: isAuthenticated ? '/bookings' : '/login', icon: Calendar, label: 'Bookings' },
    { path: isAuthenticated ? '/dashboard' : '/login', icon: User, label: 'Profile' },
  ]

  return (
    <>
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 bg-navy text-white px-4 py-3 flex items-center justify-between z-40 safe-area-top">
        <Link to="/" className="flex items-center gap-1">
          <div className="text-xl font-bold">
            99<span className="text-gold">Keys</span>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <Bell size={20} />
          </button>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            {showMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMenu && (
        <div className="fixed inset-0 top-16 bg-white z-30 overflow-y-auto safe-area-inset">
          <div className="p-4 space-y-2">
            {isAuthenticated && (
              <>
                <Link
                  to="/dashboard"
                  className="block px-4 py-3 text-text-dark hover:bg-light-gray rounded-lg transition-colors"
                  onClick={() => setShowMenu(false)}
                >
                  Dashboard
                </Link>
                {isSubflexMember && (
                  <Link
                    to="/wallet"
                    className="block px-4 py-3 text-text-dark hover:bg-light-gray rounded-lg transition-colors"
                    onClick={() => setShowMenu(false)}
                  >
                    Wallet
                  </Link>
                )}
              </>
            )}
            {!isAuthenticated && (
              <>
                <Link
                  to="/login"
                  className="block px-4 py-3 text-text-dark hover:bg-light-gray rounded-lg transition-colors"
                  onClick={() => setShowMenu(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block px-4 py-3 bg-gold text-navy rounded-lg font-medium hover:opacity-90 transition-opacity"
                  onClick={() => setShowMenu(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-light-gray px-0 py-2 flex justify-around items-center z-40 safe-area-bottom">
        {navItems.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            to={path}
            className={`flex flex-col items-center gap-1 py-2 px-3 rounded-lg transition-colors ${
              isActive(path)
                ? 'text-gold'
                : 'text-text-dark hover:text-gold'
            }`}
            title={label}
          >
            <Icon size={24} />
            <span className="text-xs font-medium">{label}</span>
            {label === 'Profile' && isSubflexMember && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-gold rounded-full"></span>
            )}
          </Link>
        ))}
      </nav>

      {/* Spacers for fixed nav */}
      <div className="h-16"></div>
      <div className="h-20"></div>
    </>
  )
}
