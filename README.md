# DormNest — Student Hostel & Dorm Booking

DormNest is a complete front-end web platform for finding and booking verified
student hostels and dorms across Bangladesh (Dhaka, Chattogram, Rajshahi,
Khulna, Sylhet, Mymensingh, Barishal, Cumilla). Original fictional brand;
all hostels, prices (BDT/month) and reviews are realistic catalogue content.

## Pages
- `index.html` — hero search, featured hostels, browse-by-city, how it works, stats, resident stories
- `hostels.html` — search + filters (city, boys/girls, room type, max budget slider, amenities, favourites), sorting
- Hostel detail modal — photo gallery, amenities, house rules, resident reviews, full booking flow
  (room type, move-in date, stay length, meal/laundry/cleaning/linen add-ons, promo codes
  NEST10 / STUDENT500 / SEMESTER, price breakdown, bKash / Nagad / card payment, booking reference)
- `compare.html` — compare up to 3 hostels side by side (compare tray follows you around the site)
- `roommate.html` — roommate matching quiz with scored, explained matches
- `visit.html` — free hostel visit / video tour booking with date and time slots
- `plans.html` — Nest Free / Plus / Pro membership, monthly–yearly toggle
- `login.html`, `signup.html`, `forgot.html` — account system
- `dashboard.html` — my bookings (with cancellation), favourites, visits, payments, notices, profile, membership
- `about.html`, `contact.html`, `faq.html`

## Tech
Static HTML/CSS/JavaScript, no build step, GitHub Pages compatible.
Warm terracotta/teal co-living design with arched imagery, dark/light theme
toggle (persisted), fully responsive with mobile navigation.

All state (account, bookings, favourites, compare list, visits, membership,
notices, theme) persists in the browser via `localStorage`. Passwords are
stored only as a salted SHA-256 hash — never in plain text and never sent
anywhere. Catalogue: 18 hostels in 8 cities with single/double/shared room
pricing, deposits, meal plans, ratings and beds available.

## Images
Real photography from Pexels under the Pexels License, downloaded into
`images/` (no hotlinking). Sources and license for every file are recorded
in `images/SOURCES.md`.
