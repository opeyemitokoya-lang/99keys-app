const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/properties
router.get('/', (req, res) => {
  try {
    const {
      city,
      min_price,
      max_price,
      bedrooms,
      subflex_only,
      search,
      sort,
      page = 1,
      limit = 12
    } = req.query;

    let query = 'SELECT * FROM properties WHERE is_active = 1';
    const params = [];

    if (city) {
      query += ' AND city = ?';
      params.push(city);
    }

    if (min_price) {
      query += ' AND price_per_night >= ?';
      params.push(parseInt(min_price));
    }

    if (max_price) {
      query += ' AND price_per_night <= ?';
      params.push(parseInt(max_price));
    }

    if (bedrooms) {
      query += ' AND bedrooms = ?';
      params.push(parseInt(bedrooms));
    }

    if (subflex_only === 'true') {
      query += ' AND is_subflex_partner = 1';
    }

    if (search) {
      query += ' AND (title LIKE ? OR location LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    // Apply sorting
    if (sort === 'price_asc') {
      query += ' ORDER BY price_per_night ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY price_per_night DESC';
    } else if (sort === 'rating') {
      query += ' ORDER BY rating DESC';
    } else {
      query += ' ORDER BY created_at DESC';
    }

    // Count total
    const countQuery = query.replace(/SELECT \*/, 'SELECT COUNT(*) as count');
    const countResult = db.prepare(countQuery).get(...params);
    const total = countResult.count;

    // Apply pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const properties = db.prepare(query).all(...params);

    // Parse JSON fields
    const parsedProperties = properties.map(prop => ({
      ...prop,
      amenities: JSON.parse(prop.amenities),
      images: JSON.parse(prop.images)
    }));

    res.json({
      properties: parsedProperties,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
});

// GET /api/properties/:id
router.get('/:id', (req, res) => {
  try {
    const property = db.prepare('SELECT * FROM properties WHERE id = ?').get(req.params.id);

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const host = db.prepare('SELECT id, name, phone, avatar_url FROM users WHERE id = ?').get(property.host_id);

    const parsed = {
      ...property,
      amenities: JSON.parse(property.amenities),
      images: JSON.parse(property.images),
      host
    };

    res.json(parsed);
  } catch (error) {
    console.error('Get property error:', error);
    res.status(500).json({ error: 'Failed to fetch property' });
  }
});

// GET /api/properties/:id/reviews
router.get('/:id/reviews', (req, res) => {
  try {
    const property = db.prepare('SELECT id FROM properties WHERE id = ?').get(req.params.id);

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const reviews = db.prepare(`
      SELECT id, user_id, rating, comment, user_name, created_at
      FROM reviews
      WHERE property_id = ?
      ORDER BY created_at DESC
    `).all(req.params.id);

    res.json({ reviews });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

module.exports = router;
