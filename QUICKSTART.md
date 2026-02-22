# 99Keys SPA - Quick Start Guide

## Overview

You have a complete, production-ready React Single Page Application with:
- React 18 loaded from CDN (no build step)
- All components in a single 1,824-line app.js file
- Hash-based routing for client-side navigation
- Full authentication flow
- 12 different pages/screens
- Tailwind CSS styling with brand colors
- Node.js backend server with database

## File Structure

```
99keys-app/
├── public/
│   ├── index.html          (53 lines) - HTML entry point
│   ├── app.js              (1,824 lines) - All React components
│   ├── manifest.json       (19 lines) - PWA manifest
│   └── README.md           - Full documentation
├── server/
│   ├── db.js              - SQLite database management
│   └── routes.js          - API endpoints
├── server.js              - Node.js HTTP server
├── package.json           - Dependencies
└── QUICKSTART.md          - This file
```

## Getting Started

### 1. Install Dependencies (Optional)
```bash
npm install
```

### 2. Start the Server
```bash
node server.js
```

You should see:
```
99Keys backend server running on http://localhost:3001
Database initialized and ready
```

### 3. Open in Browser
Navigate to: **http://localhost:3001**

## App Features

### Pages Implemented

| Page | URL | Description |
|------|-----|-------------|
| Home | `/#/` | Featured properties, hero, stats |
| Search | `/#/search` | Filter properties by city/bedrooms |
| Property Detail | `/#/property/:id` | Full property info with gallery, reviews, booking |
| Subflex | `/#/subflex` | Premium membership plans & calculator |
| Login | `/#/login` | Email/password authentication |
| Register | `/#/register` | Account creation |
| Dashboard | `/#/dashboard` | Member savings, bookings, referrals |
| My Bookings | `/#/bookings` | View all bookings by status |
| Wallet | `/#/wallet` | View balance and transactions |
| Profile | `/#/profile` | User settings and account menu |
| Host Dashboard | `/#/host` | Property management and revenue |
| Agent Dashboard | `/#/agent` | Commission tracking and leaderboard |

### Key Features

✓ **Authentication**
- Login/Register with JWT tokens
- Demo account: demo@99keys.com / demo123
- Protected routes
- Auto-login on page refresh

✓ **Property Listings**
- Browse 200+ verified properties
- Filter by city, bedrooms, subflex partners
- Property details with gallery and reviews
- Instant booking with date selection

✓ **Subflex Premium**
- Membership plans: Lite, Standard, Premium
- Savings calculator
- Free nights, wallet credits, zero service charges
- Member-exclusive pricing

✓ **Booking System**
- Date picker for check-in/check-out
- Price breakdown with service charges
- Member discounts
- Booking history and management

✓ **User Dashboard**
- Savings tracking
- Free nights remaining
- Wallet balance
- Referral code with earning tracking

✓ **Agent Program**
- Commission calculation
- Sales tier progression
- Leaderboard
- Referral link sharing

### Components (19 Total)

**Layout:**
- TopBar - Header with logo and notifications
- Navbar - Bottom navigation (5 tabs)

**UI:**
- Icon - 40+ SVG icons
- StarRating - 5-star display
- LoadingSpinner - Loading state
- PropertyCard - Property listing card
- SubflexBanner - Membership CTA
- SearchFilters - Filter controls
- BookingModal - Booking form

**Pages:**
- HomePage
- SearchPage
- PropertyDetailPage
- SubflexLandingPage
- LoginPage
- RegisterPage
- DashboardPage
- MyBookingsPage
- WalletPage
- ProfilePage
- HostDashboardPage
- AgentDashboardPage

## Design System

### Colors
```
Navy:      #1B3A5C  (headers, primary text)
Gold:      #D4A843  (buttons, accents, highlights)
Off-white: #F8F9FA  (background)
Success:   #00B894  (positive feedback)
Danger:    #E17055  (errors, warnings)
```

### Typography
- Font: Inter (Google Fonts)
- Headlines: 600-800 weight
- Body: 400-500 weight

### Spacing & Layout
- Mobile-first (375px baseline)
- 8px grid spacing
- Rounded corners (rounded-lg, rounded-xl, rounded-2xl)
- Subtle shadows (shadow-sm, shadow-md)

## API Endpoints

The app expects these API routes:

### Auth
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/auth/me` - Current user

### Properties
- `GET /api/properties` - List all
- `GET /api/properties/featured` - Featured
- `GET /api/properties/:id` - Details

### Bookings
- `GET /api/bookings` - List
- `POST /api/bookings` - Create

### Subflex
- `GET /api/subflex/status` - Member status
- `POST /api/subflex/subscribe` - Subscribe
- `GET /api/subflex/wallet` - Wallet info

### Host/Agent
- `GET /api/hosts/dashboard` - Host stats
- `GET /api/agents/dashboard` - Agent stats
- `GET /api/agents/leaderboard` - Top agents

## Development

### No Build Step
The app uses:
- React from CDN (no npm install)
- Babel Standalone for JSX transformation
- Tailwind CSS from CDN
- All in one HTML file + one JS file

### Add a New Component
1. Add function to `app.js`
2. Export as component
3. Use in other components via JSX

### Add a New Page
1. Create function component in `app.js`
2. Add case in `App()` router function
3. Add navigation button

### Add an Icon
1. Find SVG path
2. Add to `Icon` component
3. Use with `<Icon name="icon-name" />`

## Performance Tips

- Images are lazy-loaded in galleries
- Navigation is instant (hash routing)
- No build step = faster development
- Minimal dependencies = smaller bundle
- CDN delivery = fast loading

## Debugging

### Check Browser Console
- JavaScript errors appear in console
- API responses logged for debugging
- Use `localStorage` inspection for tokens

### Clear Data
```javascript
// In browser console:
localStorage.removeItem('99keys_token')
location.reload()
```

### Test API
Use curl or Postman:
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@99keys.com","password":"demo123"}'
```

## Customization

### Change Brand Colors
Edit `tailwind.config` in index.html:
```javascript
colors: {
  navy: { DEFAULT: '#1B3A5C', light: '#2A5A8C' },
  gold: { DEFAULT: '#D4A843', light: '#E8C76A' }
}
```

### Change App Title
Edit in `index.html`:
```html
<title>99Keys - Book Short-Let Apartments in Nigeria</title>
```

### Add More Properties
Add to database via API:
```bash
curl -X POST http://localhost:3001/api/properties \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Luxury Penthouse",
    "location": "Lagos",
    "price_per_night": 250000,
    "bedrooms": 3,
    "bathrooms": 2
  }'
```

## Troubleshooting

### App won't start
- Check Node.js version: `node --version` (need v14+)
- Check port 3001 is free: `lsof -i :3001`
- Check dependencies: `npm install`

### Styling not showing
- Tailwind CDN may be blocked
- Check browser console for CSS errors
- Try refreshing with Ctrl+Shift+R

### API calls failing
- Check server is running: `http://localhost:3001`
- Check CORS headers in network tab
- Verify request body format

### Login not working
- Check database is initialized
- Try demo account: demo@99keys.com / demo123
- Check browser cookies/storage

## Production Deployment

### Build for Production
```bash
# No build step needed!
# Just deploy the public/ folder
```

### Deploy to Vercel
```bash
vercel --prod
```

### Deploy to Netlify
```bash
npm run build  # if you set up build script
# Deploy public/ folder
```

### Set Environment Variables
```bash
export NODE_ENV=production
export PORT=8080
node server.js
```

## Next Steps

1. ✓ App is ready to use
2. Test all pages and features
3. Customize colors/content for your brand
4. Connect to your backend API
5. Deploy to production

## Support

For questions about:
- React: https://react.dev
- Tailwind: https://tailwindcss.com
- Node.js: https://nodejs.org

## License

Built for 99Keys property booking platform.
