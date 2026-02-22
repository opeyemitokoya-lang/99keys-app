import React, { useState, useEffect } from 'react'
import { Plus, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import { api } from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Wallet() {
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAddFunds, setShowAddFunds] = useState(false)
  const [amount, setAmount] = useState('')

  useEffect(() => {
    const loadWallet = async () => {
      try {
        const response = await api.get('/subflex/wallet')
        setWallet(response)
      } catch (err) {
        console.error('Failed to load wallet:', err)
      } finally {
        setLoading(false)
      }
    }
    loadWallet()
  }, [])

  const handleAddFunds = async () => {
    if (!amount) return
    try {
      await api.post('/subflex/wallet/add-funds', { amount: parseInt(amount) })
      alert('Funds added successfully!')
      setAmount('')
      setShowAddFunds(false)
      // Reload wallet
      const response = await api.get('/subflex/wallet')
      setWallet(response)
    } catch (err) {
      console.error('Failed to add funds:', err)
      alert('Failed to add funds. Please try again.')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8">
        <h1 className="text-3xl font-bold">Wallet</h1>
        <p className="text-white/70 mt-1">Manage your account balance</p>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Balance Card */}
        <div className="bg-gradient-to-br from-navy to-navy/80 text-white rounded-2xl p-6 relative overflow-hidden">
          {/* Decorative element */}
          <div className="absolute top-2 right-2 w-32 h-32 bg-gold/10 rounded-full blur-3xl"></div>

          <p className="text-white/70 text-sm mb-2 relative z-10">Total Balance</p>
          <h2 className="text-4xl font-bold mb-6 relative z-10">₦{wallet?.balance?.toLocaleString() || '0'}</h2>

          <button
            onClick={() => setShowAddFunds(!showAddFunds)}
            className="inline-flex items-center gap-2 bg-gold text-navy px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity"
          >
            <Plus size={20} />
            Add Funds
          </button>
        </div>

        {/* Add Funds Form */}
        {showAddFunds && (
          <div className="bg-light-gray rounded-lg p-4 space-y-3">
            <h3 className="font-bold text-text-dark">Add Funds to Wallet</h3>
            <div>
              <label className="block text-sm font-medium text-text-dark mb-2">Amount (NGN)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-2 border border-light-gray rounded-lg focus:outline-none focus:border-gold"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[5000, 10000, 25000, 50000].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAmount(preset.toString())}
                  className="px-2 py-2 text-sm border border-gold text-gold rounded hover:bg-gold/5 font-medium"
                >
                  ₦{(preset / 1000).toFixed(0)}K
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAddFunds}
                className="flex-1 bg-gold text-navy font-bold py-2 rounded-lg hover:opacity-90 transition-opacity"
              >
                Add Funds
              </button>
              <button
                onClick={() => setShowAddFunds(false)}
                className="flex-1 border border-text-dark text-text-dark font-bold py-2 rounded-lg hover:bg-light-gray transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-success-green/10 rounded-lg p-4">
            <div className="flex items-center gap-2 text-success-green font-bold text-sm mb-2">
              <ArrowDownLeft size={16} />
              Credits Received
            </div>
            <p className="text-2xl font-bold text-text-dark">₦{wallet?.creditsReceived?.toLocaleString() || '0'}</p>
          </div>
          <div className="bg-error-red/10 rounded-lg p-4">
            <div className="flex items-center gap-2 text-error-red font-bold text-sm mb-2">
              <ArrowUpRight size={16} />
              Spent
            </div>
            <p className="text-2xl font-bold text-text-dark">₦{wallet?.spent?.toLocaleString() || '0'}</p>
          </div>
        </div>

        {/* Transactions */}
        <div>
          <h3 className="font-bold text-text-dark mb-4 text-lg">Transaction History</h3>

          {wallet?.transactions && wallet.transactions.length > 0 ? (
            <div className="space-y-2">
              {wallet.transactions.map((transaction, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 bg-light-gray rounded-lg hover:bg-light-gray/80 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'credit'
                          ? 'bg-success-green/20'
                          : 'bg-error-red/20'
                      }`}
                    >
                      {transaction.type === 'credit' ? (
                        <ArrowDownLeft
                          size={20}
                          className={
                            transaction.type === 'credit'
                              ? 'text-success-green'
                              : 'text-error-red'
                          }
                        />
                      ) : (
                        <ArrowUpRight
                          size={20}
                          className={
                            transaction.type === 'credit'
                              ? 'text-success-green'
                              : 'text-error-red'
                          }
                        />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-text-dark">{transaction.description}</p>
                      <p className="text-xs text-text-dark/50">
                        {new Date(transaction.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`font-bold ${
                      transaction.type === 'credit'
                        ? 'text-success-green'
                        : 'text-error-red'
                    }`}
                  >
                    {transaction.type === 'credit' ? '+' : '-'}₦
                    {transaction.amount.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-light-gray rounded-lg">
              <p className="text-text-dark/70">No transactions yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
