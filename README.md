# 🪙 Pawar Jewellery — Full Stack E-Commerce

A premium jewellery e-commerce web application built with **Django + React**.

---

## 🗂 Project Structure

```
pawar_jewellery/
├── backend/                    ← Django project
│   ├── pawar_jewellery/       ← Main Django config
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── store/                 ← Single Django app
│   │   ├── models.py          ← All DB models
│   │   ├── views.py           ← All API views
│   │   ├── serializers.py     ← DRF serializers
│   │   ├── urls.py            ← API routes
│   │   └── admin.py           ← Admin config
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/                  ← React project
    ├── public/index.html
    ├── src/
    │   ├── api/index.js       ← All API calls (Axios)
    │   ├── context/
    │   │   ├── AuthContext.js ← JWT auth state
    │   │   └── CartContext.js ← Cart state
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── Footer.js
    │   │   └── ProductCard.js
    │   ├── pages/
    │   │   ├── HomePage.js
    │   │   ├── JewelleryPage.js
    │   │   ├── ProductDetailPage.js
    │   │   ├── CartPage.js
    │   │   ├── CheckoutPage.js
    │   │   ├── LoginPage.js
    │   │   ├── LegacyPage.js
    │   │   ├── ContactPage.js
    │   │   └── OrdersPage.js
    │   ├── App.js
    │   └── index.js
    └── package.json
```

---

## ⚙️ BACKEND SETUP (Django)

### Step 1 — Create virtual environment
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate
```

### Step 2 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 3 — Run migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 4 — Create Admin user
```bash
python manage.py createsuperuser
# Enter: username, email, password
```

### Step 5 — Seed sample data
```bash
python manage.py seed_data
```

### Step 6 — Start Django server
```bash
python manage.py runserver
```
Django API will run at: **http://localhost:8000**

---

## 💻 FRONTEND SETUP (React)

### Step 1 — Install dependencies
```bash
cd frontend
npm install
```

### Step 2 — Start React app
```bash
npm start
```
React app will run at: **http://localhost:3000**

---

## 🔑 ADMIN LOGIN

- URL: http://localhost:8000/admin
- Username: (what you set in createsuperuser)
- Password: (what you set in createsuperuser)

### What Admin can do:
| Feature | How |
|---|---|
| Add/Edit Products | Admin → Products → Add Product |
| Update Gold Rate | Admin → Metal Rates → Gold → Edit rate_per_gram |
| Update Silver Rate | Admin → Metal Rates → Silver → Edit rate_per_gram |
| Manage Categories | Admin → Categories |
| View/Update Orders | Admin → Orders → Change status |
| Manage Payments | Admin → Payments |

---

## 💳 RAZORPAY SETUP (Test Mode)

1. Go to https://razorpay.com and create a free account
2. Go to Settings → API Keys → Test Mode
3. Copy your **Key ID** and **Key Secret**
4. Open `backend/pawar_jewellery/settings.py`
5. Replace:
```python
RAZORPAY_KEY_ID = 'rzp_test_yourkeyid'       # ← Replace this
RAZORPAY_KEY_SECRET = 'yourkeysecret'          # ← Replace this
```

### Test Card Details (Razorpay Test Mode):
- Card Number: `4111 1111 1111 1111`
- Expiry: Any future date
- CVV: Any 3 digits

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/rates/` | Gold, Silver, Platinum rates |
| GET | `/api/categories/` | All categories |
| GET | `/api/products/` | All products |
| GET | `/api/products/?metal_type=gold` | Filter by metal |
| GET | `/api/products/?featured=true` | Featured products |
| GET | `/api/products/?search=necklace` | Search products |
| GET | `/api/products/<id>/` | Product detail |
| POST | `/api/auth/register/` | Register user |
| POST | `/api/auth/login/` | Login (get JWT) |
| GET | `/api/auth/profile/` | User profile (auth required) |
| GET | `/api/orders/` | User orders (auth required) |
| POST | `/api/orders/` | Create order (auth required) |
| POST | `/api/payment/create/` | Create Razorpay order |
| POST | `/api/payment/verify/` | Verify payment |

---

## 🎨 Design System

| Element | Value |
|---------|-------|
| Primary Gold | `#C9A84C` |
| Gold Light | `#E8C97A` |
| Background | `#FDFAF4` (Cream) |
| Dark BG | `#1A1208` (Ebony) |
| Text | `#6B4F1A` |
| Heading Font | Cormorant Garamond (serif) |
| Body Font | Jost (sans-serif) |

---

## 📱 Pages

| Page | Route |
|------|-------|
| Home | `/` |
| All Jewellery | `/jewellery` |
| Filter by Metal | `/jewellery?metal_type=gold` |
| Filter by Category | `/jewellery?category=necklace` |
| Product Detail | `/product/<id>` |
| Shopping Cart | `/cart` |
| Checkout | `/checkout` |
| Login / Register | `/login` |
| My Orders | `/orders` |
| Our Legacy | `/legacy` |
| Contact | `/contact` |

---

## 🛒 WhatsApp Enquiry

On every product detail page, the **"Enquire on WhatsApp"** button opens WhatsApp with a pre-filled message:

```
Hello, I want enquiry for product: {Product Name} (Price: ₹X,XXX)
```

To change the WhatsApp number, update in `ProductDetailPage.js`:
```js
window.open(`https://wa.me/912012345678?text=${msg}`, '_blank');
// Replace 912012345678 with your number (91 = India code)
```

---

## ✅ Features Checklist

- [x] Django REST Framework API
- [x] JWT Authentication (login / register)
- [x] Gold & Silver rates from backend (Admin-updatable)
- [x] Product CRUD via Admin
- [x] Product filtering (metal, category, search)
- [x] Featured products on homepage
- [x] Shopping cart (localStorage)
- [x] Checkout with shipping address
- [x] Razorpay payment integration (test mode)
- [x] Order creation and tracking
- [x] WhatsApp enquiry button
- [x] Legacy / About page with timeline
- [x] Contact page
- [x] Django Admin for everything
- [x] Premium UI (gold/cream palette)
- [x] Responsive design
- [x] Cormorant Garamond + Jost typography
