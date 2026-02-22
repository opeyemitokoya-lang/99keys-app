# 99Keys - React SPA (No Build Step)

A complete single-page React application for booking short-let apartments in Nigeria. Built with React 18 loaded from CDN, no build step required.

## Architecture

- **React 18** loaded from CDN (UMD build)
- **Babel Standalone** for JSX transformation in the browser
- **Tailwind CSS** from CDN for styling
- **Hash-based routing** for client-side navigation
- **Context API** for state management
- **Single app.js file** with all components (~1,800 lines)

## Files

```
public/
├── index.html      - Main HTML entry point
├── app.js          - All React components & logic (1,824 lines)
├── manifest.json   - PWA manifest
└── README.md       - This file
```

## Project Structure

### index.html
- Loads React 18, ReactDOM, and Babel from CDN
- Configures Tailwind CSS with custom brand colors
- Sets up PWA capabilities
- Mounts the root React app at `#root`

### app.js (Complete App Logic)

#### Utilities
- `formatPrice()` - Format numbers as Nigerian currency
- `formatDate()` - Format dates for display
- `daysBetween()` - Calculate nights between dates

#### Authentication
- `AuthContext` - Manages user login state
- `AuthProvider` - Wraps the app with auth context
- `api` object - Handles all API requests with auth headers

#### Routing
- `useRouter()` - Hash-based client router
- Routes mapped by URL hash: `/#/search`, `/#/property/123`, etc.

#### UI Components
- `Icon` - SVG icon library with 40+ icons
- `StarRating` - Interactive 5-star display
- `LoadingSpinner` - Loading state indicator
- `TopBar` - Fixed header with logo and notifications
- `Navbar` - Fixed bottom navigation (5 tabs)
- `PropertyCard` - Reusable property listing card
- `SubflexBanner` - Premium membership promotion
- `SearchFilters` - City, bedroom, and sort filters
- `BookingModal` - Slide-up booking form

#### Pages
1. **HomePage** - Hero, featured properties, why 99Keys section
2. **SearchPage** - Filter and browse all properties
3. **PropertyDetailPage** - Full property details with gallery, reviews, booking
4. **SubflexLandingPage** - Premium membership with plans and calculator
5. **LoginPage** - Email/password authentication
6. **RegisterPage** - Account creation
7. **DashboardPage** - Subflex member dashboard with savings & referrals
8. **MyBookingsPage** - View upcoming/past bookings
9. **WalletPage** - View balance and transaction history
10. **ProfilePage** - User profile and account menu
11. **HostDashboardPage** - For hosts to manage properties
12. **AgentDashboardPage** - For agents with commission tracking

## Design System

### Brand Colors
- **Navy**: `#1B3A5C` - Primary dark color for headers and text
- **Gold**: `#D4A843` - Primary action color, highlights, CTAs
- **Off-white**: `#F8F9FA` - Background color
- **Green**: `#00B894` - Success indicators
- **Red**: `#E17055` - Danger/error states

### Key Features
- Mobile-first design (375px baseline)
- Rounded corners throughout (rounded-xl, rounded-2xl)
- Subtle shadows for depth
- Smooth transitions on interactive elements
- Safe area support for notches/bottom nav
- Pull-to-refresh native feel

## Running the App

### Option 1: Node.js Server
```bash
cd /sessions/ecstatic-dreamy-johnson/mnt/Downloads/99keys-app
node server.js
# Navigate to http://localhost:3000
```

### Option 2: Live Server
```bash
cd public
npx live-server
```

### Option 3: Python Server
```bash
cd public
python3 -m http.server 8000
# Navigate to http://localhost:8000
```

## API Integration

The app expects a backend API at the same origin with these endpoints:

**Authentication**
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/register` - Create account
- `GET /api/auth/me` - Get current user

**Properties**
- `GET /api/properties` - List properties (supports filtering)
- `GET /api/properties/featured` - Get featured properties
- `GET /api/properties/:id` - Get property details

**Bookings**
- `GET /api/bookings` - List user bookings
- `POST /api/bookings` - Create booking

**Subflex**
- `GET /api/subflex/status` - Get member status
- `POST /api/subflex/subscribe` - Subscribe to tier
- `GET /api/subflex/wallet` - Get wallet info
- `GET /api/subflex/transactions` - Get transactions

**Host/Agent**
- `GET /api/hosts/dashboard` - Host stats
- `GET /api/agents/dashboard` - Agent stats
- `GET /api/agents/leaderboard` - Top agents

## Demo Credentials

For testing the authentication flow:
- Email: `demo@99keys.com`
- Password: `demo123`

## Customization

### Add New Page
1. Create page component in app.js
2. Add route case in `App()` function
3. Update navigation

### Modify Colors
Edit Tailwind config in index.html:
```javascript
colors: {
  navy: { DEFAULT: '#1B3A5C', light: '#2A5A8C' },
  gold: { DEFAULT: '#D4A843', light: '#E8C76A' }
}
```

### Add Icons
Add new icon SVG path to `Icon` component in app.js

## Browser Support

Works in all modern browsers with:
- ES6 support
- React 18 compatibility
- Fetch API
- LocalStorage

## File Sizes

- `index.html` - 2.3 KB
- `app.js` - 72 KB (minified ~40 KB)
- `manifest.json` - 698 B
- **Total**: ~75 KB (before CDN libs)

## Performance

- No build step = instant development
- CDN delivery of React, ReactDOM, Babel
- Inline Tailwind CSS generation
- Hash routing = no server redirects needed
- Single JS file = minimal HTTP requests

## License

Built for 99Keys property booking platform.
