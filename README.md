Multi-vendor E-commerce (Django)

Overview
- Django project with apps: `users`, `products`, `vendors`, `orders`.
- REST API provided by Django REST Framework (token auth).

Quick start

1. Create venv and install:

```bash
python -m venv .venv
. .venv/bin/activate   # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. Run migrations and tests

```bash
python manage.py migrate
python manage.py test
```

APIs
- `POST /api/auth/register/` — register user
- `POST /api/auth/login/` — obtain token
- `GET|PATCH /api/auth/profile/` — profile
- `GET|POST /api/products/` — products
- `GET|POST /api/vendors/` — vendors
- `GET /api/cart/`, `POST /api/cart/add_item/`, `POST /api/cart/checkout/` — cart & checkout
- `GET|PATCH /api/orders/` — orders (owners/admins/vendors have scoped access)

CI
- GitHub Actions workflow at `.github/workflows/ci.yml` runs tests and flake8.

Notes
- Checkout simulates payments (`mock_payment_success`) and assigns mock tracking IDs.
- Vendors can view orders containing their products but cannot create or modify orders.
# Ecommerce-website-
