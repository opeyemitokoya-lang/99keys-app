const db = require('./db');
const auth = require('./auth');
const { URL } = require('url');

function parseJson(body) {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

function getQueryParams(urlString) {
  try {
    const url = new URL(urlString, 'http://localhost:3001');
    const params = {};
    url.searchParams.forEach((value, key) => {
      params[key] = value;
    });
    return params;
  } catch {
    return {};
  }
}

function daysBetween(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
}

async function handleAPI(req, res, body) {
  const method = req.method;
  const urlPath = req.url.split('?')[0];
  const queryParams = getQueryParams(req.url);

  // Auth Routes
  if (method === 'POST' && urlPath === '/api/auth/register') {
    const data = parseJson(body);
    if (!data || !data.email || !data.password || !data.name || !data.phone) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing required fields' }));
      return;
    }

    const existingUser = db.query('users', u => u.email === data.email)[0];
    if (existingUser) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Email already registered' }));
      return;
    }

    const user = db.insert('users', {
      email: data.email,
      password_hash: auth.hashPassword(data.password),
      name: data.name,
      phone: data.phone,
      role: 'user',
      created_at: new Date().toISOString()
    });

    const token = auth.createToken({ id: user.id, email: user.email });
    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: { user, token }, message: 'User registered successfully' }));
    return;
  }

  if (method === 'POST' && urlPath === '/api/auth/login') {
    const data = parseJson(body);
    if (!data || !data.email || !data.password) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Email and password required' }));
      return;
    }

    const user = db.query('users', u => u.email === data.email)[0];
    if (!user || !auth.verifyPassword(data.password, user.password_hash)) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid credentials' }));
      return;
    }

    const token = auth.createToken({ id: user.id, email: user.email });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: { user, token }, message: 'Login successful' }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/auth/me') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const user = db.getById('users', userPayload.id);
    if (!user) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'User not found' }));
      return;
    }

    const subflex = db.query('subflex_members', m => m.user_id === user.id)[0];
    const response = { ...user };
    if (subflex) {
      response.subflex = subflex;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: response, message: 'User retrieved' }));
    return;
  }

  // Property Routes
  if (method === 'GET' && urlPath === '/api/properties') {
    const city = queryParams.city;
    const minPrice = parseInt(queryParams.min_price) || 0;
    const maxPrice = parseInt(queryParams.max_price) || Infinity;
    const bedrooms = parseInt(queryParams.bedrooms) || null;
    const subflexOnly = queryParams.subflex_only === 'true';
    const search = queryParams.search || '';
    const sort = queryParams.sort || 'price_asc';
    const page = parseInt(queryParams.page) || 1;
    const limit = parseInt(queryParams.limit) || 12;

    let properties = db.getAll('properties');

    if (city) {
      properties = properties.filter(p => p.city === city);
    }

    properties = properties.filter(p => p.price_per_night >= minPrice && p.price_per_night <= maxPrice);

    if (bedrooms) {
      properties = properties.filter(p => p.bedrooms === bedrooms);
    }

    if (subflexOnly) {
      properties = properties.filter(p => p.is_subflex_partner === true);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      properties = properties.filter(p =>
        p.title.toLowerCase().includes(searchLower) ||
        p.city.toLowerCase().includes(searchLower) ||
        p.address.toLowerCase().includes(searchLower)
      );
    }

    if (sort === 'price_asc') {
      properties.sort((a, b) => a.price_per_night - b.price_per_night);
    } else if (sort === 'price_desc') {
      properties.sort((a, b) => b.price_per_night - a.price_per_night);
    } else if (sort === 'rating') {
      properties.sort((a, b) => b.rating - a.rating);
    }

    const total = properties.length;
    const start = (page - 1) * limit;
    const paginated = properties.slice(start, start + limit);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: paginated, total, page, limit }));
    return;
  }

  if (method === 'GET' && urlPath.match(/^\/api\/properties\/[a-f0-9-]+$/)) {
    const id = urlPath.split('/')[3];
    const property = db.getById('properties', id);

    if (!property) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Property not found' }));
      return;
    }

    const host = db.getById('users', property.host_id);
    const reviews = db.query('reviews', r => r.property_id === id);

    const response = {
      ...property,
      host: host || null,
      reviews: reviews
    };

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: response }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/properties/featured') {
    const properties = db.getAll('properties');
    const sorted = properties.sort((a, b) => b.rating - a.rating);
    const featured = sorted.slice(0, 6);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: featured }));
    return;
  }

  // Booking Routes
  if (method === 'GET' && urlPath === '/api/bookings') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const bookings = db.query('bookings', b => b.user_id === userPayload.id);
    const enriched = bookings.map(booking => {
      const property = db.getById('properties', booking.property_id);
      return { ...booking, property };
    });

    enriched.sort((a, b) => new Date(b.check_in) - new Date(a.check_in));

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: enriched }));
    return;
  }

  if (method === 'POST' && urlPath === '/api/bookings') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const data = parseJson(body);
    if (!data || !data.property_id || !data.check_in || !data.check_out) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing required fields' }));
      return;
    }

    const property = db.getById('properties', data.property_id);
    if (!property) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Property not found' }));
      return;
    }

    const nights = daysBetween(data.check_in, data.check_out);
    const basePrice = property.price_per_night * nights;

    const user = db.getById('users', userPayload.id);
    const subflex = db.query('subflex_members', m => m.user_id === userPayload.id)[0];

    let serviceCharge = Math.floor(basePrice * 0.1);
    if (subflex) {
      serviceCharge = 0;
    }

    const totalPrice = basePrice + serviceCharge;

    const booking = db.insert('bookings', {
      user_id: userPayload.id,
      property_id: data.property_id,
      check_in: data.check_in,
      check_out: data.check_out,
      nights: nights,
      total_price: totalPrice,
      service_charge: serviceCharge,
      is_free_night: data.use_free_night ? true : false,
      status: 'confirmed',
      created_at: new Date().toISOString()
    });

    if (subflex && data.use_free_night) {
      db.update('subflex_members', subflex.id, {
        free_nights_used: (subflex.free_nights_used || 0) + 1,
        total_saved: (subflex.total_saved || 0) + basePrice
      });
    }

    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: booking, message: 'Booking created' }));
    return;
  }

  if (method === 'GET' && urlPath.match(/^\/api\/bookings\/[a-f0-9-]+$/)) {
    const id = urlPath.split('/')[3];
    const booking = db.getById('bookings', id);

    if (!booking) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Booking not found' }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: booking }));
    return;
  }

  // Subflex Routes
  if (method === 'GET' && urlPath === '/api/subflex/status') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const subflex = db.query('subflex_members', m => m.user_id === userPayload.id)[0];
    if (!subflex) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: null, message: 'Not a Subflex member' }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: subflex }));
    return;
  }

  if (method === 'POST' && urlPath === '/api/subflex/subscribe') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const data = parseJson(body);
    if (!data || !data.tier) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Tier required' }));
      return;
    }

    const tierConfig = {
      lite: { free_nights: 2, wallet: 10000 },
      standard: { free_nights: 4, wallet: 20000 },
      premium: { free_nights: 8, wallet: 50000 }
    };

    const config = tierConfig[data.tier];
    if (!config) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Invalid tier' }));
      return;
    }

    const startDate = new Date().toISOString();
    const endDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    const member = db.insert('subflex_members', {
      user_id: userPayload.id,
      tier: data.tier,
      start_date: startDate,
      end_date: endDate,
      free_nights_total: config.free_nights,
      free_nights_used: 0,
      wallet_balance: config.wallet,
      total_saved: 0,
      referral_code: `REF-${userPayload.id.substring(0, 8).toUpperCase()}`,
      is_active: true
    });

    db.insert('wallet_transactions', {
      user_id: userPayload.id,
      amount: config.wallet,
      type: 'credit',
      description: `Signup bonus - ${data.tier} tier`,
      created_at: new Date().toISOString()
    });

    res.writeHead(201, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: member, message: 'Subscription created' }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/subflex/wallet') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const transactions = db.query('wallet_transactions', t => t.user_id === userPayload.id);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: transactions }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/subflex/savings') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const subflex = db.query('subflex_members', m => m.user_id === userPayload.id)[0];
    if (!subflex) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ data: null }));
      return;
    }

    const bookings = db.query('bookings', b => b.user_id === userPayload.id && b.is_free_night);
    const freeNightsValue = bookings.reduce((sum, b) => sum + (b.total_price - b.service_charge), 0);

    const savingsData = {
      tier: subflex.tier,
      free_nights_total: subflex.free_nights_total,
      free_nights_used: subflex.free_nights_used,
      free_nights_value: freeNightsValue,
      wallet_balance: subflex.wallet_balance,
      total_saved: subflex.total_saved || 0
    };

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: savingsData }));
    return;
  }

  // Agent Routes
  if (method === 'GET' && urlPath === '/api/agents/dashboard') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const agent = db.query('agents', a => a.user_id === userPayload.id)[0];
    if (!agent) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Agent not found' }));
      return;
    }

    const sales = db.query('agent_sales', s => s.agent_id === agent.id);
    const now = new Date();
    const thisMonthSales = sales.filter(s => {
      const saleDate = new Date(s.created_at);
      return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
    });

    const thisMonthCommission = thisMonthSales.reduce((sum, s) => sum + s.commission_amount, 0);

    const dashboard = {
      agent_id: agent.id,
      tier: agent.tier,
      total_sales: agent.total_sales || 0,
      total_commission: agent.total_commission || 0,
      this_month_sales: thisMonthSales.length,
      this_month_commission: thisMonthCommission,
      referral_code: agent.referral_code
    };

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: dashboard }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/agents/sales') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const agent = db.query('agents', a => a.user_id === userPayload.id)[0];
    if (!agent) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Agent not found' }));
      return;
    }

    const sales = db.query('agent_sales', s => s.agent_id === agent.id);
    const enriched = sales.map(sale => {
      const user = db.getById('users', sale.referred_user_id);
      return { ...sale, referred_user: user };
    });

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: enriched }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/agents/leaderboard') {
    const agents = db.getAll('agents');
    const sorted = agents.sort((a, b) => (b.total_sales || 0) - (a.total_sales || 0));
    const top10 = sorted.slice(0, 10);

    const enriched = top10.map(agent => {
      const user = db.getById('users', agent.user_id);
      return { ...agent, user };
    });

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: enriched }));
    return;
  }

  // Host Routes
  if (method === 'GET' && urlPath === '/api/hosts/dashboard') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const properties = db.query('properties', p => p.host_id === userPayload.id);
    const propertyIds = properties.map(p => p.id);
    const bookings = db.query('bookings', b => propertyIds.includes(b.property_id));

    const now = new Date();
    const thisMonthBookings = bookings.filter(b => {
      const bookDate = new Date(b.created_at);
      return bookDate.getMonth() === now.getMonth() && bookDate.getFullYear() === now.getFullYear();
    });

    const totalRevenue = bookings.reduce((sum, b) => sum + (b.total_price - b.service_charge), 0);
    const thisMonthRevenue = thisMonthBookings.reduce((sum, b) => sum + (b.total_price - b.service_charge), 0);

    const occupancy = properties.length > 0 ? (bookings.length / properties.length) : 0;

    const dashboard = {
      total_properties: properties.length,
      total_bookings: bookings.length,
      total_revenue: totalRevenue,
      this_month_revenue: thisMonthRevenue,
      occupancy_rate: Math.round(occupancy * 100),
      commission_rate: 15
    };

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: dashboard }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/hosts/properties') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const properties = db.query('properties', p => p.host_id === userPayload.id);
    const enriched = properties.map(prop => {
      const bookingCount = db.query('bookings', b => b.property_id === prop.id).length;
      return { ...prop, booking_count: bookingCount };
    });

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: enriched }));
    return;
  }

  if (method === 'GET' && urlPath === '/api/hosts/bookings') {
    const userPayload = auth.extractUser(req);
    if (!userPayload) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    const properties = db.query('properties', p => p.host_id === userPayload.id);
    const propertyIds = properties.map(p => p.id);
    const bookings = db.query('bookings', b => propertyIds.includes(b.property_id));

    const enriched = bookings.map(booking => {
      const property = db.getById('properties', booking.property_id);
      const guest = db.getById('users', booking.user_id);
      return { ...booking, property, guest };
    });

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ data: enriched }));
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Route not found' }));
}

module.exports = { handleAPI };
