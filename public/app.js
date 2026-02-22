const { useState, useEffect, useContext, createContext, useCallback, useRef } = React;

// ============ UTILITIES ============

const formatPrice = (amount) => {
  return '₦' + amount.toLocaleString('en-NG');
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' });
};

const daysBetween = (start, end) => {
  const s = new Date(start);
  const e = new Date(end);
  return Math.ceil((e - s) / (1000 * 60 * 60 * 24));
};

// ============ API UTILITY ============

const api = {
  token: typeof localStorage !== 'undefined' ? localStorage.getItem('99keys_token') : null,
  setToken(t) {
    this.token = t;
    if (typeof localStorage !== 'undefined') {
      if (t) localStorage.setItem('99keys_token', t);
      else localStorage.removeItem('99keys_token');
    }
  },
  async request(url, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;
    try {
      const res = await fetch(url, { ...options, headers: { ...headers, ...options.headers } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      return data;
    } catch (err) {
      console.error('API error:', err);
      throw err;
    }
  },
  get: (url) => api.request(url),
  post: (url, body) => api.request(url, { method: 'POST', body: JSON.stringify(body) }),
};

// ============ AUTH CONTEXT ============

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (api.token) {
      api.get('/api/auth/me')
        .then(d => setUser(d.data || d.user || d))
        .catch(() => api.setToken(null))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/api/auth/login', { email, password });
    api.setToken(data.token);
    setUser(data.user || data.data || data);
    return data;
  };

  const register = async (info) => {
    const data = await api.post('/api/auth/register', info);
    api.setToken(data.token);
    setUser(data.user || data.data || data);
    return data;
  };

  const logout = () => {
    api.setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// ============ SIMPLE ROUTER ============

function useRouter() {
  const [path, setPath] = useState(window.location.hash.slice(1) || '/');

  useEffect(() => {
    const handler = () => setPath(window.location.hash.slice(1) || '/');
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const navigate = (to) => {
    window.location.hash = to;
  };

  return { path, navigate };
}

// ============ ICON COMPONENT ============

const Icon = ({ name, size = 20, color = 'currentColor', className = '' }) => {
  const icons = {
    home: <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />,
    search: <><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></>,
    star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill={color} />,
    'star-outline': <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
    user: <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
    heart: <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />,
    'map-pin': <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></>,
    bed: <><path d="M2 4v16" /><path d="M2 8h18a2 2 0 012 2v10" /><path d="M2 17h20" /><path d="M6 8v9" /></>,
    bath: <path d="M4 19a2 2 0 012-2h12a2 2 0 012 2v1H4v-1zM16 5a2 2 0 100-4 2 2 0 000 4z" />,
    wifi: <><path d="M5 12.55a11 11 0 0114.08 0" /><path d="M1.42 9a16 16 0 0121.16 0" /><path d="M8.53 16.11a6 6 0 016.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></>,
    zap: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10" />,
    car: <><path d="M14 16H9m10 0h3v-3.15a1 1 0 00-.84-.99L16 11l-2.7-3.6a1 1 0 00-.8-.4H5.24a2 2 0 00-1.8 1.1l-1.6 3.2A2 2 0 001 12.72V16h3" /><circle cx="6.5" cy="16.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" /></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    'arrow-left': <><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>,
    x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
    menu: <><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></>,
    bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" /></>,
    check: <polyline points="20 6 9 17 4 12" />,
    gift: <><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><line x1="12" y1="22" x2="12" y2="7" /><path d="M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" /></>,
    'trending-up': <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>,
    award: <><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></>,
    users: <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></>,
    building: <><rect x="4" y="2" width="16" height="20" rx="2" ry="2" /><line x1="9" y1="6" x2="9.01" y2="6" /><line x1="15" y1="6" x2="15.01" y2="6" /><line x1="9" y1="10" x2="9.01" y2="10" /><line x1="15" y1="10" x2="15.01" y2="10" /><line x1="9" y1="14" x2="9.01" y2="14" /><line x1="15" y1="14" x2="15.01" y2="14" /><line x1="9" y1="18" x2="9.01" y2="18" /><line x1="15" y1="18" x2="15.01" y2="18" /></>,
    wallet: <><rect x="1" y="5" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></>,
    'log-out': <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>,
    chevron: <polyline points="15 18 9 12 15 6" />,
    'chevron-right': <polyline points="9 18 15 12 9 6" />,
    plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
    minus: <line x1="5" y1="12" x2="19" y2="12" />,
    'dollar-sign': <><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 000 7H6" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></>,
    'eye': <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
    'eye-off': <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {icons[name] || null}
    </svg>
  );
};

// ============ UI COMPONENTS ============

function StarRating({ rating = 0, size = 16, interactive = false, onRate = null }) {
  const [hover, setHover] = useState(0);
  const displayed = hover || rating;

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          onMouseEnter={() => interactive && setHover(i)}
          onMouseLeave={() => interactive && setHover(0)}
          onClick={() => interactive && onRate && onRate(i)}
          className={interactive ? 'cursor-pointer' : ''}
        >
          <Icon
            name={i <= displayed ? 'star' : 'star-outline'}
            size={size}
            color={i <= displayed ? '#D4A843' : '#ccc'}
          />
        </div>
      ))}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold border-t-navy"></div>
      <p className="mt-4 text-navy font-medium">Loading...</p>
    </div>
  );
}

function TopBar({ user, navigate }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-white shadow-sm">
      <div className="h-14 px-4 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-navy">99</span>
          <span className="text-lg font-bold text-gold">Keys</span>
        </div>
        <button onClick={() => navigate('/notifications')} className="p-2 hover:bg-gray-100 rounded-lg">
          <Icon name="bell" size={20} color="#1B3A5C" />
        </button>
      </div>
    </div>
  );
}

function Navbar({ currentPath, navigate, user }) {
  const tabs = [
    { id: 'home', label: 'Home', icon: 'home', path: '/' },
    { id: 'search', label: 'Search', icon: 'search', path: '/search' },
    { id: 'subflex', label: 'Subflex', icon: 'star', path: '/subflex' },
    { id: 'bookings', label: 'Bookings', icon: 'calendar', path: '/bookings' },
    { id: 'profile', label: 'Profile', icon: 'user', path: '/profile' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg">
      <div className="flex justify-around h-20">
        {tabs.map(tab => {
          const isActive = currentPath === (tab.id === 'home' ? '' : tab.id);
          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center justify-center flex-1 gap-1 ${
                isActive ? 'text-gold' : 'text-gray-600'
              } transition-colors`}
            >
              <Icon name={tab.icon} size={24} color={isActive ? '#D4A843' : '#999'} />
              <span className={`text-xs font-medium ${isActive ? 'text-gold' : 'text-gray-600'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PropertyCard({ property, navigate, isSubflexMember }) {
  const isFeatured = property.subflex_partner;

  return (
    <div
      onClick={() => navigate(`/property/${property.id}`)}
      className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer fade-in"
    >
      <div className="relative h-56 bg-gradient-to-b from-transparent to-black/40">
        <img
          src={property.image || 'https://via.placeholder.com/300x200?text=Property'}
          alt={property.name}
          className="w-full h-full object-cover"
        />
        {isFeatured && (
          <div className="absolute top-3 right-3 bg-gold text-navy px-3 py-1 rounded-full text-xs font-bold">
            Subflex
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
          <p className="text-white font-bold text-lg">{formatPrice(property.price_per_night)}/night</p>
          {isSubflexMember && property.member_price && (
            <p className="text-gold text-sm font-semibold">
              Member: {formatPrice(property.member_price)}
            </p>
          )}
        </div>
      </div>
      <div className="p-3">
        <h3 className="font-bold text-navy text-sm line-clamp-2">{property.name}</h3>
        <div className="flex items-center gap-1 text-gray-600 text-xs mt-1">
          <Icon name="map-pin" size={14} color="#666" />
          <span>{property.location}</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <StarRating rating={property.rating || 0} size={12} />
          <span className="text-xs text-gray-600">({property.reviews || 0})</span>
        </div>
        <div className="flex gap-3 mt-2 text-xs text-gray-700">
          <div className="flex items-center gap-1">
            <Icon name="bed" size={14} color="#666" />
            <span>{property.bedrooms}bd</span>
          </div>
          <div className="flex items-center gap-1">
            <Icon name="bath" size={14} color="#666" />
            <span>{property.bathrooms}ba</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SubflexBanner({ navigate }) {
  return (
    <div
      onClick={() => navigate('/subflex')}
      className="mx-3 my-4 bg-gradient-to-r from-gold to-gold/70 rounded-2xl p-4 text-navy cursor-pointer hover:shadow-lg transition-shadow"
    >
      <p className="font-bold text-sm mb-1">Save ₦300K+/year with Subflex</p>
      <p className="text-xs opacity-90">Get free nights, zero service charge & more</p>
    </div>
  );
}

function SearchFilters({ filters, setFilters }) {
  const cities = ['All', 'Lagos', 'Abuja'];
  const bedrooms = ['Any', '1', '2', '3', '4+'];
  const sorts = ['Rating', 'Price Low', 'Price High'];

  return (
    <div className="flex flex-col gap-3 px-3 py-3 bg-white border-b border-gray-200">
      <div>
        <p className="text-xs font-bold text-navy mb-2">City</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {cities.map(city => (
            <button
              key={city}
              onClick={() => setFilters({ ...filters, city: city === 'All' ? '' : city })}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                (!filters.city && city === 'All') || filters.city === city
                  ? 'bg-navy text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold text-navy mb-2">Bedrooms</p>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {bedrooms.map(bed => (
            <button
              key={bed}
              onClick={() => setFilters({ ...filters, bedrooms: bed === 'Any' ? '' : bed })}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                (!filters.bedrooms && bed === 'Any') || filters.bedrooms === bed
                  ? 'bg-navy text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {bed}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setFilters({ ...filters, subflex_only: !filters.subflex_only })}
          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
            filters.subflex_only
              ? 'bg-gold text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Subflex Only
        </button>
      </div>
    </div>
  );
}

function BookingModal({ property, user, onClose, onBook }) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [useFreeNight, setUseFreeNight] = useState(false);

  const nights = checkIn && checkOut ? daysBetween(checkIn, checkOut) : 0;
  const basePrice = nights * (property.member_price || property.price_per_night);
  const serviceCharge = user?.subflex_tier ? 0 : Math.ceil(basePrice * 0.1);
  const total = basePrice + serviceCharge;

  const handleBook = () => {
    if (!checkIn || !checkOut) {
      alert('Please select dates');
      return;
    }
    onBook({ checkIn, checkOut, nights, total });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={onClose}>
      <div
        className="w-full bg-white rounded-t-3xl p-6 pb-8 slide-up max-h-96 overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-navy">{property.name}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <Icon name="x" size={20} color="#1B3A5C" />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
            <input
              type="date"
              value={checkIn}
              onChange={e => setCheckIn(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
            <input
              type="date"
              value={checkOut}
              onChange={e => setCheckOut(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>
        </div>

        {nights > 0 && (
          <div className="bg-gray-50 rounded-lg p-3 mb-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700">{nights} nights × {formatPrice(property.member_price || property.price_per_night)}</span>
              <span className="font-medium text-navy">{formatPrice(basePrice)}</span>
            </div>
            {!user?.subflex_tier && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Service Charge (10%)</span>
                <span className="font-medium text-navy">{formatPrice(serviceCharge)}</span>
              </div>
            )}
            {user?.subflex_tier && (
              <div className="flex justify-between text-sm text-success">
                <span>Service Charge (0%)</span>
                <span className="font-medium">-{formatPrice(serviceCharge)}</span>
              </div>
            )}
            <div className="border-t border-gray-200 pt-2 flex justify-between">
              <span className="font-bold text-navy">Total</span>
              <span className="font-bold text-lg text-gold">{formatPrice(total)}</span>
            </div>
          </div>
        )}

        <button
          onClick={handleBook}
          disabled={!checkIn || !checkOut}
          className="w-full bg-gold hover:bg-gold/90 disabled:bg-gray-300 text-navy font-bold py-3 rounded-xl transition-all"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}

// ============ PAGE COMPONENTS ============

function HomePage({ navigate, user }) {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/properties/featured')
      .then(d => setFeatured(d.data || d.properties || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const isSubflexMember = user?.subflex_tier;

  return (
    <div className="pt-top pb-safe">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-navy to-navy/80 text-white px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Find Your Perfect Short-Let</h1>
        <p className="text-white/80 text-sm mb-6">Verified properties across Nigeria</p>

        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar">
          {['Lagos', 'Abuja'].map(city => (
            <button
              key={city}
              onClick={() => navigate(`/search?city=${city}`)}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium whitespace-nowrap"
            >
              {city}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <input
            type="date"
            placeholder="Check-in"
            className="w-full px-3 py-2 rounded-lg text-navy text-sm"
          />
          <input
            type="date"
            placeholder="Check-out"
            className="w-full px-3 py-2 rounded-lg text-navy text-sm"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 px-4 py-6 bg-white/50">
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-xl font-bold text-navy">200+</p>
          <p className="text-xs text-gray-600">Properties</p>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-xl font-bold text-navy">5★</p>
          <p className="text-xs text-gray-600">Average Rating</p>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-xl font-bold text-navy">24/7</p>
          <p className="text-xs text-gray-600">Support</p>
        </div>
        <div className="bg-white rounded-xl p-3 text-center shadow-sm">
          <p className="text-xl font-bold text-navy">100%</p>
          <p className="text-xs text-gray-600">Secure</p>
        </div>
      </div>

      {/* Subflex Banner */}
      {!isSubflexMember && <SubflexBanner navigate={navigate} />}

      {/* Featured Properties */}
      <div className="px-4 py-6">
        <h2 className="text-xl font-bold text-navy mb-4">Featured Properties</h2>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {(featured || []).map(p => (
              <PropertyCard key={p.id} property={p} navigate={navigate} isSubflexMember={isSubflexMember} />
            ))}
          </div>
        )}
      </div>

      {/* Why 99Keys */}
      <div className="px-4 py-6">
        <h2 className="text-lg font-bold text-navy mb-4">Why 99Keys</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: 'shield', title: 'Verified', desc: 'All properties verified' },
            { icon: 'zap', title: 'Instant', desc: 'Book instantly' },
            { icon: 'users', title: '24/7 Support', desc: 'Always here for you' },
            { icon: 'lock', title: 'Secure', desc: 'Safe payments' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-xl p-4 text-center shadow-sm">
              <Icon name={item.icon} size={24} color="#D4A843" className="mx-auto mb-2" />
              <p className="font-semibold text-sm text-navy">{item.title}</p>
              <p className="text-xs text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SearchPage({ navigate, user }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ city: '', bedrooms: '', subflex_only: false });

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.city) params.append('city', filters.city);
    if (filters.bedrooms) params.append('bedrooms', filters.bedrooms);
    if (filters.subflex_only) params.append('subflex_only', 'true');

    api.get(`/api/properties?${params.toString()}`)
      .then(d => setProperties(d.data || d.properties || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [filters]);

  const isSubflexMember = user?.subflex_tier;

  return (
    <div className="pt-top pb-safe">
      <SearchFilters filters={filters} setFilters={setFilters} />

      <div className="px-4 py-4">
        <p className="text-sm text-gray-600 mb-4">
          {properties.length} properties found
        </p>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {properties.map(p => (
              <PropertyCard key={p.id} property={p} navigate={navigate} isSubflexMember={isSubflexMember} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PropertyDetailPage({ navigate, user, propertyId }) {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageIndex, setImageIndex] = useState(0);
  const [showBookingModal, setShowBookingModal] = useState(false);

  useEffect(() => {
    if (!propertyId) {
      navigate('/');
      return;
    }
    api.get(`/api/properties/${propertyId}`)
      .then(d => setProperty(d.data || d.property || d))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [propertyId, navigate]);

  if (loading) return <LoadingSpinner />;
  if (!property) return <div className="pt-20 text-center">Property not found</div>;

  const images = property.images || [property.image];
  const isSubflexMember = user?.subflex_tier;

  return (
    <div className="pt-top pb-safe">
      {/* Header */}
      <div className="px-4 py-3 flex items-center gap-2">
        <button onClick={() => navigate('/search')} className="p-2 hover:bg-gray-100 rounded-lg">
          <Icon name="arrow-left" size={20} color="#1B3A5C" />
        </button>
        <h1 className="text-lg font-bold text-navy flex-1">{property.name}</h1>
      </div>

      {/* Image Gallery */}
      <div className="relative h-80 bg-gray-200 overflow-hidden">
        <div className="flex transition-transform" style={{ transform: `translateX(-${imageIndex * 100}%)` }}>
          {images.map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${property.name} ${i + 1}`}
              className="w-full h-80 object-cover flex-shrink-0"
            />
          ))}
        </div>
        {/* Navigation */}
        <button
          onClick={() => setImageIndex(Math.max(0, imageIndex - 1))}
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 p-2 rounded-full text-white"
        >
          <Icon name="chevron" size={20} color="white" />
        </button>
        <button
          onClick={() => setImageIndex(Math.min(images.length - 1, imageIndex + 1))}
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 p-2 rounded-full text-white"
        >
          <Icon name="chevron-right" size={20} color="white" />
        </button>
        {/* Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setImageIndex(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === imageIndex ? 'bg-white w-6' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Property Info */}
      <div className="px-4 py-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-navy">{property.name}</h2>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Icon name="heart" size={20} color="#E17055" />
            </button>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Icon name="map-pin" size={16} color="#666" />
            <span className="text-sm">{property.location}</span>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <StarRating rating={property.rating || 0} size={14} />
            <span className="text-sm text-gray-600">({property.reviews || 0} reviews)</span>
          </div>
        </div>

        {/* Quick Info */}
        <div className="grid grid-cols-3 gap-2 bg-gray-50 rounded-xl p-3">
          <div className="text-center">
            <Icon name="bed" size={20} color="#1B3A5C" className="mx-auto mb-1" />
            <p className="text-sm font-semibold text-navy">{property.bedrooms}</p>
            <p className="text-xs text-gray-600">Bedrooms</p>
          </div>
          <div className="text-center">
            <Icon name="bath" size={20} color="#1B3A5C" className="mx-auto mb-1" />
            <p className="text-sm font-semibold text-navy">{property.bathrooms}</p>
            <p className="text-xs text-gray-600">Bathrooms</p>
          </div>
          <div className="text-center">
            <Icon name="users" size={20} color="#1B3A5C" className="mx-auto mb-1" />
            <p className="text-sm font-semibold text-navy">{property.guests || 4}</p>
            <p className="text-xs text-gray-600">Guests</p>
          </div>
        </div>

        {/* Host Info */}
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
          <div className="w-12 h-12 bg-gold rounded-full flex items-center justify-center text-navy font-bold text-lg">
            {property.host_name?.charAt(0).toUpperCase() || 'H'}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-navy text-sm">{property.host_name || 'Host'}</p>
            <div className="flex items-center gap-1 text-xs text-green-600">
              <Icon name="check" size={14} color="#00B894" />
              <span>Verified Host</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-bold text-navy mb-2">About</h3>
          <p className="text-sm text-gray-700 leading-relaxed">
            {property.description || 'Beautiful property in a prime location with modern amenities.'}
          </p>
        </div>

        {/* Amenities */}
        {property.amenities && property.amenities.length > 0 && (
          <div>
            <h3 className="font-bold text-navy mb-2">Amenities</h3>
            <div className="grid grid-cols-2 gap-2">
              {property.amenities.map((amenity, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <Icon name={amenity.icon || 'check'} size={16} color="#D4A843" />
                  <span className="text-gray-700">{amenity.name || amenity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews */}
        {property.reviews_list && property.reviews_list.length > 0 && (
          <div>
            <h3 className="font-bold text-navy mb-3">Recent Reviews</h3>
            <div className="space-y-3">
              {property.reviews_list.slice(0, 3).map((review, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-semibold text-sm text-navy">{review.author || 'Guest'}</p>
                    <StarRating rating={review.rating || 0} size={12} />
                  </div>
                  <p className="text-xs text-gray-600 mb-1">{formatDate(review.date)}</p>
                  <p className="text-sm text-gray-700">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Booking Footer */}
      <div className="fixed bottom-20 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-600">Price per night</p>
            <p className="text-2xl font-bold text-gold">{formatPrice(property.member_price || property.price_per_night)}</p>
            {isSubflexMember && property.member_price && (
              <p className="text-xs text-gray-500 line-through">{formatPrice(property.price_per_night)}</p>
            )}
          </div>
          <button
            onClick={() => setShowBookingModal(true)}
            className="bg-gold hover:bg-gold/90 text-navy font-bold px-6 py-3 rounded-xl transition-all"
          >
            Book Now
          </button>
        </div>
      </div>

      {showBookingModal && (
        <BookingModal
          property={property}
          user={user}
          onClose={() => setShowBookingModal(false)}
          onBook={(booking) => {
            console.log('Booking:', booking);
            alert('Booking request received!');
            setShowBookingModal(false);
          }}
        />
      )}
    </div>
  );
}

function SubflexLandingPage({ navigate, user }) {
  const [bookingsPerYear, setBookingsPerYear] = useState(4);
  const [costPerNight, setCostPerNight] = useState(200000);
  const [nightsPerStay, setNightsPerStay] = useState(4);
  const [selectedTier, setSelectedTier] = useState('standard');

  const totalWithoutSubflex = bookingsPerYear * nightsPerStay * costPerNight;
  const serviceChargeTotal = Math.ceil(totalWithoutSubflex * 0.1);
  const withSubflexBase = totalWithoutSubflex;
  const savings = serviceChargeTotal + 320000; // 4 free nights
  const withSubflex = withSubflexBase - savings;

  const tiers = [
    { id: 'lite', name: 'Lite', price: 100000, benefits: ['1 free night/month', 'Zero service charge', '₦10K wallet credit', 'Priority support'] },
    { id: 'standard', name: 'Standard', price: 200000, benefits: ['2 free nights/month', 'Zero service charge', '₦20K wallet credit', 'Priority support', 'Partner discounts'] },
    { id: 'premium', name: 'Premium', price: 400000, benefits: ['4 free nights/month', 'Zero service charge', '₦50K wallet credit', '24/7 VIP support', 'Exclusive properties', 'Partner benefits'], badge: 'Most Popular' },
  ];

  return (
    <div className="pt-top pb-safe">
      {/* Hero */}
      <div className="bg-gradient-to-b from-navy to-navy/80 text-white px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">Save on Every Booking</h1>
        <p className="text-white/80 text-sm mb-6">Join thousands of smart travelers saving with Subflex</p>
        <div className="bg-gold/20 border border-gold/50 rounded-xl p-4">
          <p className="text-gold font-bold">Get started from ₦100K/year</p>
        </div>
      </div>

      {/* Value Cards */}
      <div className="px-4 py-6 grid grid-cols-2 gap-3">
        {[
          { icon: 'gift', title: '4 Free Nights', desc: '₦320K-₦600K value' },
          { icon: 'wallet', title: 'Zero Charges', desc: 'Save ₦50K-₦150K' },
          { icon: 'dollar-sign', title: 'Wallet Credit', desc: '₦20K instant credit' },
          { icon: 'award', title: 'Partner Deals', desc: 'Exclusive discounts' },
        ].map((item, i) => (
          <div key={i} className="bg-white rounded-xl p-4 shadow-sm text-center">
            <Icon name={item.icon} size={24} color="#D4A843" className="mx-auto mb-2" />
            <p className="font-bold text-sm text-navy">{item.title}</p>
            <p className="text-xs text-gray-600">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Calculator */}
      <div className="px-4 py-6 bg-white rounded-2xl mx-3 shadow-sm">
        <h3 className="font-bold text-navy mb-4">Calculate Your Savings</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bookings per year: {bookingsPerYear}
            </label>
            <input
              type="range"
              min="1"
              max="12"
              value={bookingsPerYear}
              onChange={e => setBookingsPerYear(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cost per night: {formatPrice(costPerNight)}
            </label>
            <input
              type="range"
              min="50000"
              max="500000"
              step="50000"
              value={costPerNight}
              onChange={e => setCostPerNight(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nights per stay: {nightsPerStay}
            </label>
            <input
              type="range"
              min="1"
              max="14"
              value={nightsPerStay}
              onChange={e => setNightsPerStay(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        <div className="mt-6 space-y-2 bg-gray-50 rounded-lg p-4">
          <div className="flex justify-between">
            <span className="text-gray-700 text-sm">Without Subflex</span>
            <span className="font-bold text-navy">{formatPrice(totalWithoutSubflex + serviceChargeTotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700 text-sm">With Subflex</span>
            <span className="font-bold text-navy">{formatPrice(Math.max(0, withSubflex))}</span>
          </div>
          <div className="border-t border-gray-200 pt-2 flex justify-between">
            <span className="font-bold text-navy">You Save</span>
            <span className="font-bold text-lg text-green-600">{formatPrice(savings)}</span>
          </div>
        </div>
      </div>

      {/* Pricing Plans */}
      <div className="px-4 py-6">
        <h3 className="font-bold text-navy mb-4 text-lg">Choose Your Plan</h3>
        <div className="space-y-3">
          {tiers.map(tier => (
            <div
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              className={`relative rounded-2xl p-4 cursor-pointer transition-all border-2 ${
                selectedTier === tier.id
                  ? 'border-gold bg-gold/5'
                  : 'border-gray-200 bg-white hover:border-gold/50'
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-3 right-4 bg-gold text-navy px-3 py-1 rounded-full text-xs font-bold">
                  {tier.badge}
                </div>
              )}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-bold text-navy">{tier.name}</h4>
                  <p className="text-lg font-bold text-gold">{formatPrice(tier.price)}/year</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  selectedTier === tier.id ? 'border-gold bg-gold' : 'border-gray-300'
                }`}>
                  {selectedTier === tier.id && (
                    <Icon name="check" size={16} color="white" />
                  )}
                </div>
              </div>
              <div className="space-y-2">
                {tier.benefits.map((benefit, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-700">
                    <Icon name="check" size={14} color="#00B894" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate(user ? '#' : '/login')}
                className="w-full mt-4 bg-gold hover:bg-gold/90 text-navy font-bold py-2 rounded-lg transition-all text-sm"
              >
                Subscribe Now
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Agent Section */}
      <div className="px-4 py-6">
        <h3 className="font-bold text-navy mb-4 text-lg">Become an Agent</h3>
        <div className="grid grid-cols-1 gap-3">
          {[
            { title: 'Part-time', earning: '₦1.8M/year', desc: 'Flexible hours' },
            { title: 'Full-time', earning: '₦6.5M/year', desc: 'Steady income' },
            { title: 'Top Performer', earning: '₦14.4M/year', desc: 'Elite bonuses' },
          ].map((item, i) => (
            <div key={i} className="bg-gradient-to-r from-navy/10 to-gold/10 rounded-xl p-4 border border-gold/20">
              <div className="flex justify-between items-start mb-1">
                <p className="font-bold text-navy">{item.title}</p>
                <p className="text-gold font-bold">{item.earning}</p>
              </div>
              <p className="text-xs text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
        <button
          onClick={() => navigate(user ? '/agent' : '/register')}
          className="w-full mt-4 bg-navy hover:bg-navy/90 text-white font-bold py-3 rounded-xl transition-all"
        >
          Start Earning
        </button>
      </div>

      {/* FAQ */}
      <div className="px-4 py-6">
        <h3 className="font-bold text-navy mb-4 text-lg">FAQ</h3>
        <div className="space-y-2">
          {[
            { q: 'When do I get my free nights?', a: 'Free nights are credited monthly to your account.' },
            { q: 'Can I cancel anytime?', a: 'Yes, cancel your subscription anytime with no penalties.' },
            { q: 'How are free nights calculated?', a: 'Based on your average booking cost and plan tier.' },
            { q: 'Do prices change per season?', a: 'No, Subflex members enjoy locked-in rates year-round.' },
            { q: 'Is there a trial period?', a: 'Yes, 7-day free trial for new members.' },
          ].map((item, i) => (
            <details key={i} className="bg-gray-50 rounded-lg p-3 cursor-pointer group">
              <summary className="flex items-center justify-between font-medium text-navy text-sm">
                {item.q}
                <Icon name="chevron-right" size={16} color="#999" className="group-open:rotate-90 transition-transform" />
              </summary>
              <p className="text-sm text-gray-600 mt-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

function LoginPage({ navigate }) {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy to-navy/80 text-white flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">
            <span className="text-gold">99</span>Keys
          </h1>
          <p className="text-white/80 text-sm">Welcome back</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 mb-6">
          {error && (
            <div className="bg-danger/20 border border-danger/50 text-danger px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-gold/90 disabled:bg-gray-400 text-navy font-bold py-3 rounded-xl transition-all"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="text-center text-white/80 text-sm mb-6">
          Don't have an account?{' '}
          <button onClick={() => navigate('/register')} className="text-gold hover:underline font-semibold">
            Register
          </button>
        </p>

        <div className="bg-white/10 rounded-lg p-3 text-center text-xs text-white/70">
          <p className="font-semibold text-white/90 mb-1">Demo Account</p>
          <p>Email: demo@99keys.com</p>
          <p>Password: demo123</p>
        </div>
      </div>
    </div>
  );
}

function RegisterPage({ navigate }) {
  const { register } = useContext(AuthContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ name, email, phone, password, referral_code: referral });
      navigate('/');
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-navy to-navy/80 text-white flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">
            <span className="text-gold">99</span>Keys
          </h1>
          <p className="text-white/80 text-sm">Create your account</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3 mb-6">
          {error && (
            <div className="bg-danger/20 border border-danger/50 text-danger px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}

          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold text-sm"
            required
          />

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold text-sm"
            required
          />

          <input
            type="tel"
            placeholder="Phone number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold text-sm"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold text-sm"
            required
          />

          <input
            type="text"
            placeholder="Referral code (optional)"
            value={referral}
            onChange={e => setReferral(e.target.value)}
            className="w-full px-4 py-3 rounded-lg text-navy placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gold text-sm"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-gold/90 disabled:bg-gray-400 text-navy font-bold py-3 rounded-xl transition-all"
          >
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-white/80 text-sm">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="text-gold hover:underline font-semibold">
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

function DashboardPage({ navigate, user }) {
  const [status, setStatus] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/subflex/status').then(d => setStatus(d.data || d)),
      api.get('/api/bookings?limit=3').then(d => setBookings(d.data || d.bookings || [])),
    ]).catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const tier = user?.subflex_tier;
  const tierColors = { lite: 'blue', standard: 'gold', premium: 'purple' };
  const tierColor = tierColors[tier] || 'gray';

  return (
    <div className="pt-top pb-safe">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy to-navy/80 text-white px-4 py-6">
        <p className="text-white/80 text-sm mb-1">Welcome back,</p>
        <h1 className="text-2xl font-bold mb-4">{user?.name || 'Guest'}</h1>
        {tier && (
          <div className={`inline-block px-4 py-1 rounded-full text-sm font-bold capitalize bg-${tierColor}/20 border border-${tierColor}`}>
            {tier} Member
          </div>
        )}
      </div>

      {!tier && (
        <div className="mx-3 mt-4 bg-gold/10 border border-gold/50 rounded-2xl p-4">
          <p className="font-bold text-navy mb-2">Join Subflex</p>
          <p className="text-sm text-gray-700 mb-3">Save ₦300K+ per year on bookings</p>
          <button
            onClick={() => navigate('/subflex')}
            className="w-full bg-gold hover:bg-gold/90 text-navy font-bold py-2 rounded-lg text-sm"
          >
            Explore Plans
          </button>
        </div>
      )}

      {tier && status && (
        <>
          {/* Savings Card */}
          <div className="mx-3 mt-4 bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-sm text-gray-600 mb-2">Saved this year</p>
            <p className="text-3xl font-bold text-gold mb-3">{formatPrice(status.savings_this_year || 0)}</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gold h-2 rounded-full"
                style={{ width: `${Math.min((status.savings_this_year || 0) / 500000 * 100, 100)}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-600 mt-2">Goal: ₦500,000</p>
          </div>

          {/* Quick Stats */}
          <div className="px-4 py-4 grid grid-cols-3 gap-3">
            <div className="bg-white rounded-xl p-3 text-center shadow-sm">
              <p className="text-lg font-bold text-gold">{status.free_nights_remaining || 0}</p>
              <p className="text-xs text-gray-600">Free Nights</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center shadow-sm">
              <p className="text-lg font-bold text-navy">{formatPrice(status.wallet_balance || 0)}</p>
              <p className="text-xs text-gray-600">Wallet</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center shadow-sm">
              <p className="text-lg font-bold text-navy">{status.total_bookings || 0}</p>
              <p className="text-xs text-gray-600">Bookings</p>
            </div>
          </div>

          {/* CTA */}
          <div className="mx-3 mb-4 bg-gradient-to-r from-gold to-gold/70 rounded-2xl p-4 text-navy cursor-pointer hover:shadow-lg transition-shadow">
            <p className="font-bold text-sm mb-1">Use Your Free Night</p>
            <p className="text-xs opacity-90">You have {status.free_nights_remaining || 0} nights available</p>
          </div>

          {/* Upcoming Bookings */}
          <div className="px-4 py-4">
            <h3 className="font-bold text-navy mb-3">Upcoming Bookings</h3>
            {bookings.length > 0 ? (
              <div className="space-y-3">
                {bookings.map(booking => (
                  <div key={booking.id} className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-semibold text-navy text-sm">{booking.property_name}</p>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {booking.status || 'confirmed'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mb-1">
                      {formatDate(booking.check_in)} - {formatDate(booking.check_out)}
                    </p>
                    <p className="text-sm font-bold text-gold">{formatPrice(booking.total)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600 text-center py-4">No upcoming bookings</p>
            )}
          </div>

          {/* Referral */}
          <div className="px-4 py-4">
            <h3 className="font-bold text-navy mb-3">Share & Earn</h3>
            <div className="bg-white rounded-xl p-4 border border-gold/20">
              <p className="text-xs text-gray-600 mb-2">Your referral code</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={status.referral_code || 'REF123'}
                  readOnly
                  className="flex-1 px-3 py-2 bg-gray-100 rounded-lg text-sm font-mono text-navy"
                />
                <button className="px-4 py-2 bg-gold hover:bg-gold/90 text-navy rounded-lg transition-all">
                  <Icon name="copy" size={18} color="#1B3A5C" />
                </button>
              </div>
              <p className="text-xs text-gray-600 mt-2">Earn ₦5,000 per referral</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function MyBookingsPage({ navigate, user }) {
  const [tab, setTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/bookings?status=${tab}`)
      .then(d => setBookings(d.data || d.bookings || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [tab]);

  const tabs = ['upcoming', 'past', 'all'];

  return (
    <div className="pt-top pb-safe">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h1 className="text-xl font-bold text-navy">My Bookings</h1>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 px-4 py-3 font-medium text-sm capitalize transition-all border-b-2 ${
              tab === t
                ? 'text-navy border-navy'
                : 'text-gray-600 border-transparent hover:text-navy'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="px-4 py-4">
        {loading ? (
          <LoadingSpinner />
        ) : bookings.length > 0 ? (
          <div className="space-y-3">
            {bookings.map(booking => (
              <div key={booking.id} className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex gap-3">
                  <img
                    src={booking.property_image || 'https://via.placeholder.com/100x100'}
                    alt={booking.property_name}
                    className="w-20 h-20 object-cover"
                  />
                  <div className="flex-1 p-3">
                    <h3 className="font-semibold text-navy text-sm line-clamp-1">{booking.property_name}</h3>
                    <p className="text-xs text-gray-600 mb-2">
                      {formatDate(booking.check_in)} - {formatDate(booking.check_out)}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-navy">{booking.nights} nights</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gold">{formatPrice(booking.total)}</span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          booking.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          booking.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Icon name="calendar" size={48} color="#D4A843" className="mx-auto mb-2 opacity-50" />
            <p className="text-gray-600 text-sm">No {tab} bookings yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

function WalletPage({ navigate, user }) {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/subflex/wallet').then(d => setWallet(d.data || d)),
      api.get('/api/subflex/transactions').then(d => setTransactions(d.data || d.transactions || [])),
    ]).catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="pt-top pb-safe">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <h1 className="text-xl font-bold text-navy">Wallet</h1>
      </div>

      {/* Balance Card */}
      <div className="mx-3 mt-4 bg-gradient-to-br from-navy to-navy/80 text-white rounded-2xl p-6">
        <p className="text-white/80 text-sm mb-2">Available Balance</p>
        <p className="text-4xl font-bold mb-4">{formatPrice(wallet?.balance || 0)}</p>
        <div className="flex gap-3">
          <button className="flex-1 bg-gold hover:bg-gold/90 text-navy font-bold py-2 rounded-lg text-sm">
            Add Funds
          </button>
          <button className="flex-1 bg-white/20 hover:bg-white/30 text-white font-bold py-2 rounded-lg text-sm">
            Withdraw
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="px-4 py-6">
        <h3 className="font-bold text-navy mb-3">Transaction History</h3>
        {transactions.length > 0 ? (
          <div className="space-y-2">
            {transactions.map((tx, i) => (
              <div key={i} className="flex items-center justify-between bg-white rounded-lg p-3 border border-gray-200">
                <div className="flex items-center gap-3 flex-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <Icon
                      name={tx.type === 'credit' ? 'plus' : 'minus'}
                      size={20}
                      color={tx.type === 'credit' ? '#00B894' : '#E17055'}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-navy">{tx.description}</p>
                    <p className="text-xs text-gray-600">{formatDate(tx.date)}</p>
                  </div>
                </div>
                <p className={`font-bold text-sm ${tx.type === 'credit' ? 'text-success' : 'text-danger'}`}>
                  {tx.type === 'credit' ? '+' : '-'}{formatPrice(tx.amount)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600 text-sm py-6">No transactions yet</p>
        )}
      </div>
    </div>
  );
}

function ProfilePage({ navigate, user, logout }) {
  const { logout: ctxLogout } = useContext(AuthContext);

  const handleLogout = () => {
    ctxLogout();
    navigate('/login');
  };

  return (
    <div className="pt-top pb-safe">
      {/* Header */}
      <div className="bg-gradient-to-r from-navy to-navy/80 text-white px-4 py-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-gold rounded-full flex items-center justify-center text-navy font-bold text-2xl">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold">{user?.name || 'Guest'}</h1>
            <p className="text-white/80 text-sm">{user?.email}</p>
            {user?.phone && <p className="text-white/80 text-sm">{user?.phone}</p>}
          </div>
        </div>
      </div>

      {/* Subflex Status */}
      {user?.subflex_tier && (
        <div className="mx-3 mt-4 bg-gold/10 border border-gold/50 rounded-xl p-4">
          <p className="text-sm text-gray-600 mb-1">Subflex Member</p>
          <p className="font-bold text-navy capitalize">{user.subflex_tier} Plan</p>
        </div>
      )}

      {/* Menu */}
      <div className="px-4 py-4 space-y-2">
        {[
          { label: 'My Bookings', icon: 'calendar', action: () => navigate('/bookings') },
          { label: 'Wallet', icon: 'wallet', action: () => navigate('/wallet') },
          user?.is_host && { label: 'Host Dashboard', icon: 'building', action: () => navigate('/host') },
          user?.is_agent && { label: 'Agent Dashboard', icon: 'trending-up', action: () => navigate('/agent') },
          !user?.is_agent && { label: 'Become an Agent', icon: 'award', action: () => navigate('/agent') },
          { label: 'Settings', icon: 'lock', action: () => {} },
        ]
          .filter(Boolean)
          .map((item, i) => (
            <button
              key={i}
              onClick={item.action}
              className="w-full flex items-center gap-3 px-4 py-3 bg-white rounded-lg hover:bg-gray-50 transition-colors border border-gray-200"
            >
              <Icon name={item.icon} size={20} color="#1B3A5C" />
              <span className="font-medium text-navy text-sm">{item.label}</span>
              <Icon name="chevron-right" size={18} color="#999" className="ml-auto" />
            </button>
          ))}
      </div>

      {/* Logout */}
      <div className="px-4 py-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-danger hover:bg-danger/90 text-white rounded-lg font-bold transition-all"
        >
          <Icon name="log-out" size={20} color="white" />
          Logout
        </button>
      </div>

      {/* Version */}
      <div className="text-center py-4">
        <p className="text-xs text-gray-600">99Keys v1.0.0</p>
      </div>
    </div>
  );
}

function HostDashboardPage({ navigate, user }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/hosts/dashboard')
      .then(d => setStats(d.data || d))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="pt-top pb-safe">
      <div className="px-4 py-3 border-b border-gray-200">
        <h1 className="text-xl font-bold text-navy">Host Dashboard</h1>
      </div>

      {stats && (
        <>
          {/* Revenue */}
          <div className="px-4 py-4 grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gold/20">
              <p className="text-xs text-gray-600 mb-1">This Month</p>
              <p className="text-2xl font-bold text-gold">{formatPrice(stats.revenue_this_month || 0)}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <p className="text-xs text-gray-600 mb-1">Total Revenue</p>
              <p className="text-2xl font-bold text-navy">{formatPrice(stats.total_revenue || 0)}</p>
            </div>
          </div>

          {/* Properties */}
          <div className="px-4 py-4">
            <h3 className="font-bold text-navy mb-3">Your Properties</h3>
            {stats.properties && stats.properties.length > 0 ? (
              <div className="space-y-2">
                {stats.properties.map((prop, i) => (
                  <div key={i} className="bg-white rounded-lg p-3 border border-gray-200">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-navy text-sm">{prop.name}</p>
                      <div className="text-right">
                        <p className="text-xs text-gray-600">Occupancy</p>
                        <p className="font-bold text-navy">{prop.occupancy}%</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-gold h-1.5 rounded-full"
                        style={{ width: `${prop.occupancy}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-600 text-sm py-4">No properties yet</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AgentDashboardPage({ navigate, user }) {
  const [stats, setStats] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/agents/dashboard').then(d => setStats(d.data || d)),
      api.get('/api/agents/leaderboard').then(d => setLeaderboard(d.data || d.leaderboard || [])),
    ]).catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="pt-top pb-safe">
      <div className="px-4 py-3 border-b border-gray-200">
        <h1 className="text-xl font-bold text-navy">Agent Dashboard</h1>
      </div>

      {stats && (
        <>
          {/* Commission Cards */}
          <div className="px-4 py-4 grid grid-cols-2 gap-3">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gold/20">
              <p className="text-xs text-gray-600 mb-1">This Month</p>
              <p className="text-2xl font-bold text-gold">{formatPrice(stats.commission_this_month || 0)}</p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
              <p className="text-xs text-gray-600 mb-1">Total Earned</p>
              <p className="text-2xl font-bold text-navy">{formatPrice(stats.total_earned || 0)}</p>
            </div>
          </div>

          {/* Tier Progress */}
          {stats.tier && (
            <div className="mx-3 mt-4 bg-white rounded-xl p-4 shadow-sm border border-gold/20">
              <p className="font-semibold text-navy text-sm mb-2 capitalize">{stats.tier}: {stats.sales_count}/{stats.tier_threshold} sales</p>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gold h-2 rounded-full"
                  style={{ width: `${Math.min((stats.sales_count / stats.tier_threshold) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Referral Code */}
          <div className="px-4 py-4">
            <h3 className="font-bold text-navy mb-2 text-sm">Your Referral Link</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={`99keys.com?ref=${user?.agent_code || 'AGENT123'}`}
                readOnly
                className="flex-1 px-3 py-2 bg-gray-100 rounded-lg text-xs font-mono text-navy"
              />
              <button className="px-3 py-2 bg-gold hover:bg-gold/90 text-navy rounded-lg transition-all">
                <Icon name="copy" size={16} color="#1B3A5C" />
              </button>
            </div>
          </div>

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <div className="px-4 py-4">
              <h3 className="font-bold text-navy mb-3">Top Agents</h3>
              <div className="space-y-2">
                {leaderboard.slice(0, 5).map((agent, i) => (
                  <div key={i} className="flex items-center justify-between bg-white rounded-lg p-3 border border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gold rounded-full flex items-center justify-center text-navy font-bold text-sm">
                        {i + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-navy text-sm">{agent.name}</p>
                        <p className="text-xs text-gray-600">{agent.sales} sales</p>
                      </div>
                    </div>
                    <p className="font-bold text-gold">{formatPrice(agent.commission)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============ MAIN APP ============

function App() {
  const { path, navigate } = useRouter();
  const { user, loading } = useContext(AuthContext);

  // Parse path
  const [route, ...params] = path.split('/').filter(Boolean);
  const routeName = route || '';

  if (loading) return <LoadingSpinner />;

  // Protected routes
  const protectedRoutes = ['dashboard', 'bookings', 'wallet', 'host', 'agent'];
  if (protectedRoutes.includes(routeName) && !user) {
    navigate('/login');
    return null;
  }

  // Render page
  let page;
  switch (routeName) {
    case '':
    case 'home':
      page = <HomePage navigate={navigate} user={user} />;
      break;
    case 'search':
      page = <SearchPage navigate={navigate} user={user} />;
      break;
    case 'property':
      page = <PropertyDetailPage navigate={navigate} user={user} propertyId={params[0]} />;
      break;
    case 'subflex':
      page = <SubflexLandingPage navigate={navigate} user={user} />;
      break;
    case 'login':
      page = <LoginPage navigate={navigate} />;
      break;
    case 'register':
      page = <RegisterPage navigate={navigate} />;
      break;
    case 'dashboard':
      page = <DashboardPage navigate={navigate} user={user} />;
      break;
    case 'bookings':
      page = <MyBookingsPage navigate={navigate} user={user} />;
      break;
    case 'wallet':
      page = <WalletPage navigate={navigate} user={user} />;
      break;
    case 'profile':
      page = <ProfilePage navigate={navigate} user={user} />;
      break;
    case 'host':
      page = <HostDashboardPage navigate={navigate} user={user} />;
      break;
    case 'agent':
      page = <AgentDashboardPage navigate={navigate} user={user} />;
      break;
    default:
      page = <HomePage navigate={navigate} user={user} />;
  }

  const showNav = !['login', 'register'].includes(routeName);

  return (
    <div className="min-h-screen bg-gray-50">
      {showNav && <TopBar user={user} navigate={navigate} />}
      <div className={showNav ? 'pt-14 pb-safe' : ''}>
        {page}
      </div>
      {showNav && <Navbar currentPath={routeName} navigate={navigate} user={user} />}
    </div>
  );
}

// ============ MOUNT APP ============

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
