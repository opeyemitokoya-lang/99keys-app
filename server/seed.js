const crypto = require('crypto');
const db = require('./db');
const auth = require('./auth');

const DEMO_PASSWORD = 'demo123';

// Initialize database first
db.initDB();

// Helper functions
function randomId() {
  return crypto.randomUUID();
}

function daysAgo(n) {
  const date = new Date();
  date.setDate(date.getDate() - n);
  return date.toISOString();
}

function daysFromNow(n) {
  const date = new Date();
  date.setDate(date.getDate() + n);
  return date.toISOString();
}

function createUser(name, email, phone, role = 'user') {
  return {
    id: randomId(),
    name,
    email,
    password_hash: auth.hashPassword(DEMO_PASSWORD),
    phone,
    role,
    created_at: new Date().toISOString()
  };
}

// Hosts
const hosts = [
  createUser('Adaeze Okonkwo', 'adaeze@99keys.com', '08012345678', 'host'),
  createUser('Emeka Nwosu', 'emeka@99keys.com', '08023456789', 'host'),
  createUser('Fatima Abdullahi', 'fatima@99keys.com', '08034567890', 'host'),
  createUser('Tunde Bakare', 'tunde@99keys.com', '08045678901', 'host'),
  createUser('Grace Osei', 'grace@99keys.com', '08056789012', 'host')
];

// Regular users
const regularUsers = [
  createUser('Chinedu Obi', 'chinedu@email.com', '08067890123'),
  createUser('Zainab Mohammed', 'zainab@email.com', '08078901234'),
  createUser('Kemi Adeyemi', 'kemi@email.com', '08089012345'),
  createUser('Oluwaseun Balogun', 'oluwaseun@email.com', '08090123456'),
  createUser('Amara Eze', 'amara@email.com', '08101234567'),
  createUser('Tobiloba Adesanya', 'tobiloba@email.com', '08112345678'),
  createUser('Ngozi Emenike', 'ngozi@email.com', '08123456789'),
  createUser('Abubakar Sani', 'abubakar@email.com', '08134567890'),
  createUser('Funke Olatunji', 'funke@email.com', '08145678901'),
  createUser('David Essien', 'david@email.com', '08156789012')
];

// Agents
const agents = [
  createUser('Blessing Igwe', 'blessing@agents.99keys.com', '08167890123', 'agent'),
  createUser('Yusuf Garba', 'yusuf@agents.99keys.com', '08178901234', 'agent'),
  createUser('Chidinma Okeke', 'chidinma@agents.99keys.com', '08189012345', 'agent')
];

const allUsers = [...hosts, ...regularUsers, ...agents];

// Properties
const properties = [
  // Lagos Lekki
  { title: 'The Retreat at Lekki', city: 'Lagos', address: 'Lekki Phase 1', price: 180000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: true, tier: 'gold' },
  { title: 'Olive 99 Apartments', city: 'Lagos', address: 'Lekki Phase 1', price: 120000, bedrooms: 2, bathrooms: 1, guests: 4, subflex: true, tier: 'silver' },
  { title: 'Palm Springs Lekki', city: 'Lagos', address: 'Lekki Phase 2', price: 150000, bedrooms: 3, bathrooms: 2, guests: 5, subflex: false, tier: null },
  { title: 'Serenity Suites Lekki', city: 'Lagos', address: 'Lekki Phase 1', price: 160000, bedrooms: 2, bathrooms: 2, guests: 4, subflex: true, tier: 'bronze' },
  { title: 'Lekki Pearl Residence', city: 'Lagos', address: 'Lekki Phase 2', price: 200000, bedrooms: 4, bathrooms: 3, guests: 8, subflex: true, tier: 'gold' },
  { title: 'Azure Bay Apartments', city: 'Lagos', address: 'Lekki Phase 1', price: 140000, bedrooms: 2, bathrooms: 2, guests: 4, subflex: false, tier: null },
  { title: 'The Cove Lekki', city: 'Lagos', address: 'Lekki Phase 1', price: 175000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: true, tier: 'silver' },
  { title: 'Sunset Terraces', city: 'Lagos', address: 'Lekki Phase 2', price: 130000, bedrooms: 2, bathrooms: 1, guests: 4, subflex: false, tier: null },

  // Lagos VI
  { title: 'Skyline Penthouse VI', city: 'Lagos', address: 'Victoria Island', price: 250000, bedrooms: 4, bathrooms: 3, guests: 8, subflex: true, tier: 'gold' },
  { title: 'Victoria Crown Suites', city: 'Lagos', address: 'Victoria Island', price: 220000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: true, tier: 'silver' },
  { title: 'The Palms Residence', city: 'Lagos', address: 'Victoria Island', price: 200000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: false, tier: null },
  { title: 'Harbor View Apartments', city: 'Lagos', address: 'Victoria Island', price: 180000, bedrooms: 2, bathrooms: 2, guests: 4, subflex: true, tier: 'bronze' },
  { title: 'Victoria Crest', city: 'Lagos', address: 'Victoria Island', price: 210000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: false, tier: null },

  // Lagos Ikoyi
  { title: 'Ikoyi Grand Residence', city: 'Lagos', address: 'Ikoyi', price: 240000, bedrooms: 4, bathrooms: 3, guests: 8, subflex: true, tier: 'gold' },
  { title: 'Banana Island Luxury', city: 'Lagos', address: 'Banana Island', price: 280000, bedrooms: 4, bathrooms: 3, guests: 8, subflex: true, tier: 'gold' },
  { title: 'Queens Drive Apartments', city: 'Lagos', address: 'Ikoyi', price: 190000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: false, tier: null },
  { title: 'Ikoyi Heights', city: 'Lagos', address: 'Ikoyi', price: 210000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: true, tier: 'silver' },

  // Abuja Maitama
  { title: 'Maitama Executive Suite', city: 'Abuja', address: 'Maitama', price: 150000, bedrooms: 2, bathrooms: 2, guests: 4, subflex: true, tier: 'silver' },
  { title: 'Asokoro Diplomatic Quarters', city: 'Abuja', address: 'Asokoro', price: 120000, bedrooms: 2, bathrooms: 1, guests: 4, subflex: false, tier: null },
  { title: 'Maitama Heights', city: 'Abuja', address: 'Maitama', price: 140000, bedrooms: 3, bathrooms: 2, guests: 5, subflex: true, tier: 'bronze' },
  { title: 'The Pinnacle Maitama', city: 'Abuja', address: 'Maitama', price: 180000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: true, tier: 'gold' },

  // Abuja Wuse/Jabi
  { title: 'Wuse 2 Modern Loft', city: 'Abuja', address: 'Wuse 2', price: 100000, bedrooms: 1, bathrooms: 1, guests: 2, subflex: false, tier: null },
  { title: 'Jabi Lake Apartments', city: 'Abuja', address: 'Jabi', price: 130000, bedrooms: 2, bathrooms: 1, guests: 4, subflex: true, tier: 'bronze' },
  { title: 'Wuse Central Studios', city: 'Abuja', address: 'Wuse 2', price: 110000, bedrooms: 1, bathrooms: 1, guests: 2, subflex: false, tier: null },
  { title: 'Jabi Waterfront', city: 'Abuja', address: 'Jabi', price: 160000, bedrooms: 3, bathrooms: 2, guests: 6, subflex: true, tier: 'silver' }
];

const amenities = [
  'WiFi', 'AC', '24hr Power', 'Pool', 'Gym', 'Parking', 'Smart TV', 'Kitchen',
  'Security', 'Generator', 'Washing Machine', 'Balcony', 'Work Desk', 'Ocean View'
];

const unsplashPhotos = [
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600',
  'https://images.unsplash.com/photo-1540932239986-fc128078518?w=800&h=600',
  'https://images.unsplash.com/photo-1487346052357-c8e5e5d47eb7?w=800&h=600',
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&h=600',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600',
  'https://images.unsplash.com/photo-1512631539fbf-b773628ff272?w=800&h=600',
  'https://images.unsplash.com/photo-1493857671505-72967e2e2760?w=800&h=600',
  'https://images.unsplash.com/photo-1550581190-9c037395f32c?w=800&h=600'
];

function getRandomItems(arr, count) {
  const result = [];
  const copy = [...arr];
  for (let i = 0; i < count && copy.length > 0; i++) {
    const idx = Math.floor(Math.random() * copy.length);
    result.push(copy[idx]);
    copy.splice(idx, 1);
  }
  return result;
}

// Seed data
function seedData() {
  // Clear all existing data first to prevent duplication
  const fs = require('fs');
  const path = require('path');
  const dataDir = path.join(__dirname, 'data');
  const collections = ['users', 'properties', 'bookings', 'subflex_members', 'agents', 'agent_sales', 'reviews', 'wallet_transactions'];
  collections.forEach(c => {
    const fp = path.join(dataDir, c + '.json');
    fs.writeFileSync(fp, JSON.stringify([], null, 2));
  });
  console.log('Cleared existing data.');
  console.log('Seeding database...');

  // Users
  allUsers.forEach(user => {
    db.insert('users', user);
  });
  console.log(`Created ${allUsers.length} users`);

  // Properties
  properties.forEach((prop, idx) => {
    const hostIdx = idx % hosts.length;
    const host = hosts[hostIdx];

    db.insert('properties', {
      host_id: host.id,
      title: prop.title,
      description: `Beautiful ${prop.bedrooms}-bedroom apartment in ${prop.city}. ${prop.guests} guests max.`,
      location: prop.address,
      city: prop.city,
      address: prop.address,
      price_per_night: prop.price,
      bedrooms: prop.bedrooms,
      bathrooms: prop.bathrooms,
      max_guests: prop.guests,
      amenities: getRandomItems(amenities, 8),
      images: getRandomItems(unsplashPhotos, 4),
      is_subflex_partner: prop.subflex,
      subflex_tier: prop.tier,
      rating: 3.8 + Math.random() * 1.1,
      review_count: Math.floor(5 + Math.random() * 40),
      created_at: daysAgo(Math.floor(Math.random() * 180))
    });
  });
  console.log(`Created ${properties.length} properties`);

  // Subflex members
  const subflexUsers = [regularUsers[0], regularUsers[1], regularUsers[2], regularUsers[3], regularUsers[4]];
  const subflexConfigs = [
    { tier: 'lite', free_nights: 2, wallet: 10000 },
    { tier: 'standard', free_nights: 4, wallet: 20000 },
    { tier: 'standard', free_nights: 4, wallet: 20000 },
    { tier: 'premium', free_nights: 8, wallet: 50000 },
    { tier: 'standard', free_nights: 4, wallet: 20000 }
  ];

  subflexUsers.forEach((user, idx) => {
    const config = subflexConfigs[idx];
    db.insert('subflex_members', {
      user_id: user.id,
      tier: config.tier,
      start_date: daysAgo(60),
      end_date: daysFromNow(305),
      free_nights_total: config.free_nights,
      free_nights_used: Math.floor(config.free_nights * 0.4),
      wallet_balance: Math.floor(config.wallet * 0.6),
      total_saved: 80000 + Math.random() * 100000,
      referral_code: `REF${user.name.replace(/\s/g, '').substring(0, 6).toUpperCase()}`,
      is_active: true
    });
  });
  console.log(`Created ${subflexUsers.length} subflex members`);

  // Agents
  agents.forEach((agent, idx) => {
    db.insert('agents', {
      user_id: agent.id,
      tier: idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze',
      total_sales: 8 + Math.floor(Math.random() * 18),
      total_commission: 240000 + Math.floor(Math.random() * 510000),
      referral_code: ['BLESS99', 'YUSUF99', 'CHIDI99'][idx]
    });
  });
  console.log(`Created ${agents.length} agents`);

  // Bookings
  const allProperties = db.getAll('properties');
  const bookingUsers = [...regularUsers];

  for (let i = 0; i < 50; i++) {
    const user = bookingUsers[Math.floor(Math.random() * bookingUsers.length)];
    const prop = allProperties[Math.floor(Math.random() * allProperties.length)];
    const checkInDays = 5 + Math.floor(Math.random() * 160);
    const nights = 2 + Math.floor(Math.random() * 14);

    const checkIn = daysAgo(checkInDays);
    const checkOut = new Date(new Date(checkIn).getTime() + nights * 24 * 60 * 60 * 1000).toISOString();

    const basePrice = prop.price_per_night * nights;
    const userSubflex = db.query('subflex_members', m => m.user_id === user.id)[0];
    const serviceCharge = userSubflex ? 0 : Math.floor(basePrice * 0.1);

    db.insert('bookings', {
      user_id: user.id,
      property_id: prop.id,
      check_in: checkIn,
      check_out: checkOut,
      nights: nights,
      total_price: basePrice + serviceCharge,
      service_charge: serviceCharge,
      is_free_night: userSubflex && Math.random() > 0.6,
      status: Math.random() > 0.1 ? 'completed' : 'confirmed',
      created_at: daysAgo(checkInDays)
    });
  }
  console.log('Created 50 bookings');

  // Reviews
  const bookings = db.getAll('bookings');
  const completeBookings = bookings.filter(b => b.status === 'completed');

  const reviewComments = [
    'Beautiful apartment with excellent views of the lagoon. AC worked perfectly and the generator kicked in immediately during power outage. Host was very responsive.',
    'Great location in Lekki. Very clean and well-maintained. All amenities working as advertised. Would definitely book again.',
    'Wonderful experience! The property is exactly as described. Staff were helpful and the WiFi was fast throughout my stay.',
    'Excellent shortlet. Price is reasonable and the space is comfortable. Security is top-notch with 24/7 personnel.',
    'Amazing property in Victoria Island! The penthouse views are stunning. Everything works perfectly.',
    'Very impressed with the cleanliness and maintenance. The host responds quickly to any issues.',
    'Perfect for my business trip. Good work desk setup and reliable power supply. Will recommend to colleagues.',
    'The apartment exceeded my expectations. Great amenities and the gym facility was a nice bonus.',
    'Comfortable stay with no complaints. The property is well-located and easily accessible.',
    'Fantastic experience! The booking process was smooth and the check-in was hassle-free.'
  ];

  completeBookings.slice(0, 30).forEach(booking => {
    const user = db.getById('users', booking.user_id);
    if (!user) return;

    db.insert('reviews', {
      user_id: booking.user_id,
      property_id: booking.property_id,
      booking_id: booking.id,
      rating: 4 + Math.random() * 1,
      comment: reviewComments[Math.floor(Math.random() * reviewComments.length)],
      user_name: user.name,
      created_at: new Date(new Date(booking.check_out).getTime() + 86400000).toISOString()
    });
  });
  console.log('Created 30 reviews');

  // Agent Sales
  const agentRecords = db.getAll('agents');
  const saleUsers = regularUsers.slice(0, 5);

  agentRecords.forEach((agent, agentIdx) => {
    const saleCount = 8 + Math.floor(Math.random() * 18);
    for (let i = 0; i < saleCount; i++) {
      const referredUser = saleUsers[Math.floor(Math.random() * saleUsers.length)];
      const tiers = ['lite', 'standard', 'premium'];
      const tier = tiers[Math.floor(Math.random() * tiers.length)];
      const commissionMap = { lite: 5000, standard: 15000, premium: 40000 };

      db.insert('agent_sales', {
        agent_id: agent.id,
        referred_user_id: referredUser.id,
        subscription_tier: tier,
        commission_amount: commissionMap[tier],
        created_at: daysAgo(Math.floor(Math.random() * 180))
      });
    }
  });
  console.log('Created 25 agent sales');

  // Wallet Transactions
  subflexUsers.forEach((user, idx) => {
    const config = subflexConfigs[idx];

    // Signup bonus
    db.insert('wallet_transactions', {
      user_id: user.id,
      amount: config.wallet,
      type: 'credit',
      description: `Signup bonus - ${config.tier} tier`,
      created_at: daysAgo(60)
    });

    // Some usage
    if (Math.random() > 0.3) {
      db.insert('wallet_transactions', {
        user_id: user.id,
        amount: Math.floor(config.wallet * 0.2),
        type: 'debit',
        description: 'Applied to booking',
        created_at: daysAgo(Math.floor(Math.random() * 55))
      });
    }

    // Referral bonus
    if (Math.random() > 0.5) {
      db.insert('wallet_transactions', {
        user_id: user.id,
        amount: 10000,
        type: 'credit',
        description: 'Referral bonus',
        created_at: daysAgo(Math.floor(Math.random() * 30))
      });
    }
  });
  console.log('Created 20 wallet transactions');

  console.log('Database seeding completed!');
}

// Run seeding
seedData();
