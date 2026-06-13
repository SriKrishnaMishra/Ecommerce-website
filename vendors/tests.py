from rest_framework.test import APITestCase
from django.contrib.auth.models import User
from .models import Vendor


class VendorsAPITest(APITestCase):
    def setUp(self):
        self.vendor = Vendor.objects.create(name='Shop', slug='shop')

    def test_vendor_list(self):
        r = self.client.get('/api/vendors/')
        self.assertEqual(r.status_code, 200)
        self.assertTrue(len(r.data) >= 1)

    def test_vendor_create_requires_auth(self):
        data = {'name': 'New Shop', 'slug': 'new-shop'}
        r = self.client.post('/api/vendors/', data)
        self.assertIn(r.status_code, (401, 403))

        admin = User.objects.create_superuser('admin2', 'admin2@example.com', 'adminpass')
        self.client.force_login(admin)
        r2 = self.client.post('/api/vendors/', data)
        self.assertEqual(r2.status_code, 201)

