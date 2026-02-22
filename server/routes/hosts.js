const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/hosts/dashboard
router.get('/dashboard', verifyToken, (req, res) => {
  try {
    // Verify user is a host
    const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);

    if (!user || user.role !== 'host') {
      return res.status(403).json({ error: 'Not a host' });
    }

    const properties = db.prepare('SELECT COUNT(*) as count FROM properties WHERE host_id = ?').get(req.user.id);
    const bookings = db.prepare(`
      SELECT COUNT(*) as count
      FROM bookings b
      JOIN properties p ON b.property_id = p.id
      WHERE p.host_id = ? AND b.status = 'confirmed'
    `).get(req.user.id);

    const reviews = db.prepare(`
      SELECT COUNT(*) as count, AVG(rating) as avg_rating
      FROM reviews r
      JOIN properties p ON r.property_id = p.id
      WHERE p.host_id = ?
    `).get(req.user.id);

    const totalRevenue = db.prepare(`
      SELECT SUM(total_price) as total
      FROM bookings b
      JOIN properties p ON b.property_id = p.id
      WHERE p.host_id = ? AND b.status = 'confirmed'
    `).get(req.user.id);

    res.json({
      dashboard: {
        total_properties: properties.count,
        total_bookings: bookings.count,
        average_rating: reviews.avg_rating || 0,
        review_count: reviews.count,
        total_revenue: totalRevenue.total || 0
      }
    });
  } catch (error) {
    console.error('Get host dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch host dashboard' });
  }
});

// GET /api/hosts/properties
router.get('/properties', verifyToken, (req, res) => {
  try {
    const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);

    if (!user || user.role !== 'host') {
      return res.status(403).json({ error: 'Not a host' });
    }

    const properties = db.prepare(`
      SELECT id, title, location, city, price_per_night, bedrooms, bathrooms,
             is_subflex_partner, subflex_tier, rating, review_count, is_active, created_at
      FROM properties
      WHERE host_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id);

    res.json({ properties });
  } catch (error) {
    console.error('Get host properties error:', error);
    res.status(500).json({ error: 'Failed to fetch host properties' });
  }
});

// GET /api/hosts/bookings
router.get('/bookings', verifyToken, (req, res) => {
  try {
    const user = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);

    if (!user || user.role !== 'host') {
      return res.status(403).json({ error: 'Not a host' });
    }

    const bookings = db.prepare(`
      SELECT b.id, b.user_id, b.property_id, b.check_in, b.check_out,
             b.nights, b.total_price, b.status, b.created_at,
             p.title, p.city,
             u.name as guest_name, u.email as guest_email
      FROM bookings b
      JOIN properties p ON b.property_id = p.id
      JOIN users u ON b.user_id = u.id
      WHERE p.host_id = ?
      ORDER BY b.created_at DESC
    `).all(req.user.id);

    res.json({ bookings });
  } catch (error) {
    console.error('Get host bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch host bookings' });
  }
});

module.exports = router;
