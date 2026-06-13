from django.urls import reverse
from rest_framework.test import APITestCase
from django.contrib.auth.models import User


class UsersAPITest(APITestCase):
    def test_register_and_login(self):
        url = '/api/auth/register/'
        data = {'username': 'alice', 'email': 'alice@example.com', 'password': 'pass1234'}
        r = self.client.post(url, data)
        self.assertEqual(r.status_code, 201)

        login_url = '/api/auth/login/'
        r2 = self.client.post(login_url, {'username': 'alice', 'password': 'pass1234'})
        self.assertEqual(r2.status_code, 200)
        self.assertIn('token', r2.data)

    def test_profile_retrieve_update(self):
        User.objects.create_user('bob', password='pass1234')
        url_login = '/api/auth/login/'
        r = self.client.post(url_login, {'username': 'bob', 'password': 'pass1234'})
        token = r.data['token']
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token)

        url_profile = '/api/auth/profile/'
        r2 = self.client.get(url_profile)
        self.assertEqual(r2.status_code, 200)

        r3 = self.client.patch(url_profile, {'bio': 'Hello world'})
        self.assertEqual(r3.status_code, 200)
        self.assertEqual(r3.data['bio'], 'Hello world')
