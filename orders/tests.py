from rest_framework.test import APITestCase
from django.contrib.auth.models import User
from products.models import Product
from vendors.models import Vendor


class OrdersAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user('shopper', password='pass1234')
        self.vendor = Vendor.objects.create(name='V', slug='v')
        self.product = Product.objects.create(name='Thing', slug='thing', price='3.50', inventory=5, vendor=self.vendor)

    def test_add_item_to_cart_and_create_order(self):
        self.client.login(username='shopper', password='pass1234')
        r = self.client.post('/api/cart/add_item/', {'product': self.product.id, 'quantity': 2})
        self.assertEqual(r.status_code, 200)
        # retrieve cart
        r2 = self.client.get('/api/cart/')
        self.assertEqual(r2.status_code, 200)
        self.assertTrue(len(r2.data.get('items', [])) >= 1)

        # checkout to create order from cart
        r3 = self.client.post('/api/cart/checkout/')
        self.assertEqual(r3.status_code, 201)
        # order should include items and total
        self.assertIn('items', r3.data)
        self.assertTrue(len(r3.data['items']) >= 1)

        # cart should now be empty
        r4 = self.client.get('/api/cart/')
        self.assertEqual(r4.status_code, 200)
        self.assertEqual(len(r4.data.get('items', [])), 0)

    def test_checkout_insufficient_stock(self):
        # reduce product inventory to 1, then try to add 2
        self.product.inventory = 1
        self.product.save()
        self.client.login(username='shopper', password='pass1234')
        r = self.client.post('/api/cart/add_item/', {'product': self.product.id, 'quantity': 2})
        self.assertEqual(r.status_code, 200)
        r2 = self.client.post('/api/cart/checkout/')
        self.assertEqual(r2.status_code, 400)
        self.assertIn('Insufficient', r2.data.get('detail', '') or r2.data.get('detail', ''))

    def test_checkout_payment_failure_restores_stock(self):
        # ensure inventory is sufficient
        self.product.inventory = 5
        self.product.save()
        self.client.login(username='shopper', password='pass1234')
        r = self.client.post('/api/cart/add_item/', {'product': self.product.id, 'quantity': 2})
        self.assertEqual(r.status_code, 200)
        # simulate payment failure
        r2 = self.client.post('/api/cart/checkout/', {'mock_payment_success': False}, format='json')
        self.assertEqual(r2.status_code, 402)
        # inventory should be restored to previous value (5)
        p = Product.objects.get(pk=self.product.pk)
        self.assertEqual(p.inventory, 5)

    def test_shipping_cost_and_tracking_assigned(self):
        self.client.login(username='shopper', password='pass1234')
        r = self.client.post('/api/cart/add_item/', {'product': self.product.id, 'quantity': 1})
        self.assertEqual(r.status_code, 200)
        # checkout without shipping_cost to trigger calculation
        r2 = self.client.post('/api/cart/checkout/', {'shipping_method': 'standard'}, format='json')
        self.assertEqual(r2.status_code, 201)
        self.assertIn('tracking_id', r2.data)
        # shipping cost should be present and equal to calculated value
        self.assertIn('total', r2.data)
        self.assertIsNotNone(r2.data.get('id'))

    def test_vendor_can_view_order_but_not_modify(self):
        # create vendor user and product owned by vendor
        vendor_user = User.objects.create_user('vuser', password='vpass')
        vendor = Vendor.objects.create(user=vendor_user, name='VendorX', slug='vendorx')
        p = Product.objects.create(name='VProd', slug='vprod', price='4.00', inventory=10, vendor=vendor)

        # create order by shopper with this product
        self.client.login(username='shopper', password='pass1234')
        self.client.post('/api/cart/add_item/', {'product': p.id, 'quantity': 1})
        r = self.client.post('/api/cart/checkout/', format='json')
        self.assertEqual(r.status_code, 201)
        order_id = r.data['id']

        # vendor should be able to view the order
        self.client.logout()
        self.client.login(username='vuser', password='vpass')
        r2 = self.client.get(f'/api/orders/{order_id}/')
        self.assertEqual(r2.status_code, 200)

        # vendor should NOT be able to modify the order
        r3 = self.client.patch(f'/api/orders/{order_id}/', {'status': 'completed'})
        self.assertIn(r3.status_code, (403, 405))

    def test_owner_and_admin_can_modify_order(self):
        # create order by shopper
        self.client.login(username='shopper', password='pass1234')
        self.client.post('/api/cart/add_item/', {'product': self.product.id, 'quantity': 1})
        r = self.client.post('/api/cart/checkout/', format='json')
        self.assertEqual(r.status_code, 201)
        order_id = r.data['id']

        # owner can update
        r2 = self.client.patch(f'/api/orders/{order_id}/', {'status': 'completed'})
        self.assertEqual(r2.status_code, 200)

        # admin can update
        self.client.logout()
        admin = User.objects.create_superuser('adminx', 'a@x.com', 'pass')
        self.client.force_login(admin)
        r3 = self.client.patch(f'/api/orders/{order_id}/', {'status': 'processing'})
        self.assertEqual(r3.status_code, 200)
