from rest_framework.test import APITestCase
from django.contrib.auth.models import User
from .models import Product
from vendors.models import Vendor


class ProductsAPITest(APITestCase):
    def setUp(self):
        self.vendor = Vendor.objects.create(name='ACME', slug='acme')
        self.product = Product.objects.create(name='Widget', slug='widget', price='9.99', inventory=10, vendor=self.vendor)

    def test_product_list(self):
        r = self.client.get('/api/products/')
        self.assertEqual(r.status_code, 200)
        self.assertTrue(len(r.data) >= 1)

    def test_product_create_requires_auth(self):
        data = {'name': 'New', 'slug': 'new', 'price': '5.00', 'inventory': 3, 'vendor': self.vendor.id}
        r = self.client.post('/api/products/', data)
        self.assertIn(r.status_code, (401, 403))

        admin = User.objects.create_superuser('admin', 'admin@example.com', 'adminpass')
        self.client.force_login(admin)
        r2 = self.client.post('/api/products/', data)
        self.assertEqual(r2.status_code, 201)

