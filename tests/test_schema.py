from rest_framework.test import APITestCase


class SchemaTests(APITestCase):
    def test_schema_and_docs_available(self):
        r = self.client.get('/api/schema/')
        self.assertEqual(r.status_code, 200)
        r2 = self.client.get('/api/docs/')
        # Swagger UI returns HTML
        self.assertEqual(r2.status_code, 200)
