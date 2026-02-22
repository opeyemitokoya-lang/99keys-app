const express = require('express');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/subflex/status
router.get('/status', verifyToken, (req, res) => {
  try {
    const subflex = db.prepare(`
      SELECT id, tier, start_date, end_date, free_nights_total, free_nights_used,
             wallet_balance, total_saved, referral_code, is_active
      FROM subflex_members
      WHERE user_id = ?
    `).get(req.user.id);

    if (!subflex) {
      return res.json({ member: null, message: 'Not a Subflex member' });
    }

    res.json({
      member: subflex,
      freeNightsRemaining: subflex.free_nights_total - subflex.free_nights_used
    });
  } catch (error) {
    console.error('Get subflex status error:', error);
    res.status(500).json({ error: 'Failed to fetch Subflex status' });
  }
});

// POST /api/subflex/subscribe
router.post('/subscribe', verifyToken, (req, res) => {
  try {
    const { tier } = req.body;

    if (!tier || !['Lite', 'Standard', 'Premium'].includes(tier)) {
      return res.status(400).json({ error: 'Valid tier is required (Lite, Standard, or Premium)' });
    }

    // Check if already a member
    const existingMember = db.prepare('SELECT id FROM subflex_members WHERE user_id = ?').get(req.user.id);

    if (existingMember) {
      return res.status(409).json({ error: 'Already a Subflex member' });
    }

    const now = new Date();
    const endDate = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());

    const tierConfig = {
      Lite: { free_nights: 3, wallet: 15000 },
      Standard: { free_nights: 6, wallet: 45000 },
      Premium: { free_nights: 12, wallet: 150000 }
    };

    const config = tierConfig[tier];
    const referralCode = `REF-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const memberId = uuid();

    db.prepare(`
      INSERT INTO subflex_members
      (id, user_id, tier, start_date, end_date, free_nights_total, free_nights_used, wallet_balance, total_saved, referral_code, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      memberId,
      req.user.id,
      tier,
      now.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0],
      config.free_nights,
      0,
      config.wallet,
      0,
      referralCode,
      1
    );

    res.status(201).json({
      message: `Successfully subscribed to Subflex ${tier} tier`,
      member: {
        id: memberId,
        tier,
        free_nights_total: config.free_nights,
        wallet_balance: config.wallet,
        referral_code: referralCode
      }
    });
  } catch (error) {
    console.error('Subscribe to subflex error:', error);
    res.status(500).json({ error: 'Failed to subscribe to Subflex' });
  }
});

// GET /api/subflex/wallet
router.get('/wallet', verifyToken, (req, res) => {
  try {
    const subflex = db.prepare('SELECT id FROM subflex_members WHERE user_id = ?').get(req.user.id);

    if (!subflex) {
      return res.status(404).json({ error: 'Not a Subflex member' });
    }

    const transactions = db.prepare(`
      SELECT id, amount, type, description, created_at
      FROM wallet_transactions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(req.user.id);

    const memberData = db.prepare('SELECT wallet_balance, total_saved FROM subflex_members WHERE user_id = ?').get(req.user.id);

    res.json({
      wallet_balance: memberData.wallet_balance,
      total_saved: memberData.total_saved,
      transactions
    });
  } catch (error) {
    console.error('Get wallet error:', error);
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

// GET /api/subflex/savings
router.get('/savings', verifyToken, (req, res) => {
  try {
    const subflex = db.prepare('SELECT id, tier, total_saved, free_nights_used FROM subflex_members WHERE user_id = ?').get(req.user.id);

    if (!subflex) {
      return res.status(404).json({ error: 'Not a Subflex member' });
    }

    // Calculate savings breakdown
    const bookings = db.prepare(`
      SELECT b.total_price, b.is_free_night, p.price_per_night
      FROM bookings b
      JOIN properties p ON b.property_id = p.id
      WHERE b.user_id = ? AND b.is_free_night = 1
    `).all(req.user.id);

    const freeNightSavings = bookings.reduce((sum, b) => sum + b.price_per_night, 0);

    res.json({
      tier: subflex.tier,
      total_saved: subflex.total_saved,
      free_night_savings: freeNightSavings,
      free_nights_used: subflex.free_nights_used,
      breakdown: {
        free_night_credits: freeNightSavings,
        discounts_and_cashback: subflex.total_saved - freeNightSavings
      }
    });
  } catch (error) {
    console.error('Get savings error:', error);
    res.status(500).json({ error: 'Failed to fetch savings' });
  }
});

// GET /api/subflex/free-nights
router.get('/free-nights', verifyToken, (req, res) => {
  try {
    const subflex = db.prepare(`
      SELECT id, free_nights_total, free_nights_used
      FROM subflex_members
      WHERE user_id = ?
    `).get(req.user.id);

    if (!subflex) {
      return res.status(404).json({ error: 'Not a Subflex member' });
    }

    const freeNightsRemaining = subflex.free_nights_total - subflex.free_nights_used;

    if (freeNightsRemaining <= 0) {
      return res.json({
        free_nights_remaining: 0,
        properties: [],
        message: 'No free nights remaining'
      });
    }

    // Get properties eligible for free nights (Subflex partners)
    const properties = db.prepare(`
      SELECT
        id, title, location, city, price_per_night,
        bedrooms, bathrooms, rating,
        json_extract(images, '$[0]') as image
      FROM properties
      WHERE is_subflex_partner = 1 AND is_active = 1
      LIMIT 10
    `).all();

    res.json({
      free_nights_remaining: freeNightsRemaining,
      properties: properties.map(p => ({ ...p, eligible_for_free_night: true }))
    });
  } catch (error) {
    console.error('Get free nights error:', error);
    res.status(500).json({ error: 'Failed to fetch free night properties' });
  }
});

module.exports = router;
