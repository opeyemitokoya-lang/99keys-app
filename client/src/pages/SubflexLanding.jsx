import React, { useState } from 'react'
import { CheckCircle, TrendingUp, Users, Gift, ChevronRight } from 'lucide-react'
import { api } from '../utils/api'

export default function SubflexLanding() {
  const [selectedTier, setSelectedTier] = useState('silver')
  const [loading, setLoading] = useState(false)

  const tiers = [
    {
      id: 'silver',
      name: 'Silver',
      price: 9999,
      billingPeriod: 'monthly',
      savings: 'Save ₦50K/year',
      benefits: [
        '5% off all bookings',
        '2 free nights/year',
        'Priority support',
        'Exclusive deals',
      ],
    },
    {
      id: 'gold',
      name: 'Gold',
      price: 24999,
      billingPeriod: 'monthly',
      savings: 'Save ₦150K/year',
      benefits: [
        '10% off all bookings',
        '6 free nights/year',
        'Dedicated support',
        'VIP lounge access',
        'Referral commissions',
      ],
      popular: true,
    },
    {
      id: 'platinum',
      name: 'Platinum',
      price: 49999,
      billingPeriod: 'monthly',
      savings: 'Save ₦300K+/year',
      benefits: [
        '15% off all bookings',
        '12 free nights/year',
        '24/7 concierge',
        'Personal account manager',
        'Higher referral commissions',
        'Travel insurance included',
      ],
      popular: false,
    },
  ]

  const subscribe = async () => {
    try {
      setLoading(true)
      await api.post('/subflex/subscribe', { tier: selectedTier })
      alert('Successfully subscribed to Subflex!')
    } catch (err) {
      console.error('Subscription failed:', err)
      alert('Subscription failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pb-32">
      {/* Hero */}
      <div className="bg-gradient-to-br from-navy to-navy/80 text-white p-6 pt-8 text-center">
        <h1 className="text-4xl font-bold mb-3">Subflex</h1>
        <p className="text-xl text-white/90 mb-2">Save N300K+ every year</p>
        <p className="text-sm text-white/70">
          Join thousands of savvy travelers saving on their stays
        </p>
      </div>

      {/* Value Cards */}
      <div className="px-4 py-6 space-y-3">
        <div className="bg-white p-4 rounded-lg border-l-4 border-gold">
          <div className="flex items-start gap-3">
            <TrendingUp size={24} className="text-gold flex-shrink-0 mt-1" />
            <div>
              <p className="font-bold text-text-dark">Massive Savings</p>
              <p className="text-sm text-text-dark/70">
                5-15% discount on every booking plus free nights
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border-l-4 border-gold">
          <div className="flex items-start gap-3">
            <Users size={24} className="text-gold flex-shrink-0 mt-1" />
            <div>
              <p className="font-bold text-text-dark">Earn Money</p>
              <p className="text-sm text-text-dark/70">
                Refer friends and earn commissions on their bookings
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border-l-4 border-gold">
          <div className="flex items-start gap-3">
            <Gift size={24} className="text-gold flex-shrink-0 mt-1" />
            <div>
              <p className="font-bold text-text-dark">Exclusive Perks</p>
              <p className="text-sm text-text-dark/70">
                Priority support, early access to new properties, VIP events
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Savings Calculator */}
      <div className="px-4 py-6 bg-light-gray rounded-lg mx-4">
        <h2 className="font-bold text-text-dark mb-4">How Much Will You Save?</h2>
        <div className="bg-white p-4 rounded-lg space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-text-dark text-sm">Nights per year</label>
            <input
              type="number"
              defaultValue="20"
              className="w-16 px-2 py-1 border border-light-gray rounded text-right text-text-dark"
            />
          </div>
          <div className="flex justify-between items-center">
            <label className="text-text-dark text-sm">Avg. nightly rate</label>
            <input
              type="number"
              defaultValue="120000"
              className="w-24 px-2 py-1 border border-light-gray rounded text-right text-text-dark"
            />
          </div>
          <div className="border-t border-light-gray pt-3 flex justify-between">
            <span className="font-bold text-text-dark">Potential savings:</span>
            <span className="text-gold font-bold text-lg">₦150,000+</span>
          </div>
        </div>
      </div>

      {/* Pricing Tiers */}
      <div className="px-4 py-8">
        <h2 className="font-bold text-2xl text-text-dark mb-6 text-center">Choose Your Plan</h2>
        <div className="space-y-4">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedTier === tier.id
                  ? 'border-gold bg-gold/5'
                  : 'border-light-gray hover:border-gold/50'
              } ${tier.popular ? 'ring-2 ring-gold/20' : ''}`}
            >
              {tier.popular && (
                <div className="bg-gold text-navy px-2 py-1 rounded text-xs font-bold mb-3 inline-block">
                  Most Popular
                </div>
              )}

              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg text-text-dark">{tier.name}</h3>
                  <p className="text-xs text-gold font-bold mt-1">{tier.savings}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-text-dark">₦{tier.price.toLocaleString()}</p>
                  <p className="text-xs text-text-dark/50">/month</p>
                </div>
              </div>

              <div className="space-y-2">
                {tier.benefits.map((benefit, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-text-dark">
                    <CheckCircle size={16} className="text-success-green flex-shrink-0" />
                    {benefit}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Subscribe CTA */}
      <div className="px-4 py-6 space-y-3">
        <button
          onClick={subscribe}
          disabled={loading}
          className="w-full bg-gold text-navy font-bold py-4 rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity text-lg"
        >
          {loading ? 'Subscribing...' : `Subscribe to ${selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)}`}
        </button>
        <p className="text-xs text-text-dark/50 text-center">
          Cancel anytime. No hidden fees.
        </p>
      </div>

      {/* Agent Section */}
      <div className="px-4 py-8 bg-light-gray">
        <h2 className="font-bold text-text-dark mb-4">Partner as Agent or Host</h2>
        <div className="space-y-3">
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-bold text-text-dark mb-2">Become an Agent</h3>
            <p className="text-sm text-text-dark/70 mb-3">
              Earn 5-15% commission on every booking you refer
            </p>
            <button className="text-gold font-medium text-sm flex items-center gap-2 hover:gap-3 transition-all">
              Learn More <ChevronRight size={16} />
            </button>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <h3 className="font-bold text-text-dark mb-2">List Your Property</h3>
            <p className="text-sm text-text-dark/70 mb-3">
              Get access to 5000+ daily active guests
            </p>
            <button className="text-gold font-medium text-sm flex items-center gap-2 hover:gap-3 transition-all">
              Get Started <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="px-4 py-8">
        <h2 className="font-bold text-2xl text-text-dark mb-6">FAQ</h2>
        <div className="space-y-3">
          {[
            {
              q: 'Can I cancel anytime?',
              a: 'Yes, cancel your subscription anytime with no penalties.',
            },
            {
              q: 'Do free nights expire?',
              a: 'Free nights are valid for 12 months from issue.',
            },
            {
              q: 'Can I upgrade/downgrade tiers?',
              a: 'Yes, change your tier anytime. Changes take effect next month.',
            },
            {
              q: 'How do referrals work?',
              a: 'Share your referral code and earn ₦5,000 per successful booking.',
            },
          ].map((item, i) => (
            <details key={i} className="p-4 bg-light-gray rounded-lg group cursor-pointer">
              <summary className="font-medium text-text-dark flex items-center justify-between">
                {item.q}
                <ChevronRight size={20} className="group-open:rotate-90 transition-transform" />
              </summary>
              <p className="text-sm text-text-dark/70 mt-3">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  )
}
