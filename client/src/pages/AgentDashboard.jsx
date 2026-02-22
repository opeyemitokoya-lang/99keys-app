import React, { useState, useEffect } from 'react'
import { Copy, Check, TrendingUp, Trophy } from 'lucide-react'
import { api } from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function AgentDashboard() {
  const [data, setData] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dashRes, leaderRes] = await Promise.all([
          api.get('/agents/dashboard'),
          api.get('/agents/leaderboard'),
        ])
        setData(dashRes)
        setLeaderboard(leaderRes.leaderboard || [])
      } catch (err) {
        console.error('Failed to load data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleCopy = () => {
    navigator.clipboard.writeText(data?.referralLink || '')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) return <LoadingSpinner />

  const nextTierThreshold = data?.salesPercentage ? Math.ceil(data.salesPercentage) : 0

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8">
        <h1 className="text-3xl font-bold">Agent Dashboard</h1>
        <p className="text-white/70 mt-1">Track your commissions and growth</p>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Commission Cards */}
        <div className="grid grid-cols-1 gap-3">
          <div className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-text-dark/70 text-sm mb-2">Total Commission Earned</p>
            <h2 className="text-3xl font-bold text-gold mb-1">
              ₦{data?.totalCommission?.toLocaleString() || '0'}
            </h2>
            <p className="text-xs text-text-dark/50">All time</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm">
            <p className="text-text-dark/70 text-sm mb-2">This Month Commission</p>
            <h2 className="text-2xl font-bold text-text-dark">
              ₦{data?.thisMonthCommission?.toLocaleString() || '0'}
            </h2>
            <p className="text-xs text-success-green font-bold">
              {data?.monthlyGrowth || 0}% from last month
            </p>
          </div>
        </div>

        {/* Tier Progress */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="font-bold text-text-dark mb-4">Tier Progress</h3>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm font-bold text-text-dark capitalize">
                {data?.currentTier || 'Bronze'} Tier
              </p>
              <p className="text-xs text-text-dark/70">
                {data?.salesCount || 0}/30 sales to {data?.nextTier || 'Silver'}
              </p>
            </div>
            <span className="text-2xl font-bold text-gold">{nextTierThreshold}%</span>
          </div>
          <div className="w-full h-3 bg-light-gray rounded-full overflow-hidden">
            <div
              className="h-full bg-gold transition-all"
              style={{ width: `${Math.min(nextTierThreshold, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Referral Section */}
        <div className="bg-gradient-to-br from-navy/5 to-gold/5 rounded-lg p-6 border border-gold/20">
          <h3 className="font-bold text-text-dark mb-4">Your Referral Link</h3>
          <div className="bg-white rounded-lg p-3 flex items-center gap-2 mb-4">
            <input
              type="text"
              value={data?.referralLink || ''}
              readOnly
              className="flex-1 bg-transparent text-text-dark font-mono text-xs outline-none"
            />
            <button
              onClick={handleCopy}
              className="p-2 hover:bg-light-gray rounded transition-colors"
            >
              {copied ? (
                <Check size={20} className="text-success-green" />
              ) : (
                <Copy size={20} className="text-gold" />
              )}
            </button>
          </div>
          <p className="text-sm text-text-dark/70">
            Share this link and earn 5% commission on each successful booking
          </p>
        </div>

        {/* Sales History */}
        <div>
          <h3 className="font-bold text-text-dark mb-4 text-lg">Recent Sales</h3>
          {data?.recentSales && data.recentSales.length > 0 ? (
            <div className="space-y-3">
              {data.recentSales.map((sale, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-light-gray rounded-lg">
                  <div>
                    <p className="font-medium text-text-dark">{sale.bookingId}</p>
                    <p className="text-xs text-text-dark/70">{sale.propertyName}</p>
                    <p className="text-xs text-text-dark/50 mt-1">
                      {new Date(sale.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gold">
                      ₦{sale.commission?.toLocaleString() || '0'}
                    </p>
                    <p className="text-xs text-success-green font-bold mt-1">
                      {sale.status?.toUpperCase()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-light-gray rounded-lg">
              <TrendingUp size={32} className="mx-auto text-text-dark/30 mb-2" />
              <p className="text-text-dark/70">No sales yet</p>
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Trophy size={24} className="text-gold" />
            <h3 className="font-bold text-text-dark text-lg">Top 5 Agents</h3>
          </div>

          {leaderboard.length > 0 ? (
            <div className="space-y-2">
              {leaderboard.map((agent, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3 p-4 rounded-lg ${
                    agent.rank <= 3
                      ? 'bg-gold/10 border border-gold/20'
                      : 'bg-light-gray'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      agent.rank === 1
                        ? 'bg-gold text-navy'
                        : agent.rank === 2
                        ? 'bg-gray-400 text-white'
                        : agent.rank === 3
                        ? 'bg-yellow-700 text-white'
                        : 'bg-text-dark/20 text-text-dark'
                    }`}
                  >
                    {agent.rank}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-text-dark">{agent.name}</p>
                    <p className="text-xs text-text-dark/70">{agent.salesCount} sales</p>
                  </div>
                  <p className="font-bold text-gold">
                    ₦{agent.commission?.toLocaleString() || '0'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-light-gray rounded-lg">
              <Trophy size={32} className="mx-auto text-text-dark/30 mb-2" />
              <p className="text-text-dark/70">Leaderboard loading...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
