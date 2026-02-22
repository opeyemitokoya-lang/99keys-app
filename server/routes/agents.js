const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/agents/dashboard
router.get('/dashboard', verifyToken, (req, res) => {
  try {
    const agent = db.prepare(`
      SELECT a.id, a.tier, a.total_sales, a.total_commission, a.referral_code,
             u.name, u.email
      FROM agents a
      JOIN users u ON a.user_id = u.id
      WHERE a.user_id = ?
    `).get(req.user.id);

    if (!agent) {
      return res.status(404).json({ error: 'Not an agent' });
    }

    const recentSales = db.prepare(`
      SELECT id, subscription_tier, commission_amount, created_at
      FROM agent_sales
      WHERE agent_id = ?
      ORDER BY created_at DESC
      LIMIT 5
    `).all(agent.id);

    res.json({
      agent: {
        name: agent.name,
        email: agent.email,
        tier: agent.tier,
        total_sales: agent.total_sales,
        total_commission: agent.total_commission,
        referral_code: agent.referral_code
      },
      recent_sales: recentSales
    });
  } catch (error) {
    console.error('Get agent dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch agent dashboard' });
  }
});

// GET /api/agents/sales
router.get('/sales', verifyToken, (req, res) => {
  try {
    const agent = db.prepare('SELECT id FROM agents WHERE user_id = ?').get(req.user.id);

    if (!agent) {
      return res.status(404).json({ error: 'Not an agent' });
    }

    const sales = db.prepare(`
      SELECT id, referred_user_id, subscription_tier, commission_amount, created_at
      FROM agent_sales
      WHERE agent_id = ?
      ORDER BY created_at DESC
    `).all(agent.id);

    res.json({ sales });
  } catch (error) {
    console.error('Get agent sales error:', error);
    res.status(500).json({ error: 'Failed to fetch agent sales' });
  }
});

// GET /api/agents/leaderboard
router.get('/leaderboard', (req, res) => {
  try {
    const leaderboard = db.prepare(`
      SELECT a.tier, a.total_sales, a.total_commission, u.name
      FROM agents a
      JOIN users u ON a.user_id = u.id
      ORDER BY a.total_commission DESC
      LIMIT 20
    `).all();

    res.json({ leaderboard });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

module.exports = router;
