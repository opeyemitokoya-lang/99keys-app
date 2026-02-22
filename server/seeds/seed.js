const db = require('../db.js');
const crypto = require('crypto');
const { v4: uuid } = require('uuid');

// Check if data already exists
function isSeeded() {
  try {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
    return userCount.count > 0;
  } catch (error) {
    return false;
  }
}

function seedDatabase() {
  if (isSeeded()) {
    console.log('Database already seeded. Skipping...');
    return;
  }

  console.log('Seeding database...');

  const demoPasswordHash = crypto.createHash('sha256').update('demo123').digest('hex');

  // Create Hosts
  const hosts = [
    {
      id: uuid(),
      email: 'adaeze@99keys.com',
      name: 'Adaeze Okonkwo',
      phone: '+234802345678',
      role: 'host',
      city: 'Lagos'
    },
    {
      id: uuid(),
      email: 'emeka@99keys.com',
      name: 'Emeka Nwosu',
      phone: '+234803456789',
      role: 'host',
      city: 'Lagos'
    },
    {
      id: uuid(),
      email: 'fatima@99keys.com',
      name: 'Fatima Abdullahi',
      phone: '+234804567890',
      role: 'host',
      city: 'Abuja'
    },
    {
      id: uuid(),
      email: 'tunde@99keys.com',
      name: 'Tunde Bakare',
      phone: '+234805678901',
      role: 'host',
      city: 'Lagos'
    },
    {
      id: uuid(),
      email: 'grace@99keys.com',
      name: 'Grace Osei',
      phone: '+234806789012',
      role: 'host',
      city: 'Abuja'
    }
  ];

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, name, phone, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  hosts.forEach(host => {
    insertUser.run(
      host.id,
      host.email,
      demoPasswordHash,
      host.name,
      host.phone,
      host.role
    );
  });

  // Create Regular Users and Subflex Members
  const regularUsers = [
    { id: uuid(), email: 'chinedu@email.com', name: 'Chinedu Okoro', phone: '+234807890123' },
    { id: uuid(), email: 'zainab@email.com', name: 'Zainab Mohammed', phone: '+234808901234' },
    { id: uuid(), email: 'david@email.com', name: 'David Thompson', phone: '+234809012345' },
    { id: uuid(), email: 'ngozi@email.com', name: 'Ngozi Eze', phone: '+234810123456' },
    { id: uuid(), email: 'adekunle@email.com', name: 'Adekunle Ogunmola', phone: '+234811234567' },
    { id: uuid(), email: 'jasmine@email.com', name: 'Jasmine Chen', phone: '+234812345678' },
    { id: uuid(), email: 'kamil@email.com', name: 'Kamil Hassan', phone: '+234813456789' },
    { id: uuid(), email: 'victoria@email.com', name: 'Victoria Brown', phone: '+234814567890' },
    { id: uuid(), email: 'ibrahim@email.com', name: 'Ibrahim Malik', phone: '+234815678901' },
    { id: uuid(), email: 'amara@email.com', name: 'Amara Nwosu', phone: '+234816789012' }
  ];

  regularUsers.forEach(user => {
    insertUser.run(
      user.id,
      user.email,
      demoPasswordHash,
      user.name,
      user.phone,
      'user'
    );
  });

  // Create Subflex Members
  const subflex_standard_1 = regularUsers[0];
  const subflex_standard_2 = regularUsers[1];
  const subflex_standard_3 = regularUsers[2];
  const subflex_premium = regularUsers[3];
  const subflex_lite = regularUsers[4];

  const insertSubflexMember = db.prepare(`
    INSERT INTO subflex_members
    (id, user_id, tier, start_date, end_date, free_nights_total, free_nights_used, wallet_balance, total_saved, referral_code, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date();
  const oneYearLater = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());

  const subflex_members_data = [
    {
      user_id: subflex_standard_1.id,
      tier: 'Standard',
      free_nights: 6,
      used: 2,
      wallet: 45000,
      saved: 120000
    },
    {
      user_id: subflex_standard_2.id,
      tier: 'Standard',
      free_nights: 6,
      used: 1,
      wallet: 62000,
      saved: 85000
    },
    {
      user_id: subflex_standard_3.id,
      tier: 'Standard',
      free_nights: 6,
      used: 3,
      wallet: 28000,
      saved: 180000
    },
    {
      user_id: subflex_premium.id,
      tier: 'Premium',
      free_nights: 12,
      used: 5,
      wallet: 150000,
      saved: 450000
    },
    {
      user_id: subflex_lite.id,
      tier: 'Lite',
      free_nights: 3,
      used: 0,
      wallet: 15000,
      saved: 0
    }
  ];

  subflex_members_data.forEach(member => {
    insertSubflexMember.run(
      uuid(),
      member.user_id,
      member.tier,
      now.toISOString().split('T')[0],
      oneYearLater.toISOString().split('T')[0],
      member.free_nights,
      member.used,
      member.wallet,
      member.saved,
      `REF-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      1
    );
  });

  // Create Properties
  const properties_data = [
    // Lagos - Lekki Phase 1
    { host_idx: 0, title: 'The Retreat at Lekki', bedrooms: 2, bathrooms: 2, price: 85000, location: 'Lekki Phase 1', city: 'Lagos', subflex: true, tier: 'gold' },
    { host_idx: 0, title: 'Olive 99 Apartments', bedrooms: 3, bathrooms: 2, price: 120000, location: 'Lekki Phase 1', city: 'Lagos', subflex: true, tier: 'silver' },
    { host_idx: 1, title: 'Skyline Penthouse VI', bedrooms: 4, bathrooms: 3, price: 180000, location: 'Lekki Phase 1', city: 'Lagos', subflex: true, tier: 'gold' },
    { host_idx: 1, title: 'Coastal Comfort Lekki', bedrooms: 2, bathrooms: 1, price: 65000, location: 'Lekki Phase 1', city: 'Lagos', subflex: false },
    { host_idx: 0, title: 'Prime Lekki Estate', bedrooms: 3, bathrooms: 2, price: 95000, location: 'Lekki Phase 1', city: 'Lagos', subflex: true, tier: 'bronze' },

    // Lagos - Victoria Island
    { host_idx: 1, title: 'Elegance at VI', bedrooms: 3, bathrooms: 2, price: 150000, location: 'Victoria Island', city: 'Lagos', subflex: true, tier: 'silver' },
    { host_idx: 2, title: 'Island Retreat Studios', bedrooms: 1, bathrooms: 1, price: 75000, location: 'Victoria Island', city: 'Lagos', subflex: false },
    { host_idx: 2, title: 'Luxury VI Penthouse', bedrooms: 4, bathrooms: 3, price: 220000, location: 'Victoria Island', city: 'Lagos', subflex: true, tier: 'gold' },
    { host_idx: 0, title: 'Contemporary VI Suites', bedrooms: 2, bathrooms: 2, price: 110000, location: 'Victoria Island', city: 'Lagos', subflex: true, tier: 'bronze' },
    { host_idx: 3, title: 'Victoria Comfort Homes', bedrooms: 3, bathrooms: 2, price: 95000, location: 'Victoria Island', city: 'Lagos', subflex: false },

    // Lagos - Ikoyi
    { host_idx: 3, title: 'Ikoyi Executive Suites', bedrooms: 2, bathrooms: 2, price: 100000, location: 'Ikoyi', city: 'Lagos', subflex: true, tier: 'silver' },
    { host_idx: 4, title: 'Waterfront Ikoyi', bedrooms: 3, bathrooms: 2, price: 125000, location: 'Ikoyi', city: 'Lagos', subflex: true, tier: 'gold' },
    { host_idx: 3, title: 'Serene Ikoyi Haven', bedrooms: 2, bathrooms: 1, price: 80000, location: 'Ikoyi', city: 'Lagos', subflex: false },
    { host_idx: 1, title: 'Modern Ikoyi Apartment', bedrooms: 3, bathrooms: 2, price: 115000, location: 'Ikoyi', city: 'Lagos', subflex: true, tier: 'bronze' },
    { host_idx: 0, title: 'Premium Ikoyi Residence', bedrooms: 4, bathrooms: 3, price: 200000, location: 'Ikoyi', city: 'Lagos', subflex: true, tier: 'gold' },

    // Abuja - Maitama
    { host_idx: 2, title: 'Maitama Executive Suite', bedrooms: 3, bathrooms: 2, price: 105000, location: 'Maitama', city: 'Abuja', subflex: true, tier: 'silver' },
    { host_idx: 2, title: 'Diplomatic Quarter Residences', bedrooms: 2, bathrooms: 2, price: 90000, location: 'Maitama', city: 'Abuja', subflex: true, tier: 'bronze' },
    { host_idx: 4, title: 'Maitama Luxury Apartments', bedrooms: 4, bathrooms: 3, price: 160000, location: 'Maitama', city: 'Abuja', subflex: true, tier: 'gold' },
    { host_idx: 4, title: 'Comfortable Maitama Flats', bedrooms: 2, bathrooms: 1, price: 70000, location: 'Maitama', city: 'Abuja', subflex: false },

    // Abuja - Wuse 2
    { host_idx: 2, title: 'Wuse Modern Apartments', bedrooms: 2, bathrooms: 2, price: 80000, location: 'Wuse 2', city: 'Abuja', subflex: true, tier: 'bronze' },
    { host_idx: 4, title: 'Central Wuse Residences', bedrooms: 3, bathrooms: 2, price: 110000, location: 'Wuse 2', city: 'Abuja', subflex: true, tier: 'silver' },
    { host_idx: 2, title: 'Wuse Executive Homes', bedrooms: 2, bathrooms: 1, price: 75000, location: 'Wuse 2', city: 'Abuja', subflex: false },

    // Abuja - Jabi
    { host_idx: 4, title: 'Jabi Lake View', bedrooms: 3, bathrooms: 2, price: 95000, location: 'Jabi', city: 'Abuja', subflex: true, tier: 'silver' },
    { host_idx: 2, title: 'Lakeside Jabi Apartments', bedrooms: 2, bathrooms: 2, price: 85000, location: 'Jabi', city: 'Abuja', subflex: true, tier: 'gold' },
    { host_idx: 4, title: 'Cozy Jabi Stay', bedrooms: 1, bathrooms: 1, price: 60000, location: 'Jabi', city: 'Abuja', subflex: false }
  ];

  const amenities = [
    ['WiFi', 'AC', '24hr Power', 'Pool', 'Gym', 'Parking', 'Smart TV', 'Kitchen', 'Security', 'Generator'],
    ['WiFi', 'AC', '24hr Power', 'Gym', 'Parking', 'Smart TV', 'Kitchen', 'Security'],
    ['WiFi', 'AC', '24hr Power', 'Pool', 'Parking', 'Smart TV', 'Kitchen', 'Generator'],
    ['WiFi', 'AC', 'Parking', 'Smart TV', 'Kitchen'],
    ['WiFi', 'AC', '24hr Power', 'Parking', 'Kitchen', 'Security', 'Generator'],
    ['WiFi', 'AC', '24hr Power', 'Pool', 'Gym', 'Parking', 'Smart TV'],
    ['AC', '24hr Power', 'Parking', 'Kitchen', 'Generator'],
    ['WiFi', 'AC', '24hr Power', 'Pool', 'Parking', 'Smart TV', 'Kitchen', 'Security']
  ];

  const images = [
    ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
    ['https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800'],
    ['https://images.unsplash.com/photo-1571508601348-011af11a209e?w=800', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'],
    ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', 'https://images.unsplash.com/photo-1507652313519-d4dc2b42da23?w=800'],
    ['https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800']
  ];

  const insertProperty = db.prepare(`
    INSERT INTO properties
    (id, host_id, title, description, location, city, address, price_per_night, bedrooms, bathrooms, max_guests, amenities, images, is_subflex_partner, subflex_tier, rating, review_count, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `);

  properties_data.forEach((prop, idx) => {
    const hostId = hosts[prop.host_idx].id;
    const amenitySet = amenities[idx % amenities.length];
    const imageSet = images[idx % images.length];
    const maxGuests = prop.bedrooms * 2;
    const rating = Math.floor(Math.random() * 2) + 4.5;
    const reviewCount = Math.floor(Math.random() * 30) + 5;

    insertProperty.run(
      uuid(),
      hostId,
      prop.title,
      `Beautiful ${prop.bedrooms}-bedroom ${prop.location} property with stunning views and modern amenities.`,
      prop.location,
      prop.city,
      `${Math.floor(Math.random() * 500) + 1} ${prop.location}, ${prop.city}, Nigeria`,
      prop.price,
      prop.bedrooms,
      prop.bathrooms,
      maxGuests,
      JSON.stringify(amenitySet),
      JSON.stringify(imageSet),
      prop.subflex ? 1 : 0,
      prop.subflex ? prop.tier : null,
      rating,
      reviewCount,
      1
    );
  });

  // Create Agents
  const agents_data = [
    { user_idx: 5, tier: 'gold', sales: 45, commission: 2250000 },
    { user_idx: 6, tier: 'silver', sales: 28, commission: 1120000 },
    { user_idx: 7, tier: 'bronze', sales: 12, commission: 360000 }
  ];

  const insertAgent = db.prepare(`
    INSERT INTO agents (id, user_id, tier, total_sales, total_commission, referral_code)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const agentIds = [];
  agents_data.forEach(agent => {
    const agentId = uuid();
    agentIds.push(agentId);
    insertAgent.run(
      agentId,
      regularUsers[agent.user_idx].id,
      agent.tier,
      agent.sales,
      agent.commission,
      `AGENT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    );
  });

  // Create Agent Sales
  const insertAgentSale = db.prepare(`
    INSERT INTO agent_sales (id, agent_id, referred_user_id, subscription_tier, commission_amount, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (let i = 0; i < 12; i++) {
    const agentId = agentIds[i % 3];
    const referredUser = regularUsers[Math.floor(Math.random() * regularUsers.length)];
    const tiers = ['Lite', 'Standard', 'Premium'];
    const tier = tiers[Math.floor(Math.random() * 3)];
    const commissions = { Lite: 15000, Standard: 30000, Premium: 50000 };
    const daysAgo = Math.floor(Math.random() * 180);
    const saleDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    insertAgentSale.run(
      uuid(),
      agentId,
      referredUser.id,
      tier,
      commissions[tier],
      saleDate.toISOString()
    );
  }

  // Create Bookings
  const properties = db.prepare('SELECT id, price_per_night FROM properties').all();
  const insertBooking = db.prepare(`
    INSERT INTO bookings (id, user_id, property_id, check_in, check_out, nights, total_price, service_charge, is_free_night, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (let i = 0; i < 50; i++) {
    const user = regularUsers[i % regularUsers.length];
    const property = properties[i % properties.length];
    const nights = Math.floor(Math.random() * 5) + 1;
    const daysAgo = Math.floor(Math.random() * 180);
    const checkInDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
    const checkOutDate = new Date(checkInDate.getTime() + nights * 24 * 60 * 60 * 1000);

    const basePrice = property.price_per_night * nights;
    const serviceCharge = Math.floor(basePrice * 0.05);
    const totalPrice = basePrice + serviceCharge;

    insertBooking.run(
      uuid(),
      user.id,
      property.id,
      checkInDate.toISOString().split('T')[0],
      checkOutDate.toISOString().split('T')[0],
      nights,
      totalPrice,
      serviceCharge,
      0,
      'confirmed',
      checkInDate.toISOString()
    );
  }

  // Create Reviews
  const bookings = db.prepare('SELECT id, user_id, property_id FROM bookings').all();
  const insertReview = db.prepare(`
    INSERT INTO reviews (id, user_id, property_id, booking_id, rating, comment, user_name, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const reviewComments = [
    'Amazing property! Clean, spacious, and well-equipped. Highly recommended.',
    'Great experience. Host was very responsive and helpful.',
    'Beautiful apartment with excellent amenities. Perfect for my stay.',
    'Very comfortable and close to everything. Would stay again.',
    'Fantastic property! Exceeded my expectations.',
    'Good location, clean rooms, and friendly staff.',
    'Loved the modern design and all the conveniences.',
    'Excellent value for money. Great stay overall.',
    'Host was accommodating and property was immaculate.',
    'Perfect for families. Everything we needed was there.'
  ];

  for (let i = 0; i < 30; i++) {
    const booking = bookings[i % bookings.length];
    const user = regularUsers.find(u => u.id === booking.user_id);
    const rating = Math.floor(Math.random() * 2) + 4;
    const comment = reviewComments[i % reviewComments.length];
    const daysAgo = Math.floor(Math.random() * 180);
    const reviewDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

    insertReview.run(
      uuid(),
      booking.user_id,
      booking.property_id,
      booking.id,
      rating,
      comment,
      user?.name || 'Guest',
      reviewDate.toISOString()
    );
  }

  // Create Wallet Transactions for Subflex Members
  const insertWalletTransaction = db.prepare(`
    INSERT INTO wallet_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const subflex_user_ids = [subflex_standard_1.id, subflex_standard_2.id, subflex_standard_3.id, subflex_premium.id, subflex_lite.id];

  subflex_user_ids.forEach(userId => {
    for (let i = 0; i < 5; i++) {
      const daysAgo = Math.floor(Math.random() * 180);
      const txnDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      const amount = Math.floor(Math.random() * 100000) + 10000;
      const types = ['credit', 'debit', 'cashback'];
      const type = types[Math.floor(Math.random() * 3)];
      const descriptions = [
        'Booking discount',
        'Cashback reward',
        'Free night credit',
        'Referral bonus',
        'Wallet top-up'
      ];
      const description = descriptions[Math.floor(Math.random() * descriptions.length)];

      insertWalletTransaction.run(
        uuid(),
        userId,
        amount,
        type,
        description,
        txnDate.toISOString()
      );
    }
  });

  console.log('Database seeded successfully!');
}

seedDatabase();
