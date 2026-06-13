<div align="center">

# 🛍️ MarketHub

### A Modern Multi-Vendor E-Commerce Platform

[![Django](https://img.shields.io/badge/Django-5.2-092E20?style=for-the-badge&logo=django&logoColor=white)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![DRF](https://img.shields.io/badge/Django_REST_Framework-3.17-ff1709?style=for-the-badge&logo=django&logoColor=white)](https://www.django-rest-framework.org)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

**MarketHub** is a full-stack multi-vendor e-commerce platform where multiple sellers can list and manage their products, and customers can browse, wishlist, cart, and checkout seamlessly.

[🚀 Live Demo](#) · [📖 API Docs](#api-documentation) · [🐛 Report Bug](issues) · [✨ Request Feature](issues)

</div>

---

## 📸 Screenshots

<div align="center">

### 🏠 Home Page
![Home Page](https://via.placeholder.com/900x500/7c3aed/ffffff?text=MarketHub+Home+Page)

### 🛍️ Products Page
![Products Page](https://via.placeholder.com/900x500/7c3aed/ffffff?text=Products+Grid+with+Search+%26+Filters)

### 📦 Product Detail
![Product Detail](https://via.placeholder.com/900x500/7c3aed/ffffff?text=Product+Detail+with+Add+to+Cart)

### 🏪 Vendors Page
![Vendors Page](https://via.placeholder.com/900x500/7c3aed/ffffff?text=Vendors+Store+Grid)

### 🛒 Cart & Checkout
![Cart Page](https://via.placeholder.com/900x500/7c3aed/ffffff?text=Cart+with+Order+Summary)

### 📋 Orders History
![Orders Page](https://via.placeholder.com/900x500/7c3aed/ffffff?text=Order+History+with+Status+Badges)

</div>

---

## ✨ Features

### 🛒 Customer Features
- Browse products with **search**, **sort**, and **category filter chips**
- **Wishlist** — save favourite products (persists in localStorage)
- **Cart** — add, update quantity, remove items with live stock check
- **Checkout** with automatic shipping cost calculation
- **Order history** with real-time status tracking
- **Recently viewed** products on home page
- **Dark mode** toggle with persistence

### 🏪 Vendor Features
- Register and manage your own store
- Add, edit, delete your products with inventory tracking
- View orders that contain your products (read-only)
- Vendor approval system managed by admin

### 🔐 Auth & Security
- Token-based authentication (DRF `authtoken`)
- Register returns token immediately — logged in right after signup
- Username + email duplicate validation
- Password strength validation
- Auto profile creation on registration

### ⚙️ Technical Features
- **Swagger UI** API documentation at `/api/docs/`
- **Atomic checkout** — full DB transaction, inventory safe
- **Pagination** on all list endpoints
- **CORS** configured for local development
- **WhiteNoise** for serving static files
- **Docker** support with multi-stage build
- **Postman collection** included

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Django 5.2, Django REST Framework 3.17 |
| **Frontend** | React 19, React Router 6, Vite 8 |
| **Auth** | DRF Token Authentication |
| **API Docs** | drf-spectacular (OpenAPI 3 + Swagger UI) |
| **Static Files** | WhiteNoise |
| **CORS** | django-cors-headers |
| **Database** | SQLite (dev) |
| **Container** | Docker (multi-stage build) |

---

## 📁 Project Structure

```
ecommerce/
├── ecommerce/              # Django project config
│   ├── settings.py         # All settings
│   ├── urls.py             # Root URL config
│   └── frontend/           # React frontend (Vite)
│       └── src/
│           ├── pages/      # Products, Cart, Orders, Vendors, Wishlist
│           ├── App.jsx     # Root component, routing, auth
│           ├── api.js      # Fetch wrapper with token auth
│           └── index.css   # Design system & styles
├── users/                  # Auth, registration, profiles
├── products/               # Product listings, categories
├── vendors/                # Vendor stores, approval
├── orders/                 # Cart, checkout, orders, payments
├── requirements.txt
├── Dockerfile
└── manage.py
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- pip

### 1. Clone the repository

```bash
git clone https://github.com/your-username/markethub.git
cd markethub/ecommerce
```

### 2. Set up the backend

```bash
# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser

# Start backend server
python manage.py runserver
```

Backend runs at → **http://localhost:8000**

### 3. Set up the frontend

Open a **second terminal**:

```bash
cd ecommerce/frontend

# Install dependencies
npm install

# Start frontend dev server
npm run dev
```

Frontend runs at → **http://localhost:5173**

---

## 🔗 Important URLs

| URL | Description |
|---|---|
| `http://localhost:5173` | React Frontend |
| `http://localhost:8000/admin/` | Django Admin Panel |
| `http://localhost:8000/api/docs/` | Swagger API Docs |
| `http://localhost:8000/api/schema/` | OpenAPI Schema |

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Register new user, returns token | ❌ |
| `POST` | `/api/auth/login/` | Login, returns token | ❌ |
| `GET` | `/api/auth/profile/` | Get current user profile | ✅ |
| `PATCH` | `/api/auth/profile/` | Update profile | ✅ |

### Products

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/products/` | List all products | ❌ |
| `GET` | `/api/products/?vendor=1` | Filter by vendor | ❌ |
| `GET` | `/api/products/?category=electronics` | Filter by category | ❌ |
| `GET` | `/api/products/?in_stock=1` | Only in-stock products | ❌ |
| `GET` | `/api/products/?search=shoes` | Search products | ❌ |
| `GET` | `/api/products/:id/` | Product detail | ❌ |
| `POST` | `/api/products/` | Create product | ✅ Vendor |
| `PATCH` | `/api/products/:id/` | Update product | ✅ Owner |
| `DELETE` | `/api/products/:id/` | Delete product | ✅ Owner |

### Vendors

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/vendors/` | List all vendors | ❌ |
| `GET` | `/api/vendors/?approved=1` | Only approved vendors | ❌ |
| `GET` | `/api/vendors/:id/` | Vendor detail | ❌ |
| `POST` | `/api/vendors/` | Create vendor | ✅ |
| `PATCH` | `/api/vendors/:id/` | Update vendor | ✅ Owner |

### Cart

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/cart/` | View cart | ✅ |
| `POST` | `/api/cart/add_item/` | Add item to cart | ✅ |
| `POST` | `/api/cart/update_item/` | Update item quantity | ✅ |
| `POST` | `/api/cart/remove_item/` | Remove item | ✅ |
| `POST` | `/api/cart/checkout/` | Checkout & place order | ✅ |

### Orders

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/orders/` | List user's orders | ✅ |
| `GET` | `/api/orders/:id/` | Order detail | ✅ Owner |

---

## 🧪 Example API Requests

### Register

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"username": "john", "email": "john@example.com", "password": "secret123"}'
```

**Response:**
```json
{
  "token": "abc123...",
  "user_id": 1,
  "username": "john",
  "email": "john@example.com"
}
```

### Add to Cart

```bash
curl -X POST http://localhost:8000/api/cart/add_item/ \
  -H "Authorization: Token abc123..." \
  -H "Content-Type: application/json" \
  -d '{"product": 1, "quantity": 2}'
```

### Checkout

```bash
curl -X POST http://localhost:8000/api/cart/checkout/ \
  -H "Authorization: Token abc123..." \
  -H "Content-Type: application/json" \
  -d '{"shipping_address": "123 Main St", "shipping_method": "standard"}'
```

---

## 🐳 Docker

Build and run the entire app (frontend + backend) in one container:

```bash
# Build
docker build -t markethub .

# Run
docker run -p 8000:8000 markethub
```

Visit → **http://localhost:8000**

---

## 🔒 Permission Model

```
┌─────────────┬──────────┬──────────┬──────────┬──────────┐
│ Resource    │ Anyone   │ Customer │ Vendor   │ Admin    │
├─────────────┼──────────┼──────────┼──────────┼──────────┤
│ Products    │ Read     │ Read     │ Own CRUD │ Full     │
│ Vendors     │ Read     │ Read     │ Own CRUD │ Full     │
│ Cart        │ ❌       │ Full     │ ❌       │ Full     │
│ Orders      │ ❌       │ Own      │ View own │ Full     │
│ Profile     │ ❌       │ Own      │ Own      │ Full     │
└─────────────┴──────────┴──────────┴──────────┴──────────┘
```

---

## 🗂️ Database Schema

```
User ──────── Profile
  │
  ├── Vendor ──── Product
  │                  │
  └── Order ─────────┤
        │           Cart ── CartItem
        └── OrderItem
        └── Payment
```

---

## 🛠️ Development

### Run tests

```bash
python manage.py test
```

### Run linter

```bash
flake8 .
```

### Postman Collection

Import the collection from `.postman/multi-vendor-ecommerce.postman_collection.json` to test all endpoints in Postman.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch — `git checkout -b feature/amazing-feature`
3. Commit your changes — `git commit -m 'Add amazing feature'`
4. Push to the branch — `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

<div align="center">

Made with ❤️ using Django + React

⭐ **Star this repo if you found it helpful!**

</div>
