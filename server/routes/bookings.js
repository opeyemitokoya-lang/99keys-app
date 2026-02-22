const express = require('express');
const { v4: uuid } = require('uuid');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/bookings - User's bookings
router.get('/', verifyToken, (req, res) => {
  try {
    const bookings = db.prepare(`
      SELECT
        b.id, b.user_id, b.property_id, b.check_in, b.check_out,
        b.nights, b.total_price, b.service_charge, b.is_free_night,
        b.status, b.created_at,
        p.title, p.city, p.price_per_night,
        json_extract(p.images, '$[0]') as image
      FROM bookings b
      JOIN properties p ON b.property_id = p.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `).all(req.user.id);

    res.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// POST /api/bookings - Create booking
router.post('/', verifyToken, (req, res) => {
  try {
    const { property_id, check_in, check_out } = req.body;

    if (!property_id || !check_in || !check_out) {
      return res.status(400).json({ error: 'Property ID, check-in, and check-out dates are required' });
    }

    const property = db.prepare('SELECT id, price_per_night FROM properties WHERE id = ?').get(property_id);

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    // Calculate nights
    const checkInDate = new Date(check_in);
    const checkOutDate = new Date(check_out);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    if (nights <= 0) {
      return res.status(400).json({ error: 'Check-out date must be after check-in date' });
    }

    // Calculate pricing
    let basePrice = property.price_per_night * nights;
    let serviceCharge = Math.floor(basePrice * 0.05);
    let totalPrice = basePrice + serviceCharge;
    let isFreeNight = 0;

    // Check if user is Subflex member and apply benefits
    const subflex = db.prepare('SELECT id, tier, free_nights_used, free_nights_total FROM subflex_members WHERE user_id = ? AND is_active = 1').get(req.user.id);

    if (subflex && subflex.free_nights_used < subflex.free_nights_total) {
      // Apply one free night
      const freeNightValue = property.price_per_night;
      totalPrice -= freeNightValue;
      isFreeNight = 1;

      // Update free nights used
      db.prepare('UPDATE subflex_members SET free_nights_used = free_nights_used + 1 WHERE id = ?').run(subflex.id);
    }

    const bookingId = uuid();

    db.prepare(`
      INSERT INTO bookings (id, user_id, property_id, check_in, check_out, nights, total_price, service_charge, is_free_night, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run(
      bookingId,
      req.user.id,
      property_id,
      check_in,
      check_out,
      nights,
      totalPrice,
      serviceCharge,
      isFreeNight,
      'confirmed'
    );

    res.status(201).json({
      message: 'Booking created successfully',
      booking: {
        id: bookingId,
        property_id,
        check_in,
        check_out,
        nights,
        total_price: totalPrice,
        service_charge: serviceCharge,
        is_free_night: isFreeNight,
        status: 'confirmed'
      }
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// GET /api/bookings/:id
router.get('/:id', verifyToken, (req, res) => {
  try {
    const booking = db.prepare(`
      SELECT
        b.id, b.user_id, b.property_id, b.check_in, b.check_out,
        b.nights, b.total_price, b.service_charge, b.is_free_night,
        b.status, b.created_at,
        p.title, p.city, p.price_per_night, p.address,
        json_extract(p.images, '$[0]') as image
      FROM bookings b
      JOIN properties p ON b.property_id = p.id
      WHERE b.id = ? AND b.user_id = ?
    `).get(req.params.id, req.user.id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

module.exports = router;
