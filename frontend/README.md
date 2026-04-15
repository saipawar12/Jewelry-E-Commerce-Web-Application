# Pawar Jewellers – Frontend

A modern, premium ecommerce frontend for Pawar Jewellers built with React + Vite + Tailwind CSS.

## Tech Stack

- **React 18** – UI library
- **Vite** – Build tool & dev server
- **Tailwind CSS** – Utility-first styling
- **React Router DOM** – Client-side routing
- **Axios** – HTTP client with JWT interceptors
- **Lucide React** – Icon library

## Project Structure

```
src/
├── api/          # Axios API calls to Django DRF backend
├── components/   # Shared components (Navbar, Footer, ProductCard)
├── context/      # Auth & Cart context providers
├── pages/        # Page components
└── main.jsx      # App entry point
```

## Pages

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | HomePage | Hero slider, categories, new arrivals, bestsellers |
| `/jewellery` | JewelleryPage | Product grid with filters and sort |
| `/product/:id` | ProductDetailPage | Full product detail with tabs |
| `/cart` | CartPage | Shopping cart with summary |
| `/checkout` | CheckoutPage | 3-step checkout with Razorpay |
| `/login` | LoginPage | Sign in / Register |
| `/orders` | OrdersPage | Order history |
| `/legacy` | LegacyPage | Brand story |
| `/contact` | ContactPage | Contact form and store locator |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (proxies /api to localhost:8000)
npm run dev

# Build for production
npm run build
```

## Backend

This frontend connects to a Django DRF backend with:
- JWT Authentication (`/api/auth/`)
- Products & Categories (`/api/products/`, `/api/categories/`)
- Orders (`/api/orders/`)
- Razorpay payment integration (`/api/payment/`)

## Design

- **Theme**: Light, minimal luxury
- **Colors**: White, gray, soft purple (`#7c3aed`)
- **Fonts**: Cormorant Garamond (display) + DM Sans (body)
- **Style**: Pawar Jewellers / Tanishq inspired
